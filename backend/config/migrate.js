/**
 * Manual Migration Script
 * Run this to add new columns to existing notes table
 */

const mysql = require('mysql2/promise');
require('dotenv').config();

async function migrate() {
  let connection;
  
  try {
    connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD,
      port: process.env.DB_PORT || 3306,
      database: process.env.DB_NAME || 'notes_app'
    });

    console.log('📦 Connected to database');

    // Check and add schoolName column
    try {
      await connection.query(`
        ALTER TABLE notes 
        ADD COLUMN schoolName VARCHAR(255) NOT NULL DEFAULT 'Unknown School'
      `);
      console.log('✅ Added schoolName column');
    } catch (error) {
      if (error.code === 'ER_DUP_FIELDNAME') {
        console.log('⏭️  schoolName column already exists');
      } else {
        throw error;
      }
    }

    // Check and add disciplineName column
    try {
      await connection.query(`
        ALTER TABLE notes 
        ADD COLUMN disciplineName VARCHAR(255) NOT NULL DEFAULT 'General'
      `);
      console.log('✅ Added disciplineName column');
    } catch (error) {
      if (error.code === 'ER_DUP_FIELDNAME') {
        console.log('⏭️  disciplineName column already exists');
      } else {
        throw error;
      }
    }

    // Check and add isPrivate column
    try {
      await connection.query(`
        ALTER TABLE notes 
        ADD COLUMN isPrivate BOOLEAN DEFAULT FALSE
      `);
      console.log('✅ Added isPrivate column');
    } catch (error) {
      if (error.code === 'ER_DUP_FIELDNAME') {
        console.log('⏭️  isPrivate column already exists');
      } else {
        throw error;
      }
    }

    // Check and add viewCount column
    try {
      await connection.query(`
        ALTER TABLE notes 
        ADD COLUMN viewCount INT DEFAULT 0
      `);
      console.log('✅ Added viewCount column');
    } catch (error) {
      if (error.code === 'ER_DUP_FIELDNAME') {
        console.log('⏭️  viewCount column already exists');
      } else {
        throw error;
      }
    }

    // Check and add likeCount column
    try {
      await connection.query(`
        ALTER TABLE notes 
        ADD COLUMN likeCount INT DEFAULT 0
      `);
      console.log('✅ Added likeCount column');
    } catch (error) {
      if (error.code === 'ER_DUP_FIELDNAME') {
        console.log('⏭️  likeCount column already exists');
      } else {
        throw error;
      }
    }

    // Add indexes
    try {
      await connection.query(`
        ALTER TABLE notes 
        ADD INDEX idx_schoolName (schoolName),
        ADD INDEX idx_disciplineName (disciplineName),
        ADD INDEX idx_isPrivate (isPrivate)
      `);
      console.log('✅ Added indexes');
    } catch (error) {
      if (error.code === 'ER_DUP_KEYNAME') {
        console.log('⏭️  Indexes already exist');
      } else {
        console.log('⚠️  Some indexes may already exist:', error.message);
      }
    }

    console.log('🎉 Migration completed successfully!');
    
  } catch (error) {
    console.error('❌ Migration failed:', error.message);
    process.exit(1);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

// Run migration
migrate();
