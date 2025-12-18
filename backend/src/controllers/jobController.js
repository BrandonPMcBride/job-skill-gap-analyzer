const { query } = require('../utils/db');

// POST /api/jobs
// Body: { "raw_text": "..." }
const createJob = async (req, res) => {
  const { raw_text } = req.body || {};

  if (!raw_text || typeof raw_text !== 'string') {
    return res
      .status(400)
      .json({ error: 'raw_text is required and must be a string' });
  }

  try {
    // 1. Insert the job description
    const jobResult = await query(
      `INSERT INTO job_descriptions (raw_text)
       VALUES ($1)
       RETURNING id, raw_text, created_at`,
      [raw_text]
    );

    const job = jobResult.rows[0];

    // 2. Find matching skills by name in the raw_text (case-insensitive)
    const skillsResult = await query(
      `SELECT id, name
       FROM skills`
    );

    const lowerText = raw_text.toLowerCase();
    const matchedSkills = skillsResult.rows.filter((skill) =>
      lowerText.includes(String(skill.name).toLowerCase())
    );

    // 3. Insert matched skills into job_skills
    if (matchedSkills.length > 0) {
      const valuesClause = matchedSkills
        .map((_, index) => `($1, $${index + 2})`)
        .join(', ');

      const params = [job.id, ...matchedSkills.map((s) => s.id)];

      await query(
        `INSERT INTO job_skills (job_id, skill_id)
         VALUES ${valuesClause}
         ON CONFLICT DO NOTHING`,
        params
      );
    }

    // 4. Build response
    const parsed_skills = matchedSkills.map((s) => s.name);

    return res.status(201).json({
      id: job.id,
      raw_text: job.raw_text,
      parsed_skills,
      created_at: job.created_at.toISOString(),
    });
  } catch (error) {
    console.error('Error creating job:', error);
    return res
      .status(500)
      .json({ error: 'An unexpected error occurred while creating the job' });
  }
};

module.exports = {
  createJob,
};


