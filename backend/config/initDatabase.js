/**
 * Database Schema Initialization Script
 * Creates notes_app database and required tables
 */

const mysql = require('mysql2/promise');
require('dotenv').config();

async function initDatabase() {
  let connection;
  
  try {
    // Connect without database selection
    connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD,
      port: process.env.DB_PORT || 3306
    });

    console.log('📦 Connected to MySQL server');

    // Create database if not exists
    await connection.query(`CREATE DATABASE IF NOT EXISTS ${process.env.DB_NAME || 'notes_app'}`);
    console.log(`✅ Database '${process.env.DB_NAME || 'notes_app'}' created/verified`);

    // Use the database
    await connection.query(`USE ${process.env.DB_NAME || 'notes_app'}`);

    // Create users table
    await connection.query(`
      CREATE TABLE IF NOT EXISTS users (
        id INT PRIMARY KEY AUTO_INCREMENT,
        name VARCHAR(255) NOT NULL,
        email VARCHAR(255) UNIQUE NOT NULL,
        passwordHash TEXT NOT NULL,
        createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        INDEX idx_email (email)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);
    console.log('✅ Table "users" created/verified');

    // Create notes table
    await connection.query(`
      CREATE TABLE IF NOT EXISTS notes (
        id INT PRIMARY KEY AUTO_INCREMENT,
        title VARCHAR(255) NOT NULL,
        description TEXT,
        schoolName VARCHAR(255) NOT NULL,
        disciplineName VARCHAR(255) NOT NULL,
        subject VARCHAR(100) NOT NULL,
        semester VARCHAR(50) NOT NULL,
        filePath VARCHAR(255) NOT NULL,
        uploadedBy INT NOT NULL,
        isPrivate BOOLEAN DEFAULT FALSE,
        downloads INT DEFAULT 0,
        viewCount INT DEFAULT 0,
        likeCount INT DEFAULT 0,
        uploadedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (uploadedBy) REFERENCES users(id) ON DELETE CASCADE,
        INDEX idx_subject (subject),
        INDEX idx_semester (semester),
        INDEX idx_uploadedBy (uploadedBy),
        INDEX idx_uploadedAt (uploadedAt),
        INDEX idx_schoolName (schoolName),
        INDEX idx_disciplineName (disciplineName),
        INDEX idx_isPrivate (isPrivate)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);
    console.log('✅ Table "notes" created/verified');

    // Create user_note_likes table
    await connection.query(`
      CREATE TABLE IF NOT EXISTS user_note_likes (
        id INT PRIMARY KEY AUTO_INCREMENT,
        userId INT NOT NULL,
        noteId INT NOT NULL,
        likedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE,
        FOREIGN KEY (noteId) REFERENCES notes(id) ON DELETE CASCADE,
        UNIQUE KEY unique_user_note_like (userId, noteId),
        INDEX idx_userId (userId),
        INDEX idx_noteId (noteId)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);
    console.log('✅ Table "user_note_likes" created/verified');

    console.log('🎉 Database initialization completed successfully!');
    
  } catch (error) {
    console.error('❌ Database initialization failed:', error.message);
    process.exit(1);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

// Run initialization
initDatabase();
