/**
 * Notes Controller
 * Handles all note-related operations
 */

const Note = require('../models/Note');
const { successResponse, errorResponse, paginatedResponse } = require('../utils/response');
const path = require('path');
const fs = require('fs').promises;

/**
 * @route   POST /api/notes/upload
 * @desc    Upload a new note
 * @access  Private
 */
const uploadNote = async (req, res, next) => {
  try {
    const { title, description, schoolName, disciplineName, subject, semester, isPrivate } = req.body;

    // Check if file was uploaded
    if (!req.file) {
      return errorResponse(res, 400, 'PDF file is required');
    }

    // Create note in database
    const note = await Note.create({
      title,
      description: description || '',
      schoolName,
      disciplineName,
      subject,
      semester,
      filePath: req.file.filename, // Store only filename, not full path
      uploadedBy: req.user.id,
      isPrivate: isPrivate === 'true' || isPrivate === true
    });

    return successResponse(res, 201, 'Note uploaded successfully', {
      note: {
        id: note.id,
        title: note.title,
        description: note.description,
        schoolName: note.schoolName,
        disciplineName: note.disciplineName,
        subject: note.subject,
        semester: note.semester,
        fileName: req.file.filename,
        uploadedBy: req.user.id,
        isPrivate: note.isPrivate
      }
    });
  } catch (error) {
    // Delete uploaded file if database operation fails
    if (req.file) {
      try {
        await fs.unlink(req.file.path);
      } catch (unlinkError) {
        console.error('Error deleting file:', unlinkError);
      }
    }
    next(error);
  }
};

/**
 * @route   GET /api/notes/all
 * @desc    Get all notes with pagination
 * @access  Public (but filtered by privacy)
 */
const getAllNotes = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const offset = (page - 1) * limit;
    const userId = req.user?.id || null; // Get user ID if authenticated

    const [notes, total] = await Promise.all([
      Note.getAll(limit, offset, userId),
      Note.getCount(userId)
    ]);

    return paginatedResponse(res, notes, page, limit, total);
  } catch (error) {
    next(error);
  }
};

/**
 * @route   GET /api/notes/search
 * @desc    Advanced search notes with filters
 * @access  Public (but filtered by privacy)
 */
const searchNotes = async (req, res, next) => {
  try {
    const { q, userName, subject, semester, dateFrom, dateTo, sortBy, sortOrder } = req.query;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const offset = (page - 1) * limit;
    const userId = req.user?.id || null;

    const filters = {
      query: q,
      userName,
      subject,
      semester,
      dateFrom,
      dateTo,
      sortBy: sortBy || 'uploadedAt',
      sortOrder: sortOrder || 'DESC'
    };

    const notes = await Note.search(filters, limit, offset, userId);
    const totalCount = await Note.getSearchCount(filters, userId);
    
    const totalPages = Math.ceil(totalCount / limit);

    return successResponse(res, 200, 'Search results retrieved successfully', {
      filters,
      results: notes,
      count: notes.length,
      pagination: {
        currentPage: page,
        totalPages,
        totalCount,
        hasNextPage: page < totalPages,
        hasPreviousPage: page > 1
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   GET /api/notes/:id
 * @desc    Get note by ID and increment view count
 * @access  Public (but filtered by privacy)
 */
const getNoteById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user?.id || null;

    const note = await Note.findById(id);

    if (!note) {
      return errorResponse(res, 404, 'Note not found');
    }

    // Check if note is private and user is not the owner
    if (note.isPrivate && note.uploadedBy !== userId) {
      return errorResponse(res, 403, 'This note is private');
    }

    // Increment view count
    await Note.incrementViews(id);

    // Check if user has liked this note
    let hasLiked = false;
    if (userId) {
      hasLiked = await Note.hasUserLiked(id, userId);
    }

    return successResponse(res, 200, 'Note retrieved successfully', { 
      note: {
        ...note,
        hasLiked
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   GET /api/notes/download/:id
 * @desc    Download note file and increment download counter
 * @access  Private (requires authentication)
 */
const downloadNote = async (req, res, next) => {
  try {
    const { id } = req.params;

    // Check if user is authenticated
    if (!req.user || !req.user.id) {
      return errorResponse(res, 401, 'You must be logged in to download notes');
    }

    const note = await Note.findById(id);

    if (!note) {
      return errorResponse(res, 404, 'Note not found');
    }

    // Check if note is private and user is not the owner
    if (note.isPrivate && note.uploadedBy !== req.user.id) {
      return errorResponse(res, 403, 'This note is private');
    }

    const filePath = path.join(__dirname, '..', process.env.UPLOAD_DIR || 'uploads', note.filePath);

    // Check if file exists
    try {
      await fs.access(filePath);
    } catch (error) {
      return errorResponse(res, 404, 'File not found on server');
    }

    // Increment download counter
    await Note.incrementDownloads(id);

    // Send file
    res.download(filePath, `${note.title}.pdf`, (err) => {
      if (err) {
        console.error('Download error:', err);
        if (!res.headersSent) {
          return errorResponse(res, 500, 'Error downloading file');
        }
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   DELETE /api/notes/delete/:id
 * @desc    Delete note (only by uploader)
 * @access  Private
 */
const deleteNote = async (req, res, next) => {
  try {
    const { id } = req.params;

    // Get note first to get file path
    const note = await Note.findById(id);

    if (!note) {
      return errorResponse(res, 404, 'Note not found');
    }

    // Check if user is the uploader
    if (note.uploadedBy !== req.user.id) {
      return errorResponse(res, 403, 'You are not authorized to delete this note');
    }

    // Delete from database
    const deleted = await Note.delete(id, req.user.id);

    if (!deleted) {
      return errorResponse(res, 400, 'Failed to delete note');
    }

    // Delete file from storage
    const filePath = path.join(__dirname, '..', process.env.UPLOAD_DIR || 'uploads', note.filePath);
    try {
      await fs.unlink(filePath);
    } catch (error) {
      console.error('Error deleting file:', error);
      // Continue even if file deletion fails
    }

    return successResponse(res, 200, 'Note deleted successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * @route   GET /api/notes/my-notes
 * @desc    Get notes uploaded by current user
 * @access  Private
 */
const getMyNotes = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const offset = (page - 1) * limit;

    const notes = await Note.getByUser(req.user.id, limit, offset);

    return successResponse(res, 200, 'Your notes retrieved successfully', {
      notes,
      count: notes.length
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   POST /api/notes/like/:id
 * @desc    Like a note
 * @access  Private
 */
const likeNote = async (req, res, next) => {
  try {
    const { id } = req.params;

    const note = await Note.findById(id);

    if (!note) {
      return errorResponse(res, 404, 'Note not found');
    }

    // Check if note is private and user is not the owner
    if (note.isPrivate && note.uploadedBy !== req.user.id) {
      return errorResponse(res, 403, 'This note is private');
    }

    const success = await Note.likeNote(id, req.user.id);

    if (!success) {
      return errorResponse(res, 400, 'You have already liked this note');
    }

    return successResponse(res, 200, 'Note liked successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * @route   DELETE /api/notes/unlike/:id
 * @desc    Unlike a note
 * @access  Private
 */
const unlikeNote = async (req, res, next) => {
  try {
    const { id } = req.params;

    const success = await Note.unlikeNote(id, req.user.id);

    if (!success) {
      return errorResponse(res, 400, 'You have not liked this note');
    }

    return successResponse(res, 200, 'Note unliked successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * @route   GET /api/notes/liked
 * @desc    Get notes liked by current user
 * @access  Private
 */
const getLikedNotes = async (req, res, next) => {
  try {
    const notes = await Note.getLikedByUser(req.user.id);

    return successResponse(res, 200, 'Liked notes retrieved successfully', {
      notes,
      count: notes.length
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   PATCH /api/notes/toggle-privacy/:id
 * @desc    Toggle note privacy (public/private)
 * @access  Private (only owner)
 */
const toggleNotePrivacy = async (req, res, next) => {
  try {
    const { id } = req.params;

    // Get note first to verify ownership
    const note = await Note.findById(id);

    if (!note) {
      return errorResponse(res, 404, 'Note not found');
    }

    // Check if user is the uploader
    if (note.uploadedBy !== req.user.id) {
      return errorResponse(res, 403, 'You are not authorized to update this note');
    }

    // Toggle privacy
    const success = await Note.togglePrivacy(id, req.user.id);

    if (!success) {
      return errorResponse(res, 400, 'Failed to update note privacy');
    }

    const newPrivacyStatus = !note.isPrivate;

    return successResponse(res, 200, 'Note privacy updated successfully', {
      isPrivate: newPrivacyStatus
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   PATCH /api/notes/update/:id
 * @desc    Update note details
 * @access  Private (only owner)
 */
const updateNote = async (req, res, next) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    // Get note first to verify ownership
    const note = await Note.findById(id);

    if (!note) {
      return errorResponse(res, 404, 'Note not found');
    }

    // Check if user is the uploader
    if (note.uploadedBy !== req.user.id) {
      return errorResponse(res, 403, 'You are not authorized to update this note');
    }

    // Update note
    const success = await Note.update(id, req.user.id, updates);

    if (!success) {
      return errorResponse(res, 400, 'Failed to update note');
    }

    return successResponse(res, 200, 'Note updated successfully');
  } catch (error) {
    next(error);
  }
};

module.exports = {
  uploadNote,
  getAllNotes,
  searchNotes,
  getNoteById,
  downloadNote,
  deleteNote,
  getMyNotes,
  likeNote,
  unlikeNote,
  getLikedNotes,
  toggleNotePrivacy,
  updateNote
};
