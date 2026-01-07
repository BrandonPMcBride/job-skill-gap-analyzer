/**
 * Password Utilities
 * 
 * Handles password hashing and verification using bcrypt
 */

const bcrypt = require('bcrypt');

// Number of salt rounds for password hashing
const SALT_ROUNDS = 12;

/**
 * Hash a plain text password
 * 
 * @param {string} plainPassword - Plain text password
 * @returns {Promise<string>} - Hashed password
 */
async function hashPassword(plainPassword) {
  if (!plainPassword || typeof plainPassword !== 'string') {
    throw new Error('Password must be a non-empty string');
  }

  return await bcrypt.hash(plainPassword, SALT_ROUNDS);
}

/**
 * Verify a plain text password against a hash
 * 
 * @param {string} plainPassword - Plain text password to verify
 * @param {string} hash - Hashed password to compare against
 * @returns {Promise<boolean>} - True if password matches, false otherwise
 */
async function verifyPassword(plainPassword, hash) {
  if (!plainPassword || typeof plainPassword !== 'string') {
    return false;
  }

  if (!hash || typeof hash !== 'string') {
    return false;
  }

  return await bcrypt.compare(plainPassword, hash);
}

module.exports = {
  hashPassword,
  verifyPassword,
};

