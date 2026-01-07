const { query } = require('../utils/db');

// POST /api/profiles
// Body: { "skills": ["React", "Node.js"] }
// Creates or updates profile for authenticated user
const createProfile = async (req, res) => {
  const { skills } = req.body || {};

  if (!Array.isArray(skills) || skills.length === 0) {
    return res.status(400).json({
      error: 'skills is required and must be a non-empty array of skill names',
    });
  }

  try {
    // 1. Get or create user profile for authenticated user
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
         RETURNING id, created_at`,
        [req.user.id]
      );
      profileId = newProfileResult.rows[0].id;
    } else {
      profileId = profileResult.rows[0].id;
      // Clear existing skills
      await query(
        `DELETE FROM user_skills WHERE profile_id = $1`,
        [profileId]
      );
    }

    // 2. Look up skill IDs by name
    const skillsResult = await query(
      `SELECT id, name
       FROM skills
       WHERE name = ANY($1::text[])`,
      [skills]
    );

    const skillIds = skillsResult.rows.map((s) => s.id);
    const matchedSkillNames = skillsResult.rows.map((s) => s.name);

    // 3. Insert into user_skills for each matched skill
    if (skillIds.length > 0) {
      const valuesClause = skillIds
        .map((_, index) => `($1, $${index + 2})`)
        .join(', ');

      const params = [profileId, ...skillIds];

      await query(
        `INSERT INTO user_skills (profile_id, skill_id)
         VALUES ${valuesClause}
         ON CONFLICT DO NOTHING`,
        params
      );
    }

    return res.status(201).json({
      id: profileId,
      skills: matchedSkillNames,
      message: 'Profile updated successfully',
    });
  } catch (error) {
    console.error('Error creating/updating profile:', error);
    return res.status(500).json({
      error: 'An unexpected error occurred while creating the profile',
    });
  }
};

// GET /api/profiles/me
// Get current user's profile with skills
const getProfile = async (req, res) => {
  try {
    // Get user profile
    const profileResult = await query(
      `SELECT id, created_at, updated_at
       FROM user_profiles
       WHERE user_id = $1`,
      [req.user.id]
    );

    if (profileResult.rows.length === 0) {
      return res.status(404).json({
        error: 'Profile not found',
      });
    }

    const profile = profileResult.rows[0];

    // Get user skills
    const skillsResult = await query(
      `SELECT s.id, s.name, s.category, s.importance
       FROM user_skills us
       JOIN skills s ON us.skill_id = s.id
       WHERE us.profile_id = $1
       ORDER BY s.name`,
      [profile.id]
    );

    const skills = skillsResult.rows.map((s) => ({
      id: s.id,
      name: s.name,
      category: s.category,
      importance: s.importance,
    }));

    return res.status(200).json({
      id: profile.id,
      userId: req.user.id,
      skills,
      createdAt: profile.created_at,
      updatedAt: profile.updated_at,
    });
  } catch (error) {
    console.error('Error fetching profile:', error);
    return res.status(500).json({
      error: 'An unexpected error occurred while fetching the profile',
    });
  }
};

// PUT /api/profiles/me
// Update current user's profile skills
const updateProfile = async (req, res) => {
  const { skills } = req.body || {};

  if (!Array.isArray(skills)) {
    return res.status(400).json({
      error: 'skills must be an array',
    });
  }

  try {
    // Get user profile
    const profileResult = await query(
      `SELECT id FROM user_profiles WHERE user_id = $1`,
      [req.user.id]
    );

    if (profileResult.rows.length === 0) {
      return res.status(404).json({
        error: 'Profile not found. Please create a profile first.',
      });
    }

    const profileId = profileResult.rows[0].id;

    // Clear existing skills
    await query(
      `DELETE FROM user_skills WHERE profile_id = $1`,
      [profileId]
    );

    // If skills array is empty, just return success
    if (skills.length === 0) {
      return res.status(200).json({
        id: profileId,
        skills: [],
        message: 'Profile updated successfully',
      });
    }

    // Look up skill IDs by name
    const skillsResult = await query(
      `SELECT id, name
       FROM skills
       WHERE name = ANY($1::text[])`,
      [skills]
    );

    const skillIds = skillsResult.rows.map((s) => s.id);
    const matchedSkillNames = skillsResult.rows.map((s) => s.name);

    // Insert new skills
    if (skillIds.length > 0) {
      const valuesClause = skillIds
        .map((_, index) => `($1, $${index + 2})`)
        .join(', ');

      const params = [profileId, ...skillIds];

      await query(
        `INSERT INTO user_skills (profile_id, skill_id)
         VALUES ${valuesClause}
         ON CONFLICT DO NOTHING`,
        params
      );
    }

    return res.status(200).json({
      id: profileId,
      skills: matchedSkillNames,
      message: 'Profile updated successfully',
    });
  } catch (error) {
    console.error('Error updating profile:', error);
    return res.status(500).json({
      error: 'An unexpected error occurred while updating the profile',
    });
  }
};

module.exports = {
  createProfile,
  getProfile,
  updateProfile,
};


