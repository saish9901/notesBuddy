/**
 * Validation Middleware
 * Input validation using express-validator
 */

const { body, query, validationResult } = require('express-validator');
const { errorResponse } = require('../utils/response');

/**
 * Validate request and return errors if any
 */
const validate = (req, res, next) => {
  const errors = validationResult(req);
  
  if (!errors.isEmpty()) {
    const errorMessages = errors.array().map(err => ({
      field: err.path,
      message: err.msg
    }));
    
    return errorResponse(res, 400, 'Validation failed', errorMessages);
  }
  
  next();
};

/**
 * Registration validation rules
 */
const registerValidation = [
  body('name')
    .trim()
    .notEmpty().withMessage('Name is required')
    .isLength({ min: 2, max: 255 }).withMessage('Name must be between 2-255 characters'),
  
  body('email')
    .trim()
    .notEmpty().withMessage('Email is required')
    .isEmail().withMessage('Valid email is required')
    .normalizeEmail(),
  
  body('password')
    .notEmpty().withMessage('Password is required')
    .isLength({ min: 6 }).withMessage('Password must be at least 6 characters long')
    .matches(/\d/).withMessage('Password must contain at least one number')
    .matches(/[a-zA-Z]/).withMessage('Password must contain at least one letter'),
  
  validate
];

/**
 * Login validation rules
 */
const loginValidation = [
  body('email')
    .trim()
    .notEmpty().withMessage('Email is required')
    .isEmail().withMessage('Valid email is required')
    .normalizeEmail(),
  
  body('password')
    .notEmpty().withMessage('Password is required'),
  
  validate
];

/**
 * Note upload validation rules
 */
const noteUploadValidation = [
  body('title')
    .trim()
    .notEmpty().withMessage('Title is required')
    .isLength({ min: 3, max: 255 }).withMessage('Title must be between 3-255 characters'),
  
  body('description')
    .optional()
    .trim()
    .isLength({ max: 2000 }).withMessage('Description must not exceed 2000 characters'),
  
  body('schoolName')
    .trim()
    .notEmpty().withMessage('School name is required')
    .isLength({ min: 2, max: 255 }).withMessage('School name must be between 2-255 characters'),
  
  body('disciplineName')
    .trim()
    .notEmpty().withMessage('Discipline name is required')
    .isLength({ min: 2, max: 255 }).withMessage('Discipline name must be between 2-255 characters'),
  
  body('subject')
    .trim()
    .notEmpty().withMessage('Subject is required')
    .isLength({ min: 2, max: 100 }).withMessage('Subject must be between 2-100 characters'),
  
  body('semester')
    .trim()
    .notEmpty().withMessage('Semester is required')
    .isLength({ min: 1, max: 50 }).withMessage('Semester must be between 1-50 characters'),
  
  body('isPrivate')
    .optional()
    .isBoolean().withMessage('isPrivate must be a boolean value'),
  
  validate
];

/**
 * Search validation rules
 */
const searchValidation = [
  query('q')
    .optional()
    .trim()
    .isLength({ min: 1, max: 100 }).withMessage('Search query must be between 1-100 characters'),
  
  query('userName')
    .optional()
    .trim()
    .isLength({ min: 1, max: 255 }).withMessage('User name must be between 1-255 characters'),
  
  query('subject')
    .optional()
    .trim()
    .isLength({ min: 1, max: 100 }).withMessage('Subject must be between 1-100 characters'),
  
  query('semester')
    .optional()
    .trim()
    .isLength({ min: 1, max: 50 }).withMessage('Semester must be between 1-50 characters'),
  
  query('dateFrom')
    .optional()
    .isISO8601().withMessage('dateFrom must be a valid ISO 8601 date'),
  
  query('dateTo')
    .optional()
    .isISO8601().withMessage('dateTo must be a valid ISO 8601 date'),
  
  query('sortBy')
    .optional()
    .isIn(['uploadedAt', 'downloads', 'views', 'likes', 'popularity']).withMessage('Invalid sort field'),
  
  query('sortOrder')
    .optional()
    .isIn(['ASC', 'DESC', 'asc', 'desc']).withMessage('Sort order must be ASC or DESC'),
  
  validate
];

/**
 * Pagination validation rules
 */
const paginationValidation = [
  query('page')
    .optional()
    .isInt({ min: 1 }).withMessage('Page must be a positive integer'),
  
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 }).withMessage('Limit must be between 1-100'),
  
  validate
];

module.exports = {
  validate,
  registerValidation,
  loginValidation,
  noteUploadValidation,
  searchValidation,
  paginationValidation
};
