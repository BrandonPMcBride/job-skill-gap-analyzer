const { query } = require('../utils/db');
const { parseJobDescription } = require('../utils/jobParser');
const skillsCatalog = require('../data/skillsCatalog');

/**
 * Ensures the saved_analyses table exists
 * Creates it if it doesn't exist
 */
async function ensureSavedAnalysesTable() {
  try {
    await query(`
      CREATE TABLE IF NOT EXISTS saved_analyses (
        user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        analysis_id INTEGER NOT NULL REFERENCES analyses(id) ON DELETE CASCADE,
        saved_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        PRIMARY KEY (user_id, analysis_id)
      )
    `);
    
    // Create indexes if they don't exist
    await query(`
      CREATE INDEX IF NOT EXISTS idx_saved_analyses_user_id ON saved_analyses(user_id)
    `).catch(() => {}); // Ignore if index already exists
    
    await query(`
      CREATE INDEX IF NOT EXISTS idx_saved_analyses_analysis_id ON saved_analyses(analysis_id)
    `).catch(() => {});
    
    await query(`
      CREATE INDEX IF NOT EXISTS idx_saved_analyses_saved_at ON saved_analyses(saved_at DESC)
    `).catch(() => {});
  } catch (error) {
    // If table creation fails for other reasons, log but don't throw
    console.warn('Could not ensure saved_analyses table exists:', error.message);
  }
}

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
// Body: { "jobDescription": "...", "userSkills": ["React", "Node.js"], "jobTitle": "...", "company": "..." }
const runAnalysis = async (req, res) => {
  const { jobDescription, userSkills, jobTitle, company } = req.body || {};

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

    // 3. Get skill details (name and category) from database for job required skills
    let jobSkillsWithCategories = [];
    if (jobRequiredSkills.length > 0) {
      const skillsResult = await query(
        `SELECT name, category FROM skills WHERE name = ANY($1::text[])`,
        [jobRequiredSkills]
      );
      jobSkillsWithCategories = skillsResult.rows;
    }

    // 4. Compute matched and missing skills with categories
    const userSkillSet = new Set(normalizedUserSkills);
    const matchedSkills = [];
    const missingSkills = [];

    for (const skill of jobSkillsWithCategories) {
      if (userSkillSet.has(skill.name)) {
        matchedSkills.push({ name: skill.name, category: skill.category || 'Other' });
      } else {
        missingSkills.push({ name: skill.name, category: skill.category || 'Other' });
      }
    }

    // Sort for deterministic output
    matchedSkills.sort((a, b) => a.name.localeCompare(b.name));
    missingSkills.sort((a, b) => a.name.localeCompare(b.name));

    // 5. Insert job description with title and company
    const jobResult = await query(
      `INSERT INTO job_descriptions (raw_text, job_title, company)
       VALUES ($1, $2, $3)
       RETURNING id`,
      [jobDescription, jobTitle || null, company || null]
    );
    const jobId = jobResult.rows[0].id;

    // 6. Get skill IDs for job required skills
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

    // 7. Get or create user profile for authenticated user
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

    // 8. Get skill IDs for user skills and insert user_skills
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

    // 9. Insert analysis (linked to authenticated user)
    const analysisResult = await query(
      `INSERT INTO analyses (job_id, profile_id, user_id)
       VALUES ($1, $2, $3)
       RETURNING id, created_at`,
      [jobId, profileId, req.user.id]
    );
    const analysisId = analysisResult.rows[0].id;

    // 10. Insert analysis_skills with status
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

    // 11. Build learning path (stub: all missing skills in single stage)
    const learningPath = missingSkills.map(skill => skill.name);

    // 12. Build job summary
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
    let analysesResult;
    try {
      // Try with saved_analyses join first
      analysesResult = await query(
        `SELECT 
           a.id,
           a.created_at,
           jd.raw_text as job_description,
           jd.job_title,
           jd.company,
           jd.id as job_id,
           CASE WHEN sa.analysis_id IS NOT NULL THEN true ELSE false END as is_saved
         FROM analyses a
         JOIN job_descriptions jd ON a.job_id = jd.id
         LEFT JOIN saved_analyses sa ON a.id = sa.analysis_id AND sa.user_id = $1
         WHERE a.user_id = $1
         ORDER BY a.created_at DESC`,
        [req.user.id]
      );
    } catch (dbError) {
      // If saved_analyses table doesn't exist, query without it
      if (dbError.code === '42P01' || 
          dbError.message?.includes('does not exist') || 
          (dbError.message?.includes('relation') && dbError.message?.includes('saved_analyses'))) {
        try {
          analysesResult = await query(
            `SELECT 
               a.id,
               a.created_at,
               jd.raw_text as job_description,
               jd.job_title,
               jd.company,
               jd.id as job_id,
               false as is_saved
             FROM analyses a
             JOIN job_descriptions jd ON a.job_id = jd.id
             WHERE a.user_id = $1
             ORDER BY a.created_at DESC`,
            [req.user.id]
          );
        } catch (columnError) {
          // If job_title or company columns don't exist, query without them
          if (columnError.code === '42703' || columnError.message?.includes('column') || columnError.message?.includes('does not exist')) {
            analysesResult = await query(
              `SELECT 
                 a.id,
                 a.created_at,
                 jd.raw_text as job_description,
                 NULL as job_title,
                 NULL as company,
                 jd.id as job_id,
                 false as is_saved
               FROM analyses a
               JOIN job_descriptions jd ON a.job_id = jd.id
               WHERE a.user_id = $1
               ORDER BY a.created_at DESC`,
              [req.user.id]
            );
          } else {
            throw columnError;
          }
        }
      } else if (dbError.code === '42703' || dbError.message?.includes('column') || dbError.message?.includes('does not exist')) {
        // If job_title or company columns don't exist in the first query, try without them
        try {
          analysesResult = await query(
            `SELECT 
               a.id,
               a.created_at,
               jd.raw_text as job_description,
               NULL as job_title,
               NULL as company,
               jd.id as job_id,
               CASE WHEN sa.analysis_id IS NOT NULL THEN true ELSE false END as is_saved
             FROM analyses a
             JOIN job_descriptions jd ON a.job_id = jd.id
             LEFT JOIN saved_analyses sa ON a.id = sa.analysis_id AND sa.user_id = $1
             WHERE a.user_id = $1
             ORDER BY a.created_at DESC`,
            [req.user.id]
          );
        } catch (fallbackError) {
          // If saved_analyses table also doesn't exist, query without both
          if (fallbackError.code === '42P01' || fallbackError.message?.includes('does not exist')) {
            analysesResult = await query(
              `SELECT 
                 a.id,
                 a.created_at,
                 jd.raw_text as job_description,
                 NULL as job_title,
                 NULL as company,
                 jd.id as job_id,
                 false as is_saved
               FROM analyses a
               JOIN job_descriptions jd ON a.job_id = jd.id
               WHERE a.user_id = $1
               ORDER BY a.created_at DESC`,
              [req.user.id]
            );
          } else {
            throw fallbackError;
          }
        }
      } else {
        throw dbError;
      }
    }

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
          .map(s => ({ name: s.name, category: s.category }));
        
        const missingSkills = skillsResult.rows
          .filter(s => s.status === 'missing')
          .map(s => ({ name: s.name, category: s.category }));

        return {
          id: analysis.id,
          jobId: analysis.job_id,
          jobDescription: analysis.job_description,
          jobTitle: analysis.job_title || null,
          company: analysis.company || null,
          matchedSkills,
          missingSkills,
          createdAt: analysis.created_at,
          isSaved: analysis.is_saved,
        };
      })
    );

    return res.status(200).json({
      analyses,
    });
  } catch (error) {
    console.error('Error fetching user analyses:', error);
    console.error('Error details:', {
      message: error.message,
      code: error.code,
      stack: error.stack,
    });
    return res.status(500).json({
      error: 'An unexpected error occurred while fetching analyses',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined,
    });
  }
};

/**
 * POST /api/analyze/:id/save
 * Save an analysis for the authenticated user
 * 
 * Requires: Authentication middleware
 */
const saveAnalysis = async (req, res) => {
  try {
    const { id } = req.params;
    const analysisId = parseInt(id, 10);

    if (isNaN(analysisId)) {
      return res.status(400).json({ error: 'Invalid analysis ID' });
    }

    // Verify the analysis belongs to the user
    const analysisCheck = await query(
      `SELECT id FROM analyses WHERE id = $1 AND user_id = $2`,
      [analysisId, req.user.id]
    );

    if (analysisCheck.rows.length === 0) {
      return res.status(404).json({ error: 'Analysis not found' });
    }

    // Ensure saved_analyses table exists
    await ensureSavedAnalysesTable();

    // Insert into saved_analyses (ON CONFLICT handles if already saved)
    await query(
      `INSERT INTO saved_analyses (user_id, analysis_id)
       VALUES ($1, $2)
       ON CONFLICT (user_id, analysis_id) DO NOTHING`,
      [req.user.id, analysisId]
    );

    return res.status(200).json({ message: 'Analysis saved successfully' });
  } catch (error) {
    console.error('Error saving analysis:', error);
    return res.status(500).json({
      error: 'An unexpected error occurred while saving analysis',
    });
  }
};

/**
 * DELETE /api/analyze/:id/save
 * Unsave an analysis for the authenticated user
 * 
 * Requires: Authentication middleware
 */
const unsaveAnalysis = async (req, res) => {
  try {
    const { id } = req.params;
    const analysisId = parseInt(id, 10);

    if (isNaN(analysisId)) {
      return res.status(400).json({ error: 'Invalid analysis ID' });
    }

    // Ensure saved_analyses table exists
    await ensureSavedAnalysesTable();

    // Remove from saved_analyses
    const result = await query(
      `DELETE FROM saved_analyses 
       WHERE user_id = $1 AND analysis_id = $2`,
      [req.user.id, analysisId]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ error: 'Saved analysis not found' });
    }

    return res.status(200).json({ message: 'Analysis unsaved successfully' });
  } catch (error) {
    console.error('Error unsaving analysis:', error);
    return res.status(500).json({
      error: 'An unexpected error occurred while unsaving analysis',
    });
  }
};

/**
 * GET /api/analyze/saved
 * Get all saved analyses for the authenticated user
 * 
 * Requires: Authentication middleware
 */
const getSavedAnalyses = async (req, res) => {
  try {
    let analysesResult;
    try {
      analysesResult = await query(
        `SELECT 
           a.id,
           a.created_at,
           jd.raw_text as job_description,
           jd.job_title,
           jd.company,
           jd.id as job_id,
           sa.saved_at
         FROM saved_analyses sa
         JOIN analyses a ON sa.analysis_id = a.id
         JOIN job_descriptions jd ON a.job_id = jd.id
         WHERE sa.user_id = $1
         ORDER BY sa.saved_at DESC`,
        [req.user.id]
      );
    } catch (dbError) {
      // If table doesn't exist, return empty result
      if (dbError.code === '42P01' || dbError.message?.includes('does not exist')) {
        return res.status(200).json({ analyses: [] });
      }
      // If job_title or company columns don't exist, try query without them
      if (dbError.code === '42703' || dbError.message?.includes('column') || dbError.message?.includes('does not exist')) {
        try {
          analysesResult = await query(
            `SELECT 
               a.id,
               a.created_at,
               jd.raw_text as job_description,
               NULL as job_title,
               NULL as company,
               jd.id as job_id,
               sa.saved_at
             FROM saved_analyses sa
             JOIN analyses a ON sa.analysis_id = a.id
             JOIN job_descriptions jd ON a.job_id = jd.id
             WHERE sa.user_id = $1
             ORDER BY sa.saved_at DESC`,
            [req.user.id]
          );
        } catch (fallbackError) {
          // If saved_analyses table also doesn't exist, return empty
          if (fallbackError.code === '42P01' || fallbackError.message?.includes('does not exist')) {
            return res.status(200).json({ analyses: [] });
          }
          throw fallbackError;
        }
      } else {
        throw dbError;
      }
    }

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
          .map(s => ({ name: s.name, category: s.category }));
        
        const missingSkills = skillsResult.rows
          .filter(s => s.status === 'missing')
          .map(s => ({ name: s.name, category: s.category }));

        return {
          id: analysis.id,
          jobId: analysis.job_id,
          jobDescription: analysis.job_description,
          jobTitle: analysis.job_title || null,
          company: analysis.company || null,
          matchedSkills,
          missingSkills,
          createdAt: analysis.created_at,
          savedAt: analysis.saved_at,
          isSaved: true,
        };
      })
    );

    return res.status(200).json({
      analyses,
    });
  } catch (error) {
    console.error('Error fetching saved analyses:', error);
    return res.status(500).json({
      error: 'An unexpected error occurred while fetching saved analyses',
    });
  }
};

/**
 * GET /api/analyze/:id
 * Get a specific analysis by ID with full details
 * 
 * Requires: Authentication middleware
 */
const getAnalysisById = async (req, res) => {
  try {
    const { id } = req.params;
    const analysisId = parseInt(id, 10);

    if (isNaN(analysisId)) {
      return res.status(400).json({ error: 'Invalid analysis ID' });
    }

    // Get analysis
    const analysisResult = await query(
      `SELECT 
         a.id,
         a.created_at,
         jd.raw_text as job_description,
         jd.job_title,
         jd.company,
         jd.id as job_id,
         CASE WHEN sa.analysis_id IS NOT NULL THEN true ELSE false END as is_saved
       FROM analyses a
       JOIN job_descriptions jd ON a.job_id = jd.id
       LEFT JOIN saved_analyses sa ON a.id = sa.analysis_id AND sa.user_id = $1
       WHERE a.id = $2 AND a.user_id = $1`,
      [req.user.id, analysisId]
    );

    if (analysisResult.rows.length === 0) {
      return res.status(404).json({ error: 'Analysis not found' });
    }

    const analysis = analysisResult.rows[0];

    // Get skills
    const skillsResult = await query(
      `SELECT 
         s.name,
         s.category,
         ans.status
       FROM analysis_skills ans
       JOIN skills s ON ans.skill_id = s.id
       WHERE ans.analysis_id = $1
       ORDER BY s.name`,
      [analysisId]
    );

    const matchedSkills = skillsResult.rows
      .filter(s => s.status === 'matched')
      .map(s => ({ name: s.name, category: s.category }));
    
    const missingSkills = skillsResult.rows
      .filter(s => s.status === 'missing')
      .map(s => ({ name: s.name, category: s.category }));

    // Build learning path (all missing skills)
    const learningPath = missingSkills.map(s => s.name);

    // Build job summary
    const allSkills = [...matchedSkills, ...missingSkills];
    const jobSummary = `Job requires ${allSkills.length} skill(s): ${allSkills.map(s => s.name).join(', ')}.`;

    return res.status(200).json({
      analysisId: analysis.id,
      jobSummary,
      matchedSkills,
      missingSkills,
      learningPath,
      jobDescription: analysis.job_description,
      jobTitle: analysis.job_title,
      company: analysis.company,
      createdAt: analysis.created_at,
      isSaved: analysis.is_saved,
    });
  } catch (error) {
    console.error('Error fetching analysis:', error);
    return res.status(500).json({
      error: 'An unexpected error occurred while fetching analysis',
    });
  }
};

/**
 * DELETE /api/analyze/:id
 * Delete an analysis for the authenticated user
 * 
 * Requires: Authentication middleware
 */
const deleteAnalysis = async (req, res) => {
  try {
    const { id } = req.params;
    const analysisId = parseInt(id, 10);

    if (isNaN(analysisId)) {
      return res.status(400).json({ error: 'Invalid analysis ID' });
    }

    // Verify the analysis belongs to the user
    const analysisResult = await query(
      `SELECT id FROM analyses WHERE id = $1 AND user_id = $2`,
      [analysisId, req.user.id]
    );

    if (analysisResult.rows.length === 0) {
      return res.status(404).json({ error: 'Analysis not found' });
    }

    // Delete the analysis (CASCADE will handle related records)
    await query(
      `DELETE FROM analyses WHERE id = $1 AND user_id = $2`,
      [analysisId, req.user.id]
    );

    return res.status(200).json({ message: 'Analysis deleted successfully' });
  } catch (error) {
    console.error('Error deleting analysis:', error);
    return res.status(500).json({
      error: 'An unexpected error occurred while deleting analysis',
    });
  }
};

module.exports = {
  runAnalysis,
  getUserAnalyses,
  saveAnalysis,
  unsaveAnalysis,
  getSavedAnalyses,
  getAnalysisById,
  deleteAnalysis,
};


