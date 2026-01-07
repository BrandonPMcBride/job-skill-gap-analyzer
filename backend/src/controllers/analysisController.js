const { query } = require('../utils/db');
const { parseJobDescription } = require('../utils/jobParser');
const skillsCatalog = require('../data/skillsCatalog');

/**
 * Normalizes user skills to match the skills catalog
 * Handles both array and single string input
 * Returns array of skill names that exist in the catalog
 * 
 * @param {string|string[]} userSkills - User skills as string or array
 * @returns {string[]} - Normalized skill names from catalog
 */
function normalizeUserSkills(userSkills) {
  // Convert to array if single string
  const skillsArray = Array.isArray(userSkills) 
    ? userSkills 
    : typeof userSkills === 'string' 
      ? [userSkills] 
      : [];

  // Normalize: lowercase and trim
  const normalized = skillsArray
    .map(skill => String(skill).toLowerCase().trim())
    .filter(skill => skill.length > 0);

  // Match against catalog (case-insensitive)
  const catalogSkillNames = skillsCatalog.map(s => s.name.toLowerCase());
  const matchedSkills = [];

  for (const userSkill of normalized) {
    // Find exact match (case-insensitive)
    const catalogIndex = catalogSkillNames.findIndex(
      catalogName => catalogName === userSkill
    );
    
    if (catalogIndex !== -1) {
      matchedSkills.push(skillsCatalog[catalogIndex].name);
    }
  }

  // Remove duplicates and sort
  return [...new Set(matchedSkills)].sort();
}

// POST /api/analyze
// Body: { "jobDescription": "...", "userSkills": ["React", "Node.js"] or "React, Node.js" }
const runAnalysis = async (req, res) => {
  const { jobDescription, userSkills } = req.body || {};

  // Validation
  if (!jobDescription || typeof jobDescription !== 'string') {
    return res.status(400).json({
      error: 'jobDescription is required and must be a string',
    });
  }

  if (!userSkills) {
    return res.status(400).json({
      error: 'userSkills is required (can be an array or a string)',
    });
  }

  try {
    // 1. Parse job description to extract required skills
    const parsedJob = parseJobDescription(jobDescription);
    const jobRequiredSkills = [...parsedJob.techSkills, ...parsedJob.generalSkills];

    // 2. Normalize user skills to match catalog
    const normalizedUserSkills = normalizeUserSkills(userSkills);

    // 3. Compute matched and missing skills
    const userSkillSet = new Set(normalizedUserSkills);
    const matchedSkills = [];
    const missingSkills = [];

    for (const skillName of jobRequiredSkills) {
      if (userSkillSet.has(skillName)) {
        matchedSkills.push(skillName);
      } else {
        missingSkills.push(skillName);
      }
    }

    // Sort for deterministic output
    matchedSkills.sort();
    missingSkills.sort();

    // 4. Insert job description
    const jobResult = await query(
      `INSERT INTO job_descriptions (raw_text)
       VALUES ($1)
       RETURNING id`,
      [jobDescription]
    );
    const jobId = jobResult.rows[0].id;

    // 5. Get skill IDs for job required skills
    const jobSkillIds = [];
    if (jobRequiredSkills.length > 0) {
      const skillsResult = await query(
        `SELECT id, name FROM skills WHERE name = ANY($1::text[])`,
        [jobRequiredSkills]
      );
      jobSkillIds.push(...skillsResult.rows.map(s => s.id));

      // Insert job_skills
      if (jobSkillIds.length > 0) {
        const valuesClause = jobSkillIds
          .map((_, index) => `($1, $${index + 2})`)
          .join(', ');
        const params = [jobId, ...jobSkillIds];

        await query(
          `INSERT INTO job_skills (job_id, skill_id)
           VALUES ${valuesClause}
           ON CONFLICT DO NOTHING`,
          params
        );
      }
    }

    // 6. Get or create user profile for authenticated user
    // req.user is attached by auth middleware
    let profileResult = await query(
      `SELECT id FROM user_profiles WHERE user_id = $1`,
      [req.user.id]
    );

    let profileId;
    if (profileResult.rows.length === 0) {
      // Create profile if it doesn't exist
      const newProfileResult = await query(
        `INSERT INTO user_profiles (user_id)
         VALUES ($1)
         RETURNING id`,
        [req.user.id]
      );
      profileId = newProfileResult.rows[0].id;
    } else {
      profileId = profileResult.rows[0].id;
    }

    // 7. Get skill IDs for user skills and insert user_skills
    if (normalizedUserSkills.length > 0) {
      const userSkillsResult = await query(
        `SELECT id, name FROM skills WHERE name = ANY($1::text[])`,
        [normalizedUserSkills]
      );
      const userSkillIds = userSkillsResult.rows.map(s => s.id);

      if (userSkillIds.length > 0) {
        const valuesClause = userSkillIds
          .map((_, index) => `($1, $${index + 2})`)
          .join(', ');
        const params = [profileId, ...userSkillIds];

        await query(
          `INSERT INTO user_skills (profile_id, skill_id)
           VALUES ${valuesClause}
           ON CONFLICT DO NOTHING`,
          params
        );
      }
    }

    // 8. Insert analysis (linked to authenticated user)
    const analysisResult = await query(
      `INSERT INTO analyses (job_id, profile_id, user_id)
       VALUES ($1, $2, $3)
       RETURNING id, created_at`,
      [jobId, profileId, req.user.id]
    );
    const analysisId = analysisResult.rows[0].id;

    // 9. Insert analysis_skills with status
    if (jobSkillIds.length > 0) {
      const skillsResult = await query(
        `SELECT id, name FROM skills WHERE id = ANY($1::int[])`,
        [jobSkillIds]
      );

      const valuesClause = skillsResult.rows
        .map((_, index) => `($1, $${index * 2 + 2}, $${index * 2 + 3})`)
        .join(', ');

      const params = [analysisId];
      for (const skill of skillsResult.rows) {
        const status = userSkillSet.has(skill.name) ? 'matched' : 'missing';
        params.push(skill.id, status);
      }

      await query(
        `INSERT INTO analysis_skills (analysis_id, skill_id, status)
         VALUES ${valuesClause}`,
        params
      );
    }

    // 10. Build learning path (stub: all missing skills in single stage)
    const learningPath = [...missingSkills];

    // 11. Build job summary
    const jobSummary = `Job requires ${jobRequiredSkills.length} skill(s): ${jobRequiredSkills.join(', ')}.`;

    return res.status(201).json({
      analysisId: analysisId,
      jobSummary,
      matchedSkills,
      missingSkills,
      learningPath,
    });
  } catch (error) {
    console.error('Error running analysis:', error);
    return res.status(500).json({
      error: 'An unexpected error occurred while running analysis',
    });
  }
};

/**
 * GET /api/analyze
 * Get all analyses for the authenticated user
 * 
 * Requires: Authentication middleware
 */
const getUserAnalyses = async (req, res) => {
  try {
    const analysesResult = await query(
      `SELECT 
         a.id,
         a.created_at,
         jd.raw_text as job_description,
         jd.id as job_id
       FROM analyses a
       JOIN job_descriptions jd ON a.job_id = jd.id
       WHERE a.user_id = $1
       ORDER BY a.created_at DESC`,
      [req.user.id]
    );

    // Get skills for each analysis
    const analyses = await Promise.all(
      analysesResult.rows.map(async (analysis) => {
        const skillsResult = await query(
          `SELECT 
             s.name,
             s.category,
             ans.status
           FROM analysis_skills ans
           JOIN skills s ON ans.skill_id = s.id
           WHERE ans.analysis_id = $1
           ORDER BY s.name`,
          [analysis.id]
        );

        const matchedSkills = skillsResult.rows
          .filter(s => s.status === 'matched')
          .map(s => s.name);
        
        const missingSkills = skillsResult.rows
          .filter(s => s.status === 'missing')
          .map(s => s.name);

        return {
          id: analysis.id,
          jobId: analysis.job_id,
          jobDescription: analysis.job_description,
          matchedSkills,
          missingSkills,
          createdAt: analysis.created_at,
        };
      })
    );

    return res.status(200).json({
      analyses,
    });
  } catch (error) {
    console.error('Error fetching user analyses:', error);
    return res.status(500).json({
      error: 'An unexpected error occurred while fetching analyses',
    });
  }
};

module.exports = {
  runAnalysis,
  getUserAnalyses,
};


