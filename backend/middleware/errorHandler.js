/**
 * Error Handler Middleware
 * Global error handling for consistent error responses
 */

const { errorResponse } = require('../utils/response');

/**
 * Not Found Handler
 */
const notFound = (req, res, next) => {
  const error = new Error(`Not Found - ${req.originalUrl}`);
  res.status(404);
  next(error);
};

/**
 * Global Error Handler
 */
const errorHandler = (err, req, res, next) => {
  // Log error for debugging
  console.error('Error:', err.message);
  console.error('Stack:', err.stack);

  // Default to 500 server error
  const statusCode = res.statusCode === 200 ? 500 : res.statusCode;

  // Handle specific error types
  let message = err.message;
  let errors = null;

  // MySQL/Database errors
  if (err.code === 'ER_DUP_ENTRY') {
    message = 'Duplicate entry - resource already exists';
    res.status(409);
  } else if (err.code === 'ER_NO_REFERENCED_ROW_2') {
    message = 'Referenced resource does not exist';
    res.status(400);
  } else if (err.code === 'ECONNREFUSED') {
    message = 'Database connection failed';
    res.status(503);
  }

  // JWT errors
  if (err.name === 'JsonWebTokenError') {
    message = 'Invalid token';
    res.status(401);
  } else if (err.name === 'TokenExpiredError') {
    message = 'Token expired';
    res.status(401);
  }

  // Validation errors
  if (err.name === 'ValidationError') {
    errors = Object.values(err.errors).map(e => e.message);
    message = 'Validation failed';
    res.status(400);
  }

  // Multer file upload errors
  if (err.code === 'LIMIT_FILE_SIZE') {
    message = 'File size too large';
    res.status(400);
  } else if (err.code === 'LIMIT_UNEXPECTED_FILE') {
    message = 'Unexpected file field';
    res.status(400);
  }

  return errorResponse(
    res,
    res.statusCode || statusCode,
    message,
    errors
  );
};

module.exports = { notFound, errorHandler };
