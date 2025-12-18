const { query } = require('../utils/db');

// POST /api/profiles
// Body: { "skills": ["React", "Node.js"] }
const createProfile = async (req, res) => {
  const { skills } = req.body || {};

  if (!Array.isArray(skills) || skills.length === 0) {
    return res.status(400).json({
      error: 'skills is required and must be a non-empty array of skill names',
    });
  }

  try {
    // 1. Insert a new profile
    const profileResult = await query(
      `INSERT INTO user_profiles DEFAULT VALUES
       RETURNING id, created_at`
    );

    const profile = profileResult.rows[0];

    // 2. Look up skill IDs by name
    const skillsResult = await query(
      `SELECT id, name
       FROM skills
       WHERE name = ANY($1::text[])`,
      [skills]
    );

    const skillIds = skillsResult.rows.map((s) => s.id);

    // 3. Insert into user_skills for each matched skill
    if (skillIds.length > 0) {
      const valuesClause = skillIds
        .map((_, index) => `($1, $${index + 2})`)
        .join(', ');

      const params = [profile.id, ...skillIds];

      await query(
        `INSERT INTO user_skills (profile_id, skill_id)
         VALUES ${valuesClause}
         ON CONFLICT DO NOTHING`,
        params
      );
    }

    return res.status(201).json({
      id: profile.id,
      skills,
      created_at: profile.created_at.toISOString(),
    });
  } catch (error) {
    console.error('Error creating profile:', error);
    return res.status(500).json({
      error: 'An unexpected error occurred while creating the profile',
    });
  }
};

module.exports = {
  createProfile,
};


