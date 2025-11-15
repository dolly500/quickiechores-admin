import { useState, useEffect } from 'react';
import { Edit2, X, Save, Upload, Trash2 } from 'lucide-react';
import baseUrl from '../../../server.js';

const CategoriesTable = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [editModal, setEditModal] = useState({ isOpen: false, category: null });
  const [editLoading, setEditLoading] = useState(false);
  const [editError, setEditError] = useState(null);
  const [deleteModal, setDeleteModal] = useState({ isOpen: false, category: null });
  const [deleteLoading, setDeleteLoading] = useState(false);

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${baseUrl}/api/category/admin/list`);
      const result = await response.json();
      
      if (result.success) {
        setCategories(result.data);
      } else {
        setError('Failed to fetch categories');
      }
    } catch (err) {
      setError('Error connecting to API: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (category) => {
    setEditModal({
      isOpen: true,
      category: { ...category }
    });
    setEditError(null);
  };

  const handleCloseModal = () => {
    setEditModal({ isOpen: false, category: null });
    setEditError(null);
  };

  const handleInputChange = (field, value) => {
    setEditModal(prev => ({
      ...prev,
      category: {
        ...prev.category,
        [field]: value
      }
    }));
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setEditModal(prev => ({
        ...prev,
        category: {
          ...prev.category,
          imageFile: file
        }
      }));
    }
  };

  const handleUpdateCategory = async () => {
    if (!editModal.category) return;

    try {
      setEditLoading(true);
      setEditError(null);

      const formData = new FormData();
      formData.append('id', editModal.category._id);
      formData.append('name', editModal.category.name);
      formData.append('description', editModal.category.description);
      formData.append('isActive', editModal.category.isActive.toString());
      
      if (editModal.category.imageFile) {
        formData.append('image', editModal.category.imageFile);
      }

      const response = await fetch(`${baseUrl}/api/category/update`, {
        method: 'PUT',
        body: formData
      });

      const result = await response.json();

      if (result.success) {
        setCategories(prev => prev.map(category => 
          category._id === editModal.category._id ? result.data : category
        ));
        handleCloseModal();
      } else {
        setEditError(result.message || 'Failed to update category');
      }
    } catch (err) {
      setEditError('Error updating category: ' + err.message);
    } finally {
      setEditLoading(false);
    }
  };

  const handleDelete = (category) => {
    setDeleteModal({
      isOpen: true,
      category: category
    });
  };

  const handleCloseDeleteModal = () => {
    setDeleteModal({ isOpen: false, category: null });
  };

  const handleConfirmDelete = async () => {
    if (!deleteModal.category) return;

    try {
      setDeleteLoading(true);

      const response = await fetch(`${baseUrl}/api/category/remove`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          id: deleteModal.category._id
        })
      });

      const result = await response.json();

      if (result.success) {
        setCategories(prev => prev.filter(category => 
          category._id !== deleteModal.category._id
        ));
        handleCloseDeleteModal();
      } else {
        setError(result.message || 'Failed to delete category');
      }
    } catch (err) {
      setError('Error deleting category: ' + err.message);
    } finally {
      setDeleteLoading(false);
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const truncateText = (text, maxLength = 50) => {
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + '...';
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Loading categories...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="error-container">
        <h2>Error</h2>
        <p>{error}</p>
        <button onClick={fetchCategories} className="retry-btn">
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="categories-container">
      <style>
        {`
          :root {
            --primary-color: #667eea;
            --success-color: #38a169;
            --danger-color: #e53e3e;
            --warning-color: #d69e2e;
            --info-color: #3182ce;
            --text-color: #2d3748;
            --text-muted: #718096;
            --bg-color: #f8fafc;
            --card-bg: #ffffff;
            --border-color: #e2e8f0;
            --hover-color: #edf2f7;
          }

          .categories-container {
            padding: clamp(0.5rem, 4vw, 1rem);
            background-color: var(--bg-color);
            min-height: 100vh;
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
            width: 100%;
            box-sizing: border-box;
          }

          .header {
            display: flex;
            flex-direction: row;
            justify-content: space-between;
            align-items: center;
            margin-bottom: clamp(0.75rem, 3vw, 1rem);
            padding: 0 clamp(0.25rem, 2vw, 0.5rem);
            flex-wrap: wrap;
            gap: 0.5rem;
          }

          .title {
            font-size: clamp(1.25rem, 5vw, 1.5rem);
            font-weight: 700;
            color: var(--text-color);
            margin: 0;
          }

          .stats {
            font-size: clamp(0.75rem, 3vw, 0.875rem);
            color: var(--text-muted);
            font-weight: 500;
          }

          .count {
            color: var(--primary-color);
            font-weight: 700;
          }

          .table-wrapper {
            background-color: var(--card-bg);
            border-radius: 8px;
            box-shadow: 0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06);
            overflow: hidden;
            border: 1px solid var(--border-color);
            overflow-x: auto;
            width: 100%;
          }

          .table {
            width: 100%;
            border-collapse: collapse;
          }

          .header-row {
            background-color: var(--card-bg);
            border-bottom: 2px solid var(--border-color);
          }

          .th {
            padding: clamp(0.5rem, 2vw, 0.75rem) clamp(0.25rem, 1vw, 0.5rem);
            text-align: left;
            font-size: clamp(0.625rem, 2.5vw, 0.75rem);
            font-weight: 600;
            color: var(--text-color);
            text-transform: uppercase;
            letter-spacing: 0.05em;
            border-bottom: 2px solid var(--border-color);
            white-space: nowrap;
          }

          .row {
            border-bottom: 1px solid var(--border-color);
            transition: background-color 0.2s ease;
          }

          .td {
            padding: clamp(0.5rem, 2vw, 0.75rem) clamp(0.25rem, 1vw, 0.5rem);
            font-size: clamp(0.625rem, 2.5vw, 0.75rem);
            color: var(--text-color);
            vertical-align: middle;
          }

          .image-container {
            width: clamp(2rem, 8vw, 2.5rem);
            height: clamp(2rem, 8vw, 2.5rem);
            position: relative;
          }

          .image {
            width: 100%;
            height: 100%;
            object-fit: cover;
            border-radius: 6px;
            border: 1px solid var(--border-color);
          }

          .image-placeholder {
            width: 100%;
            height: 100%;
            background-color: var(--hover-color);
            border: 1px solid var(--border-color);
            border-radius: 6px;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: clamp(0.5rem, 2vw, 0.625rem);
            color: var(--text-muted);
            text-align: center;
            font-weight: 500;
          }

          .category-name {
            font-weight: 600;
            color: var(--text-color);
            text-transform: capitalize;
            display: block;
          }

          .description {
            color: var(--text-muted);
            line-height: 1.4;
            display: block;
          }

          .status {
            padding: clamp(0.25rem, 1vw, 0.5rem) clamp(0.5rem, 2vw, 0.75rem);
            border-radius: 16px;
            font-size: clamp(0.625rem, 2vw, 0.75rem);
            font-weight: 600;
            text-transform: uppercase;
            letter-spacing: 0.025em;
            display: inline-block;
          }

          .status-active {
            background-color: #c6f6d5;
            color: var(--success-color);
            border: 1px solid #9ae6b4;
          }

          .status-inactive {
            background-color: #fed7d7;
            color: var(--danger-color);
            border: 1px solid #feb2b2;
          }

          .date {
            color: var(--text-muted);
            font-size: clamp(0.625rem, 2vw, 0.75rem);
            white-space: nowrap;
          }

          .actions-container {
            display: flex;
            gap: clamp(0.25rem, 1vw, 0.5rem);
            align-items: center;
            flex-wrap: wrap;
          }

          .edit-button {
            background-color: var(--primary-color);
            color: white;
            border: none;
            border-radius: 6px;
            padding: clamp(0.25rem, 1vw, 0.5rem);
            cursor: pointer;
            display: flex;
            align-items: center;
            justify-content: center;
            transition: background-color 0.2s ease;
          }

          .delete-button {
            background-color: var(--danger-color);
            color: white;
            border: none;
            border-radius: 6px;
            padding: clamp(0.25rem, 1vw, 0.5rem);
            cursor: pointer;
            display: flex;
            align-items: center;
            justify-content: center;
            transition: background-color 0.2s ease;
          }

          .loading-container, .error-container {
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            min-height: clamp(8rem, 30vw, 10rem);
            background-color: var(--card-bg);
            border-radius: 8px;
            border: 1px solid var(--border-color);
          }

          .spinner {
            width: 40px;
            height: 40px;
            border: 4px solid var(--border-color);
            border-top: 4px solid var(--primary-color);
            border-radius: 50%;
            animation: spin 1s linear infinite;
            margin-bottom: 20px;
          }

          .error-container {
            color: var(--danger-color);
            text-align: center;
          }

          .retry-btn {
            background-color: var(--danger-color);
            color: white;
            border: none;
            border-radius: 6px;
            padding: clamp(0.5rem, 2vw, 0.75rem) clamp(0.75rem, 3vw, 1rem);
            font-size: clamp(0.625rem, 2.5vw, 0.75rem);
            font-weight: 500;
            cursor: pointer;
            margin-top: clamp(0.25rem, 1vw, 0.5rem);
            transition: background-color 0.2s ease;
          }

          .empty-state {
            text-align: center;
            padding: clamp(1rem, 4vw, 2rem) clamp(0.5rem, 2vw, 1rem);
            background-color: var(--card-bg);
            border-radius: 8px;
            margin-top: clamp(0.75rem, 3vw, 1rem);
            color: var(--text-muted);
          }

          .modal-overlay {
            position: fixed;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            background-color: rgba(0, 0, 0, 0.5);
            display: flex;
            align-items: center;
            justify-content: center;
            z-index: 1000;
            padding: clamp(0.5rem, 2vw, 1rem);
          }

          .modal {
            background-color: var(--card-bg);
            border-radius: 8px;
            width: 100%;
            max-width: min(95vw, 450px);
            max-height: 90vh;
            overflow: hidden;
            box-shadow: 0 10px 20px rgba(0, 0, 0, 0.2);
          }

          .modal-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding: clamp(0.5rem, 2vw, 0.75rem) clamp(0.75rem, 3vw, 1rem);
            border-bottom: 1px solid var(--border-color);
            background-color: var(--card-bg);
          }

          .modal-title {
            font-size: clamp(1rem, 4vw, 1.125rem);
            font-weight: 600;
            color: var(--text-color);
            margin: 0;
          }

          .close-button {
            background: none;
            border: none;
            color: var(--text-muted);
            cursor: pointer;
            padding: clamp(0.25rem, 1vw, 0.5rem);
            border-radius: 4px;
            transition: color 0.2s ease;
          }

          .modal-body {
            padding: clamp(0.75rem, 3vw, 1rem);
            max-height: calc(90vh - clamp(6rem, 25vw, 8rem));
            overflow-y: auto;
          }

          .modal-error {
            background-color: #fed7d7;
            border: 1px solid #feb2b2;
            border-radius: 6px;
            padding: clamp(0.5rem, 2vw, 0.75rem);
            color: var(--danger-color);
            font-size: clamp(0.625rem, 2.5vw, 0.75rem);
            margin-bottom: clamp(0.5rem, 2vw, 0.75rem);
          }

          .form-group {
            margin-bottom: clamp(0.5rem, 2vw, 0.75rem);
          }

          .label {
            display: block;
            font-size: clamp(0.625rem, 2.5vw, 0.75rem);
            font-weight: 500;
            color: var(--text-color);
            margin-bottom: clamp(0.25rem, 1vw, 0.5rem);
          }

          .input {
            width: 100%;
            padding: clamp(0.5rem, 2vw, 0.625rem) clamp(0.5rem, 2vw, 0.75rem);
            border: 1px solid var(--border-color);
            border-radius: 6px;
            font-size: clamp(0.625rem, 2.5vw, 0.75rem);
            transition: border-color 0.2s ease;
            outline: none;
            box-sizing: border-box;
          }

          .textarea {
            width: 100%;
            padding: clamp(0.5rem, 2vw, 0.625rem) clamp(0.5rem, 2vw, 0.75rem);
            border: 1px solid var(--border-color);
            border-radius: 6px;
            font-size: clamp(0.625rem, 2.5vw, 0.75rem);
            transition: border-color 0.2s ease;
            outline: none;
            resize: vertical;
            min-height: clamp(3rem, 12vw, 4rem);
            box-sizing: border-box;
          }

          .image-upload {
            display: flex;
            align-items: center;
            gap: clamp(0.25rem, 1vw, 0.5rem);
            flex-wrap: wrap;
          }

          .file-input {
            display: none;
          }

          .file-label {
            display: flex;
            align-items: center;
            gap: clamp(0.25rem, 1vw, 0.5rem);
            padding: clamp(0.5rem, 2vw, 0.625rem) clamp(0.5rem, 2vw, 0.75rem);
            background-color: var(--hover-color);
            border: 1px solid var(--border-color);
            border-radius: 6px;
            font-size: clamp(0.625rem, 2.5vw, 0.75rem);
            color: var(--text-color);
            cursor: pointer;
            transition: background-color 0.2s ease;
          }

          .file-name {
            font-size: clamp(0.625rem, 2.5vw, 0.75rem);
            color: var(--text-muted);
          }

          .current-image {
            margin-top: clamp(0.25rem, 1vw, 0.5rem);
          }

          .current-image-label {
            font-size: clamp(0.625rem, 2vw, 0.75rem);
            color: var(--text-muted);
            font-style: italic;
          }

          .checkbox-label {
            display: flex;
            align-items: center;
            gap: clamp(0.25rem, 1vw, 0.5rem);
            font-size: clamp(0.625rem, 2.5vw, 0.75rem);
            color: var(--text-color);
            cursor: pointer;
          }

          .checkbox {
            width: clamp(0.75rem, 3vw, 0.875rem);
            height: clamp(0.75rem, 3vw, 0.875rem);
            cursor: pointer;
          }

          .modal-footer {
            display: flex;
            justify-content: flex-end;
            gap: clamp(0.25rem, 1vw, 0.5rem);
            padding: clamp(0.5rem, 2vw, 0.75rem) clamp(0.75rem, 3vw, 1rem);
            border-top: 1px solid var(--border-color);
            background-color: var(--card-bg);
          }

          .cancel-button {
            padding: clamp(0.5rem, 2vw, 0.625rem) clamp(0.75rem, 3vw, 1rem);
            border: 1px solid var(--border-color);
            background-color: var(--bg-color);
            border-radius: 6px;
            font-size: clamp(0.625rem, 2.5vw, 0.75rem);
            font-weight: 500;
            color: var(--text-color);
            cursor: pointer;
            transition: background-color 0.2s ease;
          }

          .save-button {
            display: flex;
            align-items: center;
            gap: clamp(0.25rem, 1vw, 0.5rem);
            padding: clamp(0.5rem, 2vw, 0.625rem) clamp(0.75rem, 3vw, 1rem);
            background-color: var(--success-color);
            color: white;
            border: none;
            border-radius: 6px;
            font-size: clamp(0.625rem, 2.5vw, 0.75rem);
            font-weight: 500;
            cursor: pointer;
            transition: background-color 0.2s ease;
          }

          .delete-modal-container {
            background-color: var(--card-bg);
            border-radius: 8px;
            width: 100%;
            max-width: min(95vw, 400px);
            overflow: hidden;
            box-shadow: 0 10px 20px rgba(0, 0, 0, 0.2);
          }

          .delete-modal-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding: clamp(0.5rem, 2vw, 0.75rem) clamp(0.75rem, 3vw, 1rem);
            border-bottom: 1px solid var(--border-color);
            background-color: #fed7d7;
          }

          .delete-modal-title {
            font-size: clamp(1rem, 4vw, 1.125rem);
            font-weight: 600;
            color: var(--danger-color);
            margin: 0;
          }

          .delete-modal-body {
            padding: clamp(0.75rem, 3vw, 1rem);
          }

          .delete-warning {
            text-align: center;
          }

          .delete-icon {
            color: var(--danger-color);
            margin-bottom: clamp(0.5rem, 2vw, 0.75rem);
          }

          .delete-message {
            font-size: clamp(0.75rem, 3vw, 0.875rem);
            color: var(--text-color);
            margin-bottom: clamp(0.5rem, 2vw, 0.75rem);
            line-height: 1.5;
          }

          .delete-modal-footer {
            display: flex;
            justify-content: flex-end;
            gap: clamp(0.25rem, 1vw, 0.5rem);
            padding: clamp(0.5rem, 2vw, 0.75rem) clamp(0.75rem, 3vw, 1rem);
            border-top: 1px solid var(--border-color);
            background-color: var(--card-bg);
          }

          .delete-confirm-button {
            padding: clamp(0.5rem, 2vw, 0.625rem) clamp(0.75rem, 3vw, 1rem);
            background-color: var(--danger-color);
            color: white;
            border: none;
            border-radius: 6px;
            font-size: clamp(0.625rem, 2.5vw, 0.75rem);
            font-weight: 500;
            cursor: pointer;
            transition: background-color 0.2s ease;
          }

          .mobile-categories {
            display: none; /* Hide mobile layout by default */
          }

          .mobile-category-card {
            background: var(--card-bg);
            border: 1px solid var(--border-color);
            border-radius: 8px;
            padding: clamp(0.75rem, 3vw, 1rem);
            box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
            margin-bottom: clamp(0.5rem, 2vw, 0.75rem);
          }

          .mobile-category-info {
            display: flex;
            align-items: center;
            gap: clamp(0.5rem, 2vw, 0.75rem);
            margin-bottom: clamp(0.5rem, 2vw, 0.75rem);
          }

          .mobile-image {
            width: clamp(2rem, 10vw, 2.5rem);
            height: clamp(2rem, 10vw, 2.5rem);
            border-radius: 6px;
            object-fit: cover;
            border: 1px solid var(--border-color);
          }

          .mobile-image-placeholder {
            width: clamp(2rem, 10vw, 2.5rem);
            height: clamp(2rem, 10vw, 2.5rem);
            background-color: var(--hover-color);
            border: 1px solid var(--border-color);
            border-radius: 6px;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: clamp(0.5rem, 2vw, 0.625rem);
            color: var(--text-muted);
            text-align: center;
            font-weight: 500;
          }

          .mobile-category-details {
            flex: 1;
          }

          .mobile-category-name {
            font-size: clamp(0.75rem, 3vw, 0.875rem);
            font-weight: 600;
            color: var(--text-color);
            margin-bottom: clamp(0.125rem, 0.5vw, 0.25rem);
          }

          .mobile-description {
            font-size: clamp(0.625rem, 2.5vw, 0.75rem);
            color: var(--text-muted);
            overflow: hidden;
            text-overflow: ellipsis;
            display: -webkit-box;
            -webkit-line-clamp: 2;
            -webkit-box-orient: vertical;
          }

          .mobile-category-details-grid {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: clamp(0.5rem, 2vw, 0.75rem);
            margin-bottom: clamp(0.5rem, 2vw, 0.75rem);
          }

          .mobile-detail-label {
            font-size: clamp(0.625rem, 2.5vw, 0.75rem);
            color: var(--text-muted);
            font-weight: 500;
          }

          .mobile-detail-value {
            font-size: clamp(0.625rem, 2.5vw, 0.75rem);
            color: var(--text-color);
            font-weight: 500;
          }

          .mobile-status {
            font-size: clamp(0.625rem, 2vw, 0.75rem);
            padding: clamp(0.25rem, 1vw, 0.5rem) clamp(0.5rem, 2vw, 0.75rem);
            border-radius: 12px;
            font-weight: 500;
            text-transform: uppercase;
            letter-spacing: 0.5px;
          }

          .mobile-actions-container {
            display: flex;
            flex-direction: column;
            gap: clamp(0.25rem, 1vw, 0.5rem);
          }

          .mobile-action-btn {
            width: 100%;
            padding: clamp(0.5rem, 2vw, 0.625rem);
            font-size: clamp(0.625rem, 2.5vw, 0.75rem);
            text-align: center;
            border-radius: 6px;
            border: none;
            cursor: pointer;
            transition: background-color 0.2s ease;
          }

          .mobile-edit-button {
            background-color: var(--primary-color);
            color: white;
          }

          .mobile-delete-button {
            background-color: var(--danger-color);
            color: white;
          }

          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }

          .row:hover {
            background-color: var(--hover-color) !important;
          }

          .edit-button:hover {
            background-color: #5a6fd8 !important;
          }

          .delete-button:hover {
            background-color: #c53030 !important;
          }

          .retry-btn:hover {
            background-color: #c53030 !important;
          }

          .close-button:hover {
            color: var(--text-color) !important;
          }

          .file-label:hover {
            background-color: var(--border-color) !important;
          }

          .cancel-button:hover {
            background-color: var(--hover-color) !important;
          }

          .save-button:hover {
            background-color: #2f855a !important;
          }

          .delete-confirm-button:hover {
            background-color: #c53030 !important;
          }

          .mobile-edit-button:hover {
            background-color: #5a6fd8 !important;
          }

          .mobile-delete-button:hover {
            background-color: #c53030 !important;
          }

          .input:focus, .textarea:focus {
            border-color: var(--primary-color) !important;
            box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1) !important;
          }

          @media (max-width: 768px) {
            .header {
              flex-direction: column;
              align-items: flex-start;
              gap: 0.5rem;
            }

            .table-wrapper {
              overflow-x: auto;
              -webkit-overflow-scrolling: touch;
            }

            .table {
              font-size: clamp(0.625rem, 2.5vw, 0.75rem);
            }

            .th, .td {
              padding: clamp(0.25rem, 1vw, 0.5rem);
            }

            .image-container, .image-placeholder {
              width: clamp(1.5rem, 6vw, 2rem);
              height: clamp(1.5rem, 6vw, 2rem);
            }

            .actions-container {
              flex-direction: column;
            }
          }

          @media (max-width: 600px) {
            .categories-container {
              padding: clamp(0.5rem, 3vw, 0.75rem);
            }

            .header {
              flex-direction: column;
              align-items: flex-start;
              gap: 0.5rem;
            }

            .title {
              font-size: clamp(1rem, 4vw, 1.25rem);
            }

            .stats {
              font-size: clamp(0.625rem, 2.5vw, 0.75rem);
            }

            .table {
              display: none; /* Hide table on mobile */
            }

            .mobile-categories {
              display: flex;
              flex-direction: column;
              gap: clamp(0.5rem, 2vw, 0.75rem);
            }

            .modal, .delete-modal-container {
              max-width: 98vw;
              margin: clamp(0.25rem, 1vw, 0.5rem);
            }

            .modal-body, .delete-modal-body {
              padding: clamp(0.5rem, 2vw, 0.75rem);
            }

            .modal-footer, .delete-modal-footer {
              flex-direction: column;
              align-items: stretch;
              gap: clamp(0.25rem, 1vw, 0.5rem);
            }

            .cancel-button, .save-button, .delete-confirm-button {
              width: 100%;
              text-align: center;
              padding: clamp(0.5rem, 2vw, 0.75rem);
            }
          }
        `}
      </style>

      <div className="header">
        <h2 className="title">Chores Categories Management</h2>
        <div className="stats">
          Total Categories: <span className="count">{categories.length}</span>
        </div>
      </div>

      <div className="table-wrapper">
        {categories.length === 0 ? (
          <div className="empty-state">
            <h3>No Categories Found</h3>
            <p>There are no categories to display at the moment.</p>
          </div>
        ) : (
          <>
            <table className="table">
              <thead>
                <tr className="header-row">
                  <th className="th">Image</th>
                  <th className="th">Name</th>
                  <th className="th">Description</th>
                  <th className="th">Status</th>
                  <th className="th">Created</th>
                  <th className="th">Updated</th>
                  <th className="th">Actions</th>
                </tr>
              </thead>
              <tbody>
                {categories.map((category) => (
                  <tr key={category._id} className="row">
                    <td className="td" data-label="Image">
                      {category.image ? (
                        <div className="image-container">
                          <img 
                            src={`${baseUrl}/Uploads/${category.image}`} 
                            alt={category.name}
                            className="image"
                            onError={(e) => {
                              e.target.style.display = 'none';
                              e.target.nextSibling.style.display = 'flex';
                            }}
                          />
                          <div className="image-placeholder" style={{ display: 'none' }}>
                            No Image
                          </div>
                        </div>
                      ) : (
                        <div className="image-placeholder">No Image</div>
                      )}
                    </td>
                    <td className="td" data-label="Name">
                      <span className="category-name">{category.name}</span>
                    </td>
                    <td className="td" data-label="Description">
                      <span className="description" title={category.description}>
                        {truncateText(category.description)}
                      </span>
                    </td>
                    <td className="td" data-label="Status">
                      <span className={`status ${category.isActive ? 'status-active' : 'status-inactive'}`}>
                        {category.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="td" data-label="Created">
                      <span className="date">{formatDate(category.createdAt)}</span>
                    </td>
                    <td className="td" data-label="Updated">
                      <span className="date">{formatDate(category.updatedAt)}</span>
                    </td>
                    <td className="td" data-label="Actions">
                      <div className="actions-container">
                        <button 
                          onClick={() => handleEdit(category)}
                          className="edit-button"
                          title="Edit Category"
                        >
                          <Edit2 size={16} />
                        </button>
                        <button 
                          onClick={() => handleDelete(category)}
                          className="delete-button"
                          title="Delete Category"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="mobile-categories">
              {categories.map((category) => (
                <div key={category._id} className="mobile-category-card">
                  <div className="mobile-category-info">
                    {category.image ? (
                      <div className="image-container">
                        <img 
                          src={`${baseUrl}/Uploads/${category.image}`} 
                          alt={category.name}
                          className="mobile-image"
                          onError={(e) => {
                            e.target.style.display = 'none';
                            e.target.nextSibling.style.display = 'flex';
                          }}
                        />
                        <div className="mobile-image-placeholder" style={{ display: 'none' }}>
                          No Image
                        </div>
                      </div>
                    ) : (
                      <div className="mobile-image-placeholder">No Image</div>
                    )}
                    <div className="mobile-category-details">
                      <div className="mobile-category-name">{category.name}</div>
                      <div className="mobile-description" title={category.description}>
                        {truncateText(category.description, 100)}
                      </div>
                    </div>
                  </div>
                  <div className="mobile-category-details-grid">
                    <div>
                      <div className="mobile-detail-label">Status</div>
                      <div className="mobile-detail-value">
                        <span className={`mobile-status ${category.isActive ? 'status-active' : 'status-inactive'}`}>
                          {category.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </div>
                    </div>
                    <div>
                      <div className="mobile-detail-label">Created</div>
                      <div className="mobile-detail-value">{formatDate(category.createdAt)}</div>
                    </div>
                    <div>
                      <div className="mobile-detail-label">Updated</div>
                      <div className="mobile-detail-value">{formatDate(category.updatedAt)}</div>
                    </div>
                  </div>
                  <div className="mobile-actions-container">
                    <button 
                      onClick={() => handleEdit(category)}
                      className="mobile-action-btn mobile-edit-button"
                      title="Edit Category"
                    >
                      Edit
                    </button>
                    <button 
                      onClick={() => handleDelete(category)}
                      className="mobile-action-btn mobile-delete-button"
                      title="Delete Category"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      {editModal.isOpen && (
        <div className="modal-overlay" onClick={handleCloseModal}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">Edit Category</h3>
              <button 
                onClick={handleCloseModal}
                className="close-button"
              >
                <X size={20} />
              </button>
            </div>

            <div className="modal-body">
              {editError && (
                <div className="modal-error">
                  {editError}
                </div>
              )}

              <div className="form-group">
                <label className="label">Category Name</label>
                <input
                  type="text"
                  value={editModal.category?.name || ''}
                  onChange={(e) => handleInputChange('name', e.target.value)}
                  className="input"
                  placeholder="Enter category name"
                />
              </div>

              <div className="form-group">
                <label className="label">Description</label>
                <textarea
                  value={editModal.category?.description || ''}
                  onChange={(e) => handleInputChange('description', e.target.value)}
                  className="textarea"
                  placeholder="Enter category description"
                  rows="3"
                />
              </div>

              <div className="form-group">
                <label className="label">Image</label>
                <div className="image-upload">
                  <input
                    type="file"
                    id="image-upload"
                    accept="image/*"
                    onChange={handleImageChange}
                    className="file-input"
                  />
                  <label htmlFor="image-upload" className="file-label">
                    <Upload size={16} />
                    Choose New Image
                  </label>
                  {editModal.category?.imageFile && (
                    <span className="file-name">
                      {editModal.category.imageFile.name}
                    </span>
                  )}
                </div>
                {editModal.category?.image && !editModal.category?.imageFile && (
                  <div className="current-image">
                    <span className="current-image-label">Current image: {editModal.category.image}</span>
                  </div>
                )}
              </div>

              <div className="form-group">
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={editModal.category?.isActive || false}
                    onChange={(e) => handleInputChange('isActive', e.target.checked)}
                    className="checkbox"
                  />
                  Active Category
                </label>
              </div>
            </div>

            <div className="modal-footer">
              <button 
                onClick={handleCloseModal}
                className="cancel-button"
                disabled={editLoading}
              >
                Cancel
              </button>
              <button 
                onClick={handleUpdateCategory}
                className="save-button"
                disabled={editLoading}
              >
                {editLoading ? (
                  'Updating...'
                ) : (
                  <>
                    <Save size={16} />
                    Update Category
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {deleteModal.isOpen && (
        <div className="modal-overlay" onClick={handleCloseDeleteModal}>
          <div className="delete-modal-container" onClick={(e) => e.stopPropagation()}>
            <div className="delete-modal-header">
              <h3 className="delete-modal-title">Delete Category</h3>
              <button 
                onClick={handleCloseDeleteModal}
                className="close-button"
                disabled={deleteLoading}
              >
                <X size={20} />
              </button>
            </div>

            <div className="delete-modal-body">
              <div className="delete-warning">
                <Trash2 size={48} className="delete-icon" />
                <p className="delete-message">
                  Are you sure you want to delete the category <strong>"{deleteModal.category?.name}"</strong>?
                </p>
              </div>
            </div>

            <div className="delete-modal-footer">
              <button 
                onClick={handleCloseDeleteModal}
                className="cancel-button"
                disabled={deleteLoading}
              >
                Cancel
              </button>
              <button 
                onClick={handleConfirmDelete}
                className="delete-confirm-button"
                disabled={deleteLoading}
              >
                {deleteLoading ? 'Deleting...' : 'Delete Category'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CategoriesTable;