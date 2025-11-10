/**
 * Notes Context
 * Manages notes state and operations
 */

import React, { createContext, useState } from 'react';
import { notesAPI } from '../services/api';
import toast from 'react-hot-toast';

export const NotesContext = createContext();

export const NotesProvider = ({ children }) => {
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    itemsPerPage: 20,
    totalItems: 0,
  });

  // Fetch all notes
  const fetchNotes = async (page = 1, limit = 20) => {
    setLoading(true);
    try {
      const response = await notesAPI.getAll(page, limit);
      setNotes(response.data.data);
      if (response.data.pagination) {
        setPagination(response.data.pagination);
      }
      return { success: true, data: response.data.data };
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to fetch notes';
      toast.error(message);
      return { success: false, message };
    } finally {
      setLoading(false);
    }
  };

  // Search notes with advanced filters
  const searchNotes = async (filters, page = 1, limit = 20) => {
    setLoading(true);
    try {
      const response = await notesAPI.search(filters, page, limit);
      setNotes(response.data.data.results);
      if (response.data.pagination) {
        setPagination(response.data.pagination);
      }
      return { success: true, data: response.data.data.results };
    } catch (error) {
      const message = error.response?.data?.message || 'Search failed';
      toast.error(message);
      return { success: false, message };
    } finally {
      setLoading(false);
    }
  };

  // Upload note
  const uploadNote = async (formData) => {
    setLoading(true);
    try {
      const response = await notesAPI.upload(formData);
      toast.success('Note uploaded successfully!');
      return { success: true, data: response.data.data };
    } catch (error) {
      const message = error.response?.data?.message || 'Upload failed';
      toast.error(message);
      return { success: false, message };
    } finally {
      setLoading(false);
    }
  };

  // Get note by ID
  const getNoteById = async (id) => {
    setLoading(true);
    try {
      const response = await notesAPI.getById(id);
      return { success: true, data: response.data.data.note };
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to fetch note';
      toast.error(message);
      return { success: false, message };
    } finally {
      setLoading(false);
    }
  };

  // Download note
  const downloadNote = async (id, title) => {
    try {
      const response = await notesAPI.download(id);
      
      // Create blob link to download
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `${title}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      
      toast.success('Download started!');
      return { success: true };
    } catch (error) {
      const message = error.response?.data?.message || 'Download failed';
      if (error.response?.status === 401) {
        toast.error('Please login to download notes');
      } else {
        toast.error(message);
      }
      return { success: false, message, status: error.response?.status };
    }
  };

  // Delete note
  const deleteNote = async (id) => {
    try {
      await notesAPI.delete(id);
      setNotes(notes.filter(note => note.id !== id));
      toast.success('Note deleted successfully!');
      return { success: true };
    } catch (error) {
      const message = error.response?.data?.message || 'Delete failed';
      toast.error(message);
      return { success: false, message };
    }
  };

  // Get user's notes
  const getMyNotes = async (page = 1, limit = 20) => {
    setLoading(true);
    try {
      const response = await notesAPI.getMyNotes(page, limit);
      setNotes(response.data.data.notes);
      return { success: true, data: response.data.data.notes };
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to fetch your notes';
      toast.error(message);
      return { success: false, message };
    } finally {
      setLoading(false);
    }
  };

  // Like a note
  const likeNote = async (id) => {
    try {
      await notesAPI.likeNote(id);
      toast.success('Note liked!');
      return { success: true };
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to like note';
      toast.error(message);
      return { success: false, message };
    }
  };

  // Unlike a note
  const unlikeNote = async (id) => {
    try {
      await notesAPI.unlikeNote(id);
      toast.success('Like removed!');
      return { success: true };
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to unlike note';
      toast.error(message);
      return { success: false, message };
    }
  };

  // Get liked notes
  const getLikedNotes = async () => {
    setLoading(true);
    try {
      const response = await notesAPI.getLikedNotes();
      setNotes(response.data.data.notes);
      return { success: true, data: response.data.data.notes };
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to fetch liked notes';
      toast.error(message);
      return { success: false, message };
    } finally {
      setLoading(false);
    }
  };

  // Toggle note privacy
  const toggleNotePrivacy = async (id) => {
    try {
      const response = await notesAPI.togglePrivacy(id);
      toast.success('Note privacy updated!');
      return { success: true, isPrivate: response.data.data.isPrivate };
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to update privacy';
      toast.error(message);
      return { success: false, message };
    }
  };

  // Update note
  const updateNote = async (id, updates) => {
    try {
      await notesAPI.updateNote(id, updates);
      toast.success('Note updated successfully!');
      return { success: true };
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to update note';
      toast.error(message);
      return { success: false, message };
    }
  };

  const value = {
    notes,
    loading,
    pagination,
    fetchNotes,
    searchNotes,
    uploadNote,
    getNoteById,
    downloadNote,
    deleteNote,
    getMyNotes,
    likeNote,
    unlikeNote,
    getLikedNotes,
    toggleNotePrivacy,
    updateNote,
  };

  return <NotesContext.Provider value={value}>{children}</NotesContext.Provider>;
};
