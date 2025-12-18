const { query } = require('../utils/db');

// GET /api/skills
const getSkills = async (req, res) => {
  try {
    const result = await query(
      `SELECT id, name, category, importance
       FROM skills
       ORDER BY category, importance DESC, name`
    );

    return res.status(200).json(result.rows);
  } catch (error) {
    console.error('Error fetching skills:', error);
    return res.status(500).json({ error: 'Failed to fetch skills' });
  }
};

module.exports = {
  getSkills,
};

