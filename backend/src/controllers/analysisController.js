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

    // 6. Insert or get user profile
    const profileResult = await query(
      `INSERT INTO user_profiles DEFAULT VALUES
       RETURNING id`
    );
    const profileId = profileResult.rows[0].id;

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

    // 8. Insert analysis
    const analysisResult = await query(
      `INSERT INTO analyses (job_id, profile_id)
       VALUES ($1, $2)
       RETURNING id, created_at`,
      [jobId, profileId]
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

module.exports = {
  runAnalysis,
};


