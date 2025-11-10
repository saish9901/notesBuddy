/**
 * Note Model
 * Handles database operations for notes table
 */

const db = require('../config/db');

class Note {
  /**
   * Create a new note
   * @param {Object} noteData - Note data
   * @returns {Promise<Object>} Created note data
   */
  static async create(noteData) {
    const { title, description, schoolName, disciplineName, subject, semester, filePath, uploadedBy, isPrivate = false } = noteData;
    const [result] = await db.query(
      `INSERT INTO notes (title, description, schoolName, disciplineName, subject, semester, filePath, uploadedBy, isPrivate) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [title, description, schoolName, disciplineName, subject, semester, filePath, uploadedBy, isPrivate]
    );
    return { id: result.insertId, ...noteData };
  }

  /**
   * Get all notes with pagination (excluding private notes unless owned by user)
   * @param {number} limit - Number of notes per page
   * @param {number} offset - Offset for pagination
   * @param {number|null} userId - Current user ID (to show their private notes)
   * @returns {Promise<Array>} Array of notes
   */
  static async getAll(limit = 20, offset = 0, userId = null) {
    let query = `
      SELECT 
        n.*, 
        u.name as uploaderName, 
        u.email as uploaderEmail
       FROM notes n
       JOIN users u ON n.uploadedBy = u.id
       WHERE (n.isPrivate = FALSE OR n.uploadedBy = ?)
       ORDER BY n.uploadedAt DESC
       LIMIT ? OFFSET ?
    `;
    const [rows] = await db.query(query, [userId || 0, limit, offset]);
    return rows;
  }

  /**
   * Get total count of notes (excluding private notes unless owned by user)
   * @param {number|null} userId - Current user ID
   * @returns {Promise<number>} Total count
   */
  static async getCount(userId = null) {
    const [rows] = await db.query(
      'SELECT COUNT(*) as count FROM notes WHERE (isPrivate = FALSE OR uploadedBy = ?)',
      [userId || 0]
    );
    return rows[0].count;
  }

  /**
   * Get count of search results
   * @param {Object} filters - Search filters
   * @param {number|null} userId - Current user ID
   * @returns {Promise<number>} Count of matching notes
   */
  static async getSearchCount(filters, userId = null) {
    const { query, userName, subject, semester, dateFrom, dateTo } = filters;
    
    let conditions = ['(n.isPrivate = FALSE OR n.uploadedBy = ?)'];
    let params = [userId || 0];

    if (query) {
      conditions.push('(n.title LIKE ? OR n.description LIKE ? OR n.schoolName LIKE ? OR n.disciplineName LIKE ?)');
      const searchTerm = `%${query}%`;
      params.push(searchTerm, searchTerm, searchTerm, searchTerm);
    }

    if (userName) {
      conditions.push('u.name LIKE ?');
      params.push(`%${userName}%`);
    }

    if (subject) {
      conditions.push('n.subject = ?');
      params.push(subject);
    }

    if (semester) {
      conditions.push('n.semester = ?');
      params.push(semester);
    }

    if (dateFrom) {
      conditions.push('n.uploadedAt >= ?');
      params.push(dateFrom);
    }

    if (dateTo) {
      conditions.push('n.uploadedAt <= ?');
      params.push(dateTo);
    }

    const sqlQuery = `
      SELECT COUNT(*) as count
      FROM notes n
      JOIN users u ON n.uploadedBy = u.id
      WHERE ${conditions.join(' AND ')}
    `;

    const [rows] = await db.query(sqlQuery, params);
    return rows[0].count;
  }

  /**
   * Search notes with advanced filters
   * @param {Object} filters - Search filters
   * @param {number} limit - Number of results
   * @param {number} offset - Offset for pagination
   * @param {number|null} userId - Current user ID
   * @returns {Promise<Array>} Array of matching notes
   */
  static async search(filters, limit = 20, offset = 0, userId = null) {
    const { query, userName, subject, semester, dateFrom, dateTo, sortBy = 'uploadedAt', sortOrder = 'DESC' } = filters;
    
    let conditions = ['(n.isPrivate = FALSE OR n.uploadedBy = ?)'];
    let params = [userId || 0];

    if (query) {
      conditions.push('(n.title LIKE ? OR n.description LIKE ? OR n.schoolName LIKE ? OR n.disciplineName LIKE ?)');
      const searchTerm = `%${query}%`;
      params.push(searchTerm, searchTerm, searchTerm, searchTerm);
    }

    if (userName) {
      conditions.push('u.name LIKE ?');
      params.push(`%${userName}%`);
    }

    if (subject) {
      conditions.push('n.subject = ?');
      params.push(subject);
    }

    if (semester) {
      conditions.push('n.semester = ?');
      params.push(semester);
    }

    if (dateFrom) {
      conditions.push('n.uploadedAt >= ?');
      params.push(dateFrom);
    }

    if (dateTo) {
      conditions.push('n.uploadedAt <= ?');
      params.push(dateTo);
    }

    // Determine sort column
    const validSortColumns = {
      uploadedAt: 'n.uploadedAt',
      downloads: 'n.downloads',
      views: 'n.viewCount',
      likes: 'n.likeCount',
      popularity: '(n.viewCount + n.downloads + n.likeCount)'
    };
    
    const orderByColumn = validSortColumns[sortBy] || 'n.uploadedAt';
    const orderDirection = sortOrder.toUpperCase() === 'ASC' ? 'ASC' : 'DESC';

    const sqlQuery = `
      SELECT 
        n.*, 
        u.name as uploaderName, 
        u.email as uploaderEmail
       FROM notes n
       JOIN users u ON n.uploadedBy = u.id
       WHERE ${conditions.join(' AND ')}
       ORDER BY ${orderByColumn} ${orderDirection}
       LIMIT ? OFFSET ?
    `;

    params.push(limit, offset);
    const [rows] = await db.query(sqlQuery, params);
    return rows;
  }

  /**
   * Get note by ID
   * @param {number} id - Note ID
   * @returns {Promise<Object|null>} Note data or null
   */
  static async findById(id) {
    const [rows] = await db.query(
      `SELECT 
        n.*, 
        u.name as uploaderName, 
        u.email as uploaderEmail
       FROM notes n
       JOIN users u ON n.uploadedBy = u.id
       WHERE n.id = ?`,
      [id]
    );
    return rows[0] || null;
  }

  /**
   * Increment download counter
   * @param {number} id - Note ID
   * @returns {Promise<boolean>} Success status
   */
  static async incrementDownloads(id) {
    const [result] = await db.query(
      'UPDATE notes SET downloads = downloads + 1 WHERE id = ?',
      [id]
    );
    return result.affectedRows > 0;
  }

  /**
   * Increment view counter
   * @param {number} id - Note ID
   * @returns {Promise<boolean>} Success status
   */
  static async incrementViews(id) {
    const [result] = await db.query(
      'UPDATE notes SET viewCount = viewCount + 1 WHERE id = ?',
      [id]
    );
    return result.affectedRows > 0;
  }

  /**
   * Like a note
   * @param {number} noteId - Note ID
   * @param {number} userId - User ID
   * @returns {Promise<boolean>} Success status
   */
  static async likeNote(noteId, userId) {
    try {
      await db.query(
        'INSERT INTO user_note_likes (userId, noteId) VALUES (?, ?)',
        [userId, noteId]
      );
      await db.query(
        'UPDATE notes SET likeCount = likeCount + 1 WHERE id = ?',
        [noteId]
      );
      return true;
    } catch (error) {
      if (error.code === 'ER_DUP_ENTRY') {
        return false; // Already liked
      }
      throw error;
    }
  }

  /**
   * Unlike a note
   * @param {number} noteId - Note ID
   * @param {number} userId - User ID
   * @returns {Promise<boolean>} Success status
   */
  static async unlikeNote(noteId, userId) {
    const [result] = await db.query(
      'DELETE FROM user_note_likes WHERE userId = ? AND noteId = ?',
      [userId, noteId]
    );
    if (result.affectedRows > 0) {
      await db.query(
        'UPDATE notes SET likeCount = likeCount - 1 WHERE id = ?',
        [noteId]
      );
      return true;
    }
    return false;
  }

  /**
   * Check if user has liked a note
   * @param {number} noteId - Note ID
   * @param {number} userId - User ID
   * @returns {Promise<boolean>} Like status
   */
  static async hasUserLiked(noteId, userId) {
    const [rows] = await db.query(
      'SELECT id FROM user_note_likes WHERE userId = ? AND noteId = ?',
      [userId, noteId]
    );
    return rows.length > 0;
  }

  /**
   * Get liked notes by user
   * @param {number} userId - User ID
   * @returns {Promise<Array>} Array of liked notes
   */
  static async getLikedByUser(userId) {
    const [rows] = await db.query(
      `SELECT 
        n.*, 
        u.name as uploaderName, 
        u.email as uploaderEmail,
        unl.likedAt
       FROM user_note_likes unl
       JOIN notes n ON unl.noteId = n.id
       JOIN users u ON n.uploadedBy = u.id
       WHERE unl.userId = ?
       ORDER BY unl.likedAt DESC`,
      [userId]
    );
    return rows;
  }

  /**
   * Update note (only owner can update)
   * @param {number} id - Note ID
   * @param {number} userId - User ID (for ownership verification)
   * @param {Object} updates - Fields to update
   * @returns {Promise<boolean>} Success status
   */
  static async update(id, userId, updates) {
    const allowedFields = ['title', 'description', 'schoolName', 'disciplineName', 'subject', 'semester', 'isPrivate'];
    const fields = [];
    const values = [];

    for (const [key, value] of Object.entries(updates)) {
      if (allowedFields.includes(key)) {
        fields.push(`${key} = ?`);
        values.push(value);
      }
    }

    if (fields.length === 0) {
      return false;
    }

    values.push(id, userId);

    const [result] = await db.query(
      `UPDATE notes SET ${fields.join(', ')} WHERE id = ? AND uploadedBy = ?`,
      values
    );

    return result.affectedRows > 0;
  }

  /**
   * Toggle note privacy
   * @param {number} id - Note ID
   * @param {number} userId - User ID (for ownership verification)
   * @returns {Promise<boolean>} Success status
   */
  static async togglePrivacy(id, userId) {
    const [result] = await db.query(
      'UPDATE notes SET isPrivate = NOT isPrivate WHERE id = ? AND uploadedBy = ?',
      [id, userId]
    );
    return result.affectedRows > 0;
  }

  /**
   * Delete note by ID
   * @param {number} id - Note ID
   * @param {number} userId - User ID (for ownership verification)
   * @returns {Promise<boolean>} Success status
   */
  static async delete(id, userId) {
    const [result] = await db.query(
      'DELETE FROM notes WHERE id = ? AND uploadedBy = ?',
      [id, userId]
    );
    return result.affectedRows > 0;
  }

  /**
   * Get notes by user
   * @param {number} userId - User ID
   * @param {number} limit - Number of notes
   * @param {number} offset - Offset for pagination
   * @returns {Promise<Array>} Array of notes
   */
  static async getByUser(userId, limit = 20, offset = 0) {
    const [rows] = await db.query(
      `SELECT * FROM notes 
       WHERE uploadedBy = ? 
       ORDER BY uploadedAt DESC
       LIMIT ? OFFSET ?`,
      [userId, limit, offset]
    );
    return rows;
  }

  /**
   * Get notes by subject
   * @param {string} subject - Subject name
   * @returns {Promise<Array>} Array of notes
   */
  static async getBySubject(subject) {
    const [rows] = await db.query(
      `SELECT 
        n.*, 
        u.name as uploaderName, 
        u.email as uploaderEmail
       FROM notes n
       JOIN users u ON n.uploadedBy = u.id
       WHERE n.subject = ?
       ORDER BY n.uploadedAt DESC`,
      [subject]
    );
    return rows;
  }

  /**
   * Get notes by semester
   * @param {string} semester - Semester name
   * @returns {Promise<Array>} Array of notes
   */
  static async getBySemester(semester) {
    const [rows] = await db.query(
      `SELECT 
        n.*, 
        u.name as uploaderName, 
        u.email as uploaderEmail
       FROM notes n
       JOIN users u ON n.uploadedBy = u.id
       WHERE n.semester = ?
       ORDER BY n.uploadedAt DESC`,
      [semester]
    );
    return rows;
  }
}

module.exports = Note;
