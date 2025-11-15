import { useState, useEffect } from 'react';
import { Edit2, X, Save, Upload, Trash2 } from 'lucide-react';
import baseUrl from '../../../server.js';

const ServicesTable = () => {
  const [services, setServices] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [editModal, setEditModal] = useState({ isOpen: false, service: null });
  const [editLoading, setEditLoading] = useState(false);
  const [editError, setEditError] = useState(null);
  const [deleteModal, setDeleteModal] = useState({ isOpen: false, service: null });
  const [deleteLoading, setDeleteLoading] = useState(false);

  useEffect(() => {
    fetchServices();
    fetchCategories();
  }, []);

  const fetchServices = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const response = await fetch(`${baseUrl}/api/service/all`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      const result = await response.json();
      
      if (result.success) {
        setServices(result.data);
      } else {
        setError('Failed to fetch services: ' + result.message);
      }
    } catch (err) {
      setError('Error connecting to API: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const response = await fetch(`${baseUrl}/api/category/list`);
      const result = await response.json();
      
      if (result.success) {
        setCategories(result.data);
      }
    } catch (err) {
      console.error('Error fetching categories:', err);
    }
  };

  const handleEdit = (service) => {
    setEditModal({
      isOpen: true,
      service: {
        ...service,
        categoryName: service.category?.name || ''
      }
    });
    setEditError(null);
  };

  const handleCloseModal = () => {
    setEditModal({ isOpen: false, service: null });
    setEditError(null);
  };

  const handleDelete = (service) => {
    setDeleteModal({
      isOpen: true,
      service: service
    });
  };

  const handleCloseDeleteModal = () => {
    setDeleteModal({ isOpen: false, service: null });
  };

  const handleConfirmDelete = async () => {
    if (!deleteModal.service) return;

    try {
      setDeleteLoading(true);
      const token = localStorage.getItem('token');

      const response = await fetch(`${baseUrl}/api/service/remove`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          id: deleteModal.service._id
        })
      });

      const result = await response.json();

      if (result.success) {
        setServices(prev => prev.filter(service => service._id !== deleteModal.service._id));
        handleCloseDeleteModal();
      } else {
        setError(result.message || 'Failed to delete service');
      }
    } catch (err) {
      setError('Error deleting service: ' + err.message);
    } finally {
      setDeleteLoading(false);
    }
  };

  const handleInputChange = (field, value) => {
    setEditModal(prev => ({
      ...prev,
      service: {
        ...prev.service,
        [field]: value
      }
    }));
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setEditModal(prev => ({
        ...prev,
        service: {
          ...prev.service,
          imageFile: file
        }
      }));
    }
  };

  const handleUpdateService = async () => {
    if (!editModal.service) return;

    try {
      setEditLoading(true);
      setEditError(null);

      const token = localStorage.getItem('token');
      const formData = new FormData();
      formData.append('id', editModal.service._id);
      formData.append('name', editModal.service.name);
      formData.append('description', editModal.service.description);
      formData.append('price', editModal.service.price.toString());
      formData.append('category', editModal.service.categoryName);
      formData.append('isActive', editModal.service.isActive.toString());
      
      if (editModal.service.imageFile) {
        formData.append('image', editModal.service.imageFile);
      }

      const response = await fetch(`${baseUrl}/api/service/update`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: formData
      });

      const result = await response.json();

      if (result.success) {
        setServices(prev => prev.map(service => 
          service._id === editModal.service._id ? result.data : service
        ));
        handleCloseModal();
      } else {
        setEditError(result.message || 'Failed to update service');
      }
    } catch (err) {
      setEditError('Error updating service: ' + err.message);
    } finally {
      setEditLoading(false);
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

  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'GBP'
    }).format(price);
  };

  const truncateText = (text, maxLength = 40) => {
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + '...';
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Loading services...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="error-container">
        <h2>Error</h2>
        <p>{error}</p>
        <button onClick={fetchServices} className="retry-btn">
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="services-container">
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

          .services-container {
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

          .service-name {
            font-weight: 600;
            color: var(--text-color);
            text-transform: capitalize;
            display: block;
            min-width: 120px;
          }

          .description {
            color: var(--text-muted);
            line-height: 1.4;
            display: block;
            max-width: 200px;
          }

          .category-tag {
            background-color: #dbeafe;
            color: var(--info-color);
            padding: clamp(0.25rem, 1vw, 0.5rem) clamp(0.5rem, 2vw, 0.75rem);
            border-radius: 12px;
            font-size: clamp(0.625rem, 2vw, 0.75rem);
            font-weight: 500;
            text-transform: capitalize;
            border: 1px solid #bfdbfe;
          }

          .no-category {
            color: var(--text-muted);
            font-style: italic;
            font-size: clamp(0.625rem, 2vw, 0.75rem);
          }

          .price {
            font-weight: 700;
            color: var(--success-color);
            font-size: clamp(0.75rem, 3vw, 0.875rem);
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

          .action-buttons {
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
            max-width: min(95vw, 600px);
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

          .form-row {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: clamp(0.5rem, 2vw, 0.75rem);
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

          .select {
            width: 100%;
            padding: clamp(0.5rem, 2vw, 0.625rem) clamp(0.5rem, 2vw, 0.75rem);
            border: 1px solid var(--border-color);
            border-radius: 6px;
            font-size: clamp(0.625rem, 2.5vw, 0.75rem);
            background-color: var(--card-bg);
            outline: none;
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
            text-align: center;
          }

          .delete-warning {
            display: flex;
            flex-direction: column;
            align-items: center;
          }

          .delete-icon {
            color: var(--danger-color);
            margin-bottom: clamp(0.5rem, 2vw, 0.75rem);
          }

          .delete-message {
            font-size: clamp(0.75rem, 3vw, 0.875rem);
            color: var(--text-color);
            margin-bottom: clamp(0.25rem, 1vw, 0.5rem);
            line-height: 1.5;
          }

          .delete-warning-text {
            font-size: clamp(0.625rem, 2.5vw, 0.75rem);
            color: var(--text-muted);
            font-style: italic;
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

          .mobile-services {
            display: none; /* Hide mobile layout by default */
          }

          .mobile-service-card {
            background: var(--card-bg);
            border: 1px solid var(--border-color);
            border-radius: 8px;
            padding: clamp(0.75rem, 3vw, 1rem);
            box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
            margin-bottom: clamp(0.5rem, 2vw, 0.75rem);
          }

          .mobile-service-info {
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

          .mobile-service-details {
            flex: 1;
          }

          .mobile-service-name {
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

          .mobile-service-details-grid {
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

          .mobile-category-tag {
            font-size: clamp(0.625rem, 2vw, 0.75rem);
            padding: clamp(0.25rem, 1vw, 0.5rem) clamp(0.5rem, 2vw, 0.75rem);
            border-radius: 12px;
            font-weight: 500;
            text-transform: capitalize;
            background-color: #dbeafe;
            color: var(--info-color);
            border: 1px solid #bfdbfe;
          }

          .mobile-no-category {
            font-size: clamp(0.625rem, 2vw, 0.75rem);
            color: var(--text-muted);
            font-style: italic;
          }

          .mobile-price {
            font-size: clamp(0.75rem, 3vw, 0.875rem);
            font-weight: 700;
            color: var(--success-color);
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

          .input:focus, .textarea:focus, .select:focus {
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

            .description {
              max-width: 150px;
            }

            .action-buttons {
              flex-direction: column;
            }
          }

          @media (max-width: 600px) {
            .services-container {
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

            .mobile-services {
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
        <h2 className="title">Chores Management</h2>
        <div className="stats">
          Total Chores: <span className="count">{services.length}</span>
        </div>
      </div>

      <div className="table-wrapper">
        {services.length === 0 ? (
          <div className="empty-state">
            <h3>No Services Found</h3>
            <p>There are no services to display at the moment.</p>
          </div>
        ) : (
          <>
            <table className="table">
              <thead>
                <tr className="header-row">
                  <th className="th">Image</th>
                  <th className="th">Chores Name</th>
                  <th className="th">Description</th>
                  <th className="th">Category</th>
                  <th className="th">Price</th>
                  <th className="th">Status</th>
                  <th className="th">Created</th>
                  <th className="th">Updated at</th>
                  <th className="th">Actions</th>
                </tr>
              </thead>
              <tbody>
                {services.map((service) => (
                  <tr key={service._id} className="row">
                    <td className="td" data-label="Image">
                      {service.image ? (
                        <div className="image-container">
                          <img 
                            src={`${baseUrl}/Uploads/${service.image}`} 
                            alt={service.name}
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
                      <span className="service-name">{service.name}</span>
                    </td>
                    <td className="td" data-label="Description">
                      <span className="description" title={service.description}>
                        {truncateText(service.description)}
                      </span>
                    </td>
                    <td className="td" data-label="Category">
                      {service.category ? (
                        <span className="category-tag">
                          {service.category.name}
                        </span>
                      ) : (
                        <span className="no-category">No Category</span>
                      )}
                    </td>
                    <td className="td" data-label="Price">
                      <span className="price">{formatPrice(service.price)}</span>
                    </td>
                    <td className="td" data-label="Status">
                      <span className={`status ${service.isActive ? 'status-active' : 'status-inactive'}`}>
                        {service.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="td" data-label="Created">
                      <span className="date">{formatDate(service.createdAt)}</span>
                    </td>
                    <td className="td" data-label="Updated">
                      <span className="date">{formatDate(service.updatedAt)}</span>
                    </td>
                    <td className="td" data-label="Actions">
                      <div className="action-buttons">
                        <button 
                          onClick={() => handleEdit(service)}
                          className="edit-button"
                          title="Edit Service"
                        >
                          <Edit2 size={16} />
                        </button>
                        <button 
                          onClick={() => handleDelete(service)}
                          className="delete-button"
                          title="Delete Service"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="mobile-services">
              {services.map((service) => (
                <div key={service._id} className="mobile-service-card">
                  <div className="mobile-service-info">
                    {service.image ? (
                      <div className="image-container">
                        <img 
                          src={`${baseUrl}/Uploads/${service.image}`} 
                          alt={service.name}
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
                    <div className="mobile-service-details">
                      <div className="mobile-service-name">{service.name}</div>
                      <div className="mobile-description" title={service.description}>
                        {truncateText(service.description, 100)}
                      </div>
                    </div>
                  </div>
                  <div className="mobile-service-details-grid">
                    <div>
                      <div className="mobile-detail-label">Category</div>
                      <div className="mobile-detail-value">
                        {service.category ? (
                          <span className="mobile-category-tag">
                            {service.category.name}
                          </span>
                        ) : (
                          <span className="mobile-no-category">No Category</span>
                        )}
                      </div>
                    </div>
                    <div>
                      <div className="mobile-detail-label">Price</div>
                      <div className="mobile-detail-value mobile-price">{formatPrice(service.price)}</div>
                    </div>
                    <div>
                      <div className="mobile-detail-label">Status</div>
                      <div className="mobile-detail-value">
                        <span className={`mobile-status ${service.isActive ? 'status-active' : 'status-inactive'}`}>
                          {service.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </div>
                    </div>
                    <div>
                      <div className="mobile-detail-label">Created</div>
                      <div className="mobile-detail-value">{formatDate(service.createdAt)}</div>
                    </div>
                    <div>
                      <div className="mobile-detail-label">Updated</div>
                      <div className="mobile-detail-value">{formatDate(service.updatedAt)}</div>
                    </div>
                  </div>
                  <div className="mobile-actions-container">
                    <button 
                      onClick={() => handleEdit(service)}
                      className="mobile-action-btn mobile-edit-button"
                      title="Edit Service"
                    >
                      Edit
                    </button>
                    <button 
                      onClick={() => handleDelete(service)}
                      className="mobile-action-btn mobile-delete-button"
                      title="Delete Service"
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
              <h3 className="modal-title">Edit Service</h3>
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
                <label className="label">Service Name</label>
                <input
                  type="text"
                  value={editModal.service?.name || ''}
                  onChange={(e) => handleInputChange('name', e.target.value)}
                  className="input"
                  placeholder="Enter service name"
                />
              </div>

              <div className="form-group">
                <label className="label">Description</label>
                <textarea
                  value={editModal.service?.description || ''}
                  onChange={(e) => handleInputChange('description', e.target.value)}
                  className="textarea"
                  placeholder="Enter service description"
                  rows="3"
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label className="label">Price (£)</label>
                  <input
                    type="number"
                    value={editModal.service?.price || ''}
                    onChange={(e) => handleInputChange('price', parseFloat(e.target.value) || 0)}
                    className="input"
                    placeholder="0.00"
                    min="0"
                    step="0.01"
                  />
                </div>

                <div className="form-group">
                  <label className="label">Category</label>
                  <select
                    value={editModal.service?.categoryId || ''}
                    onChange={(e) => handleInputChange('categoryId', e.target.value)}
                    className="select"
                  >
                    <option value="">Select Category</option>
                    {categories.map((category) => (
                      <option key={category._id} value={category._id}>
                        {category.name}
                      </option>
                    ))}
                  </select>
                </div>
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
                  {editModal.service?.imageFile && (
                    <span className="file-name">
                      {editModal.service.imageFile.name}
                    </span>
                  )}
                </div>
              </div>

              <div className="form-group">
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={editModal.service?.isActive || false}
                    onChange={(e) => handleInputChange('isActive', e.target.checked)}
                    className="checkbox"
                  />
                  Active Service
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
                onClick={handleUpdateService}
                className="save-button"
                disabled={editLoading}
              >
                {editLoading ? (
                  'Updating...'
                ) : (
                  <>
                    <Save size={16} />
                    Update Service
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
              <h3 className="delete-modal-title">Delete Service</h3>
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
                  Are you sure you want to delete the service <strong>"{deleteModal.service?.name}"</strong>?
                </p>
                <p className="delete-warning-text">
                  This action cannot be undone.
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
                {deleteLoading ? 'Deleting...' : 'Delete Service'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ServicesTable;