const { query } = require('../utils/db');

// POST /api/analyze
// Body: { "job_id": 1, "profile_id": 1 }
const runAnalysis = async (req, res) => {
  const { job_id, profile_id } = req.body || {};

  if (!job_id || !profile_id) {
    return res
      .status(400)
      .json({ error: 'job_id and profile_id are required' });
  }

  try {
    // 1. Ensure job and profile exist
    const jobResult = await query(
      `SELECT id FROM job_descriptions WHERE id = $1`,
      [job_id]
    );

    if (jobResult.rowCount === 0) {
      return res.status(404).json({ error: 'Job not found' });
    }

    const profileResult = await query(
      `SELECT id FROM user_profiles WHERE id = $1`,
      [profile_id]
    );

    if (profileResult.rowCount === 0) {
      return res.status(404).json({ error: 'Profile not found' });
    }

    // 2. Fetch job skills
    const jobSkillsResult = await query(
      `SELECT s.id, s.name
       FROM job_skills js
       JOIN skills s ON s.id = js.skill_id
       WHERE js.job_id = $1`,
      [job_id]
    );

    // 3. Fetch user profile skills
    const userSkillsResult = await query(
      `SELECT s.id, s.name
       FROM user_skills us
       JOIN skills s ON s.id = us.skill_id
       WHERE us.profile_id = $1`,
      [profile_id]
    );

    const jobSkillNames = jobSkillsResult.rows.map((s) => s.name);
    const userSkillNames = new Set(userSkillsResult.rows.map((s) => s.name));

    const matched_skills = [];
    const missing_skills = [];

    for (const name of jobSkillNames) {
      if (userSkillNames.has(name)) {
        matched_skills.push(name);
      } else {
        missing_skills.push(name);
      }
    }

    // 4. Insert into analyses
    const analysisResult = await query(
      `INSERT INTO analyses (job_id, profile_id)
       VALUES ($1, $2)
       RETURNING id, job_id, profile_id, created_at`,
      [job_id, profile_id]
    );

    const analysis = analysisResult.rows[0];

    // 5. Insert into analysis_skills (job-required skills with status)
    const allSkillsForAnalysis = jobSkillsResult.rows;

    if (allSkillsForAnalysis.length > 0) {
      const valuesClause = allSkillsForAnalysis
        .map((_, index) => `($1, $${index * 2 + 2}, $${index * 2 + 3})`)
        .join(', ');

      const params = [analysis.id];

      for (const s of allSkillsForAnalysis) {
        const status = userSkillNames.has(s.name) ? 'matched' : 'missing';
        params.push(s.id, status);
      }

      await query(
        `INSERT INTO analysis_skills (analysis_id, skill_id, status)
         VALUES ${valuesClause}`,
        params
      );
    }

    const learningPath = [...missing_skills];

    return res.status(201).json({
      id: analysis.id,
      matched_skills,
      missing_skills,
      learningPath,
      created_at: analysis.created_at.toISOString(),
    });
  } catch (error) {
    console.error('Error running analysis:', error);
    return res
      .status(500)
      .json({ error: 'An unexpected error occurred while running analysis' });
  }
};

module.exports = {
  runAnalysis,
};


