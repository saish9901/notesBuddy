-- Migration script to add new columns and tables
-- Run this to update your existing database

USE notes_app;

-- Add new columns to notes table
ALTER TABLE notes 
ADD COLUMN IF NOT EXISTS schoolName VARCHAR(255) NOT NULL DEFAULT 'Unknown',
ADD COLUMN IF NOT EXISTS disciplineName VARCHAR(255) NOT NULL DEFAULT 'General',
ADD COLUMN IF NOT EXISTS isPrivate BOOLEAN DEFAULT FALSE,
ADD COLUMN IF NOT EXISTS viewCount INT DEFAULT 0,
ADD COLUMN IF NOT EXISTS likeCount INT DEFAULT 0;

-- Add indexes for new columns
ALTER TABLE notes 
ADD INDEX IF NOT EXISTS idx_schoolName (schoolName),
ADD INDEX IF NOT EXISTS idx_disciplineName (disciplineName),
ADD INDEX IF NOT EXISTS idx_isPrivate (isPrivate);

-- Create user_note_likes table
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
