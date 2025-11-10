/**
 * File Validation Utilities
 * Validates uploaded files for security and compliance
 */

const path = require('path');

/**
 * Validate PDF file
 * @param {Object} file - Multer file object
 * @returns {Object} Validation result
 */
const validatePDF = (file) => {
  const errors = [];
  
  // Check if file exists
  if (!file) {
    errors.push('No file uploaded');
    return { valid: false, errors };
  }

  // Validate MIME type
  const allowedMimeTypes = ['application/pdf'];
  if (!allowedMimeTypes.includes(file.mimetype)) {
    errors.push('Only PDF files are allowed');
  }

  // Validate file extension
  const ext = path.extname(file.originalname).toLowerCase();
  if (ext !== '.pdf') {
    errors.push('File must have .pdf extension');
  }

  // Validate file size (from env or default 10MB)
  const maxSize = parseInt(process.env.MAX_FILE_SIZE) || 10485760; // 10MB
  if (file.size > maxSize) {
    errors.push(`File size must not exceed ${maxSize / 1048576}MB`);
  }

  return {
    valid: errors.length === 0,
    errors
  };
};

/**
 * Generate unique filename
 * @param {string} originalName - Original filename
 * @returns {string} Unique filename
 */
const generateUniqueFilename = (originalName) => {
  const timestamp = Date.now();
  const randomString = Math.random().toString(36).substring(2, 15);
  const ext = path.extname(originalName);
  const baseName = path.basename(originalName, ext).replace(/[^a-zA-Z0-9]/g, '_');
  return `${baseName}_${timestamp}_${randomString}${ext}`;
};

/**
 * Sanitize filename
 * @param {string} filename - Filename to sanitize
 * @returns {string} Sanitized filename
 */
const sanitizeFilename = (filename) => {
  return filename.replace(/[^a-zA-Z0-9._-]/g, '_');
};

module.exports = {
  validatePDF,
  generateUniqueFilename,
  sanitizeFilename
};
