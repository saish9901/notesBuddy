/**
 * Notes Routes
 * Routes for note upload, retrieval, search, download, and deletion
 */

const express = require('express');
const router = express.Router();
const {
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
} = require('../controllers/notesController');
const { protect, optionalAuth } = require('../middleware/auth');
const {
  noteUploadValidation,
  searchValidation,
  paginationValidation
} = require('../middleware/validation');
const upload = require('../config/multer');

// Routes with optional auth (works for both authenticated and non-authenticated users)
router.get('/all', optionalAuth, paginationValidation, getAllNotes);
router.get('/search', optionalAuth, searchValidation, paginationValidation, searchNotes);
router.get('/:id', optionalAuth, getNoteById);

// Protected routes (requires authentication)
router.get('/download/:id', protect, downloadNote);
router.post(
  '/upload',
  protect,
  upload.single('file'),
  noteUploadValidation,
  uploadNote
);
router.delete('/delete/:id', protect, deleteNote);
router.get('/my/notes', protect, paginationValidation, getMyNotes);
router.post('/like/:id', protect, likeNote);
router.delete('/unlike/:id', protect, unlikeNote);
router.get('/my/liked', protect, getLikedNotes);
router.patch('/toggle-privacy/:id', protect, toggleNotePrivacy);
router.patch('/update/:id', protect, updateNote);

module.exports = router;
