/**
 * Authentication Controller
 * 
 * Handles user registration, login, and authentication
 */

const { query } = require('../utils/db');
const { hashPassword, verifyPassword } = require('../utils/password');
const { generateToken } = require('../utils/jwt');

/**
 * POST /api/auth/signup
 * Register a new user
 * 
 * Body: { email, password, firstName, lastName }
 */
const signup = async (req, res) => {
  const { email, password, firstName, lastName } = req.body || {};

  // Validation
  if (!email || typeof email !== 'string') {
    return res.status(400).json({
      error: 'email is required and must be a string',
    });
  }

  if (!password || typeof password !== 'string' || password.length < 6) {
    return res.status(400).json({
      error: 'password is required, must be a string, and at least 6 characters',
    });
  }

  // Basic email validation
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return res.status(400).json({
      error: 'Invalid email format',
    });
  }

  try {
    // Check if user already exists
    const existingUser = await query(
      `SELECT id FROM users WHERE email = $1`,
      [email.toLowerCase().trim()]
    );

    if (existingUser.rows.length > 0) {
      return res.status(409).json({
        error: 'User with this email already exists',
      });
    }

    // Hash password
    const passwordHash = await hashPassword(password);

    // Create user
    const userResult = await query(
      `INSERT INTO users (email, password_hash, first_name, last_name)
       VALUES ($1, $2, $3, $4)
       RETURNING id, email, first_name, last_name, created_at`,
      [
        email.toLowerCase().trim(),
        passwordHash,
        firstName || null,
        lastName || null,
      ]
    );

    const user = userResult.rows[0];

    // Create user profile
    await query(
      `INSERT INTO user_profiles (user_id)
       VALUES ($1)`,
      [user.id]
    );

    // Generate JWT token
    const token = generateToken({
      userId: user.id,
      email: user.email,
    });

    // Return user data and token
    return res.status(201).json({
      user: {
        id: user.id,
        email: user.email,
        firstName: user.first_name,
        lastName: user.last_name,
      },
      token,
    });
  } catch (error) {
    console.error('Error during signup:', error);
    return res.status(500).json({
      error: 'An unexpected error occurred during registration',
    });
  }
};

/**
 * POST /api/auth/signin
 * Authenticate user and return JWT token
 * 
 * Body: { email, password }
 */
const signin = async (req, res) => {
  const { email, password } = req.body || {};

  // Validation
  if (!email || typeof email !== 'string') {
    return res.status(400).json({
      error: 'email is required and must be a string',
    });
  }

  if (!password || typeof password !== 'string') {
    return res.status(400).json({
      error: 'password is required and must be a string',
    });
  }

  try {
    // Find user by email
    const userResult = await query(
      `SELECT id, email, password_hash, first_name, last_name
       FROM users
       WHERE email = $1`,
      [email.toLowerCase().trim()]
    );

    if (userResult.rows.length === 0) {
      return res.status(401).json({
        error: 'Invalid email or password',
      });
    }

    const user = userResult.rows[0];

    // Verify password
    const isValidPassword = await verifyPassword(password, user.password_hash);

    if (!isValidPassword) {
      return res.status(401).json({
        error: 'Invalid email or password',
      });
    }

    // Generate JWT token
    const token = generateToken({
      userId: user.id,
      email: user.email,
    });

    // Return user data and token
    return res.status(200).json({
      user: {
        id: user.id,
        email: user.email,
        firstName: user.first_name,
        lastName: user.last_name,
      },
      token,
    });
  } catch (error) {
    console.error('Error during signin:', error);
    return res.status(500).json({
      error: 'An unexpected error occurred during authentication',
    });
  }
};

/**
 * GET /api/auth/me
 * Get current authenticated user
 * 
 * Requires: Authentication middleware
 */
const getCurrentUser = async (req, res) => {
  try {
    // User is already attached by auth middleware
    const userResult = await query(
      `SELECT id, email, first_name, last_name, created_at
       FROM users
       WHERE id = $1`,
      [req.user.id]
    );

    if (userResult.rows.length === 0) {
      return res.status(404).json({
        error: 'User not found',
      });
    }

    const user = userResult.rows[0];

    return res.status(200).json({
      user: {
        id: user.id,
        email: user.email,
        firstName: user.first_name,
        lastName: user.last_name,
        createdAt: user.created_at,
      },
    });
  } catch (error) {
    console.error('Error fetching current user:', error);
    return res.status(500).json({
      error: 'An unexpected error occurred',
    });
  }
};

module.exports = {
  signup,
  signin,
  getCurrentUser,
};

