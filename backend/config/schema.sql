-- SQL Schema for College Notes Sharing Platform
-- Database: notes_app

-- Create database
CREATE DATABASE IF NOT EXISTS notes_app;
USE notes_app;

-- Users table
CREATE TABLE IF NOT EXISTS users (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  passwordHash TEXT NOT NULL,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Notes table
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
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- User Note Likes table (many-to-many relationship)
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
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
