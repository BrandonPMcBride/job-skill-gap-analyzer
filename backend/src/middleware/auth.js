/**
 * Authentication Middleware
 * 
 * Verifies JWT tokens and attaches user information to request
 */

const { verifyToken, extractTokenFromHeader } = require('../utils/jwt');
const { query } = require('../utils/db');

/**
 * Middleware to verify JWT token and attach user to request
 * 
 * Adds req.user with { id, email, firstName, lastName } if authenticated
 * 
 * @param {object} req - Express request object
 * @param {object} res - Express response object
 * @param {function} next - Express next middleware function
 */
async function authenticate(req, res, next) {
  try {
    // Extract token from Authorization header
    const authHeader = req.headers.authorization;
    const token = extractTokenFromHeader(authHeader);

    if (!token) {
      return res.status(401).json({
        error: 'Authentication required. Please provide a valid token.',
      });
    }

    // Verify token
    const decoded = verifyToken(token);

    // Fetch user from database to ensure they still exist
    const userResult = await query(
      `SELECT id, email, first_name, last_name 
       FROM users 
       WHERE id = $1`,
      [decoded.userId]
    );

    if (userResult.rows.length === 0) {
      return res.status(401).json({
        error: 'User not found. Token may be invalid.',
      });
    }

    const user = userResult.rows[0];

    // Attach user to request object
    req.user = {
      id: user.id,
      userId: user.id, // Alias for consistency
      email: user.email,
      firstName: user.first_name,
      lastName: user.last_name,
    };

    next();
  } catch (error) {
    if (error.message === 'Token has expired' || error.message === 'Invalid token') {
      return res.status(401).json({
        error: error.message,
      });
    }

    console.error('Authentication error:', error);
    return res.status(500).json({
      error: 'Authentication failed',
    });
  }
}

/**
 * Optional authentication middleware
 * 
 * Attaches user to request if token is present and valid,
 * but doesn't require authentication (doesn't return 401)
 * 
 * @param {object} req - Express request object
 * @param {object} res - Express response object
 * @param {function} next - Express next middleware function
 */
async function optionalAuthenticate(req, res, next) {
  try {
    const authHeader = req.headers.authorization;
    const token = extractTokenFromHeader(authHeader);

    if (token) {
      const decoded = verifyToken(token);
      const userResult = await query(
        `SELECT id, email, first_name, last_name 
         FROM users 
         WHERE id = $1`,
        [decoded.userId]
      );

      if (userResult.rows.length > 0) {
        const user = userResult.rows[0];
        req.user = {
          id: user.id,
          userId: user.id,
          email: user.email,
          firstName: user.first_name,
          lastName: user.last_name,
        };
      }
    }
  } catch (error) {
    // Silently fail for optional auth
  }

  next();
}

module.exports = {
  authenticate,
  optionalAuthenticate,
};

