/**
 * Authentication Controller
 * Handles user registration, login, and profile management
 */

const User = require('../models/User');
const { hashPassword, comparePassword, generateToken } = require('../utils/auth');
const { successResponse, errorResponse } = require('../utils/response');

/**
 * @route   POST /api/auth/register
 * @desc    Register a new user
 * @access  Public
 */
const register = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;

    // Check if user already exists
    const existingUser = await User.findByEmail(email);
    if (existingUser) {
      return errorResponse(res, 409, 'User with this email already exists');
    }

    // Hash password
    const passwordHash = await hashPassword(password);

    // Create user
    const user = await User.create({
      name,
      email,
      passwordHash
    });

    // Generate token
    const token = generateToken({ id: user.id });

    return successResponse(res, 201, 'User registered successfully', {
      user: {
        id: user.id,
        name: user.name,
        email: user.email
      },
      token
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   POST /api/auth/login
 * @desc    Login user
 * @access  Public
 */
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    // Find user by email
    const user = await User.findByEmail(email);
    if (!user) {
      return errorResponse(res, 401, 'Invalid credentials');
    }

    // Check password
    const isPasswordValid = await comparePassword(password, user.passwordHash);
    if (!isPasswordValid) {
      return errorResponse(res, 401, 'Invalid credentials');
    }

    // Generate token
    const token = generateToken({ id: user.id });

    return successResponse(res, 200, 'Login successful', {
      user: {
        id: user.id,
        name: user.name,
        email: user.email
      },
      token
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   GET /api/auth/me
 * @desc    Get current user profile
 * @access  Private
 */
const getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    
    if (!user) {
      return errorResponse(res, 404, 'User not found');
    }

    // Get user statistics
    const stats = await User.getStats(req.user.id);

    return successResponse(res, 200, 'Profile retrieved successfully', {
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        createdAt: user.createdAt
      },
      stats: {
        totalNotesUploaded: stats.totalNotes,
        totalDownloads: stats.totalDownloads,
        totalViews: stats.totalViews,
        totalLikes: stats.totalLikes
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   PUT /api/auth/profile
 * @desc    Update user profile
 * @access  Private
 */
const updateProfile = async (req, res, next) => {
  try {
    const { name } = req.body;
    const updates = {};

    if (name) updates.name = name;

    const success = await User.update(req.user.id, updates);

    if (!success) {
      return errorResponse(res, 400, 'Failed to update profile');
    }

    const updatedUser = await User.findById(req.user.id);

    return successResponse(res, 200, 'Profile updated successfully', {
      user: updatedUser
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   PUT /api/auth/change-password
 * @desc    Change user password
 * @access  Private
 */
const changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;

    // Get current password hash
    const passwordHash = await User.getPasswordHash(req.user.id);
    if (!passwordHash) {
      return errorResponse(res, 404, 'User not found');
    }

    // Verify current password
    const isPasswordValid = await comparePassword(currentPassword, passwordHash);
    if (!isPasswordValid) {
      return errorResponse(res, 401, 'Current password is incorrect');
    }

    // Hash new password
    const newPasswordHash = await hashPassword(newPassword);

    // Update password
    const success = await User.updatePassword(req.user.id, newPasswordHash);

    if (!success) {
      return errorResponse(res, 400, 'Failed to change password');
    }

    return successResponse(res, 200, 'Password changed successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * @route   DELETE /api/auth/account
 * @desc    Delete user account
 * @access  Private
 */
const deleteAccount = async (req, res, next) => {
  try {
    const { password } = req.body;

    // Get password hash and verify
    const passwordHash = await User.getPasswordHash(req.user.id);
    if (!passwordHash) {
      return errorResponse(res, 404, 'User not found');
    }

    // Verify password
    const isPasswordValid = await comparePassword(password, passwordHash);
    if (!isPasswordValid) {
      return errorResponse(res, 401, 'Password is incorrect');
    }

    // Delete user (CASCADE will delete all related notes and likes)
    const success = await User.delete(req.user.id);

    if (!success) {
      return errorResponse(res, 400, 'Failed to delete account');
    }

    return successResponse(res, 200, 'Account deleted successfully');
  } catch (error) {
    next(error);
  }
};

module.exports = {
  register,
  login,
  getMe,
  updateProfile,
  changePassword,
  deleteAccount
};
