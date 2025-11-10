/**
 * User Model
 * Handles database operations for users table
 */

const db = require('../config/db');

class User {
  /**
   * Create a new user
   * @param {Object} userData - User data (name, email, passwordHash)
   * @returns {Promise<Object>} Created user data
   */
  static async create(userData) {
    const { name, email, passwordHash } = userData;
    const [result] = await db.query(
      'INSERT INTO users (name, email, passwordHash) VALUES (?, ?, ?)',
      [name, email, passwordHash]
    );
    return { id: result.insertId, name, email };
  }

  /**
   * Find user by email
   * @param {string} email - User email
   * @returns {Promise<Object|null>} User data or null
   */
  static async findByEmail(email) {
    const [rows] = await db.query(
      'SELECT * FROM users WHERE email = ?',
      [email]
    );
    return rows[0] || null;
  }

  /**
   * Find user by ID
   * @param {number} id - User ID
   * @returns {Promise<Object|null>} User data or null
   */
  static async findById(id) {
    const [rows] = await db.query(
      'SELECT id, name, email, createdAt FROM users WHERE id = ?',
      [id]
    );
    return rows[0] || null;
  }

  /**
   * Update user information
   * @param {number} id - User ID
   * @param {Object} updates - Fields to update
   * @returns {Promise<boolean>} Success status
   */
  static async update(id, updates) {
    const fields = [];
    const values = [];
    
    for (const [key, value] of Object.entries(updates)) {
      fields.push(`${key} = ?`);
      values.push(value);
    }
    
    values.push(id);
    
    const [result] = await db.query(
      `UPDATE users SET ${fields.join(', ')} WHERE id = ?`,
      values
    );
    
    return result.affectedRows > 0;
  }

  /**
   * Update user password
   * @param {number} id - User ID
   * @param {string} newPasswordHash - New password hash
   * @returns {Promise<boolean>} Success status
   */
  static async updatePassword(id, newPasswordHash) {
    const [result] = await db.query(
      'UPDATE users SET passwordHash = ? WHERE id = ?',
      [newPasswordHash, id]
    );
    return result.affectedRows > 0;
  }

  /**
   * Get user password hash (for verification)
   * @param {number} id - User ID
   * @returns {Promise<string|null>} Password hash or null
   */
  static async getPasswordHash(id) {
    const [rows] = await db.query(
      'SELECT passwordHash FROM users WHERE id = ?',
      [id]
    );
    return rows[0]?.passwordHash || null;
  }

  /**
   * Delete user
   * @param {number} id - User ID
   * @returns {Promise<boolean>} Success status
   */
  static async delete(id) {
    const [result] = await db.query('DELETE FROM users WHERE id = ?', [id]);
    return result.affectedRows > 0;
  }

  /**
   * Get user statistics
   * @param {number} userId - User ID
   * @returns {Promise<Object>} User stats
   */
  static async getStats(userId) {
    const [rows] = await db.query(
      `SELECT 
        COUNT(*) as totalNotes,
        COALESCE(SUM(downloads), 0) as totalDownloads,
        COALESCE(SUM(viewCount), 0) as totalViews,
        COALESCE(SUM(likeCount), 0) as totalLikes
      FROM notes WHERE uploadedBy = ?`,
      [userId]
    );
    return rows[0];
  }
}

module.exports = User;
