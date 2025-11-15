import { useState, useEffect } from 'react';
import { Edit2, X, Save, Eye, Trash2, User, Mail, Shield } from 'lucide-react';
import baseUrl from '../../../server.js';

const UsersTable = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [viewModal, setViewModal] = useState({ isOpen: false, user: null });
  const [editModal, setEditModal] = useState({ isOpen: false, user: null });
  const [deleteModal, setDeleteModal] = useState({ isOpen: false, user: null });
  const [editLoading, setEditLoading] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [editError, setEditError] = useState(null);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const response = await fetch(`${baseUrl}/api/auth/users`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      const result = await response.json();
      
      if (result.success) {
        setUsers(result.users);
      } else {
        setError('Failed to fetch users: ' + result.message);
      }
    } catch (err) {
      setError('Error connecting to API: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleView = (user) => {
    setViewModal({
      isOpen: true,
      user: user
    });
  };

  const handleEdit = (user) => {
    setEditModal({
      isOpen: true,
      user: { ...user }
    });
    setEditError(null);
  };

  const handleDelete = (user) => {
    setDeleteModal({
      isOpen: true,
      user: user
    });
  };

  const handleCloseModals = () => {
    setViewModal({ isOpen: false, user: null });
    setEditModal({ isOpen: false, user: null });
    setDeleteModal({ isOpen: false, user: null });
    setEditError(null);
  };

  const handleInputChange = (field, value) => {
    setEditModal(prev => ({
      ...prev,
      user: {
        ...prev.user,
        [field]: value
      }
    }));
  };

  const handleUpdateUser = async () => {
    if (!editModal.user) return;

    try {
      setEditLoading(true);
      setEditError(null);

      const token = localStorage.getItem('token');
      const updateData = {
        id: editModal.user._id,
        email: editModal.user.email,
        phone: editModal.user.phone,
        role: editModal.user.role
      };

      const response = await fetch(`${baseUrl}/api/auth/users/update`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(updateData)
      });

      const result = await response.json();

      if (result.success) {
        setUsers(prev => prev.map(user => 
          user._id === editModal.user._id ? { ...user, ...updateData } : user
        ));
        handleCloseModals();
      } else {
        setEditError(result.message || 'Failed to update user');
      }
    } catch (err) {
      setEditError('Error updating user: ' + err.message);
    } finally {
      setEditLoading(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteModal.user) return;

    try {
      setDeleteLoading(true);
      const token = localStorage.getItem('token');

      const response = await fetch(`${baseUrl}/api/auth/users/delete`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          id: deleteModal.user._id
        })
      });

      const result = await response.json();

      if (result.success) {
        setUsers(prev => prev.filter(user => user._id !== deleteModal.user._id));
        handleCloseModals();
      } else {
        setError(result.message || 'Failed to delete user');
      }
    } catch (err) {
      setError('Error deleting user: ' + err.message);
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

  const getRoleColor = (role) => {
    switch (role) {
      case 'admin': return { bg: '#fef3c7', color: '#92400e', border: '#fde68a' };
      case 'user': return { bg: '#dbeafe', color: '#1e40af', border: '#bfdbfe' };
      case 'moderator': return { bg: '#e0e7ff', color: '#3730a3', border: '#c7d2fe' };
      default: return { bg: '#f3f4f6', color: '#6b7280', border: '#d1d5db' };
    }
  };

  if (loading) {
    return (
      <div className="users-container">
        <div className="loading-container">
          <div className="spinner"></div>
          <p>Loading users...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="users-container">
        <div className="error-container">
          <h2>Error</h2>
          <p>{error}</p>
          <button className="retry-btn" onClick={fetchUsers}>
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="users-container">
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

          .users-container {
            padding: clamp(0.5rem, 4vw, 1rem);
            background-color: var(--bg-color);
            min-height: 100vh;
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
            max-width: 1400px;
            margin: 0 auto;
            width: 100%;
            box-sizing: border-box;
          }

          .header {
            display: flex;
            flex-direction: row;
            justify-content: space-between;
            align-items: center;
            margin-bottom: clamp(0.75rem, 3vw, 1rem);
            padding: 0 clamp(0.25rem, 1vw, 0.5rem);
            flex-wrap: wrap;
            gap: clamp(0.5rem, 2vw, 0.75rem);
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
            box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
            overflow: hidden;
            border: 1px solid var(--border-color);
            overflow-x: auto;
            -webkit-overflow-scrolling: touch;
          }

          .table {
            width: 100%;
            border-collapse: collapse;
            min-width: 800px;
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

          .row:hover {
            background-color: var(--hover-color);
          }

          .td {
            padding: clamp(0.5rem, 2vw, 0.75rem) clamp(0.25rem, 1vw, 0.5rem);
            font-size: clamp(0.625rem, 2.5vw, 0.75rem);
            color: var(--text-color);
            vertical-align: middle;
          }

          .user-code {
            font-family: Monaco, "Lucida Console", monospace;
            font-size: clamp(0.625rem, 2.5vw, 0.75rem);
            color: var(--text-muted);
            background-color: var(--bg-color);
            padding: clamp(0.25rem, 1vw, 0.5rem) clamp(0.5rem, 2vw, 0.75rem);
            border-radius: 4px;
          }

          .email-container {
            display: flex;
            align-items: center;
            gap: clamp(0.25rem, 1vw, 0.5rem);
          }

          .email {
            font-weight: 500;
            color: var(--text-color);
          }

          .phone {
            font-weight: 500;
            color: var(--text-color);
          }

          .no-phone {
            color: var(--text-muted);
            font-style: italic;
            font-size: clamp(0.625rem, 2.5vw, 0.75rem);
          }

          .role {
            padding: clamp(0.25rem, 1vw, 0.5rem) clamp(0.5rem, 2vw, 0.75rem);
            border-radius: 20px;
            font-size: clamp(0.625rem, 2.5vw, 0.75rem);
            font-weight: 600;
            text-transform: capitalize;
            letter-spacing: 0.025em;
            border: 1px solid;
            display: inline-block;
          }

          .date {
            color: var(--text-muted);
            font-size: clamp(0.625rem, 2.5vw, 0.75rem);
            white-space: nowrap;
          }

          .action-buttons {
            display: flex;
            gap: clamp(0.25rem, 1vw, 0.5rem);
            align-items: center;
            flex-wrap: wrap;
          }

          .view-button, .edit-button, .delete-button {
            background-color: #6b7280;
            color: white;
            border: none;
            border-radius: 6px;
            padding: clamp(0.25rem, 1vw, 0.5rem);
            cursor: pointer;
            display: flex;
            align-items: center;
            justify-content: center;
            transition: background-color 0.2s ease, transform 0.2s ease;
          }

          .edit-button {
            background-color: var(--primary-color);
          }

          .delete-button {
            background-color: var(--danger-color);
          }

          .view-button:hover {
            background-color: #4b5563;
            transform: translateY(-1px);
          }

          .edit-button:hover {
            background-color: #5a6fd8;
            transform: translateY(-1px);
          }

          .delete-button:hover {
            background-color: #c53030;
            transform: translateY(-1px);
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
            margin-bottom: clamp(0.5rem, 2vw, 0.75rem);
          }

          .error-container {
            color: var(--danger-color);
            text-align: center;
          }

          .error-container h2 {
            font-size: clamp(1rem, 4vw, 1.125rem);
            margin-bottom: clamp(0.25rem, 1vw, 0.5rem);
          }

          .retry-btn {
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

          .retry-btn:hover {
            background-color: #c53030;
          }

          .empty-state {
            text-align: center;
            padding: clamp(1rem, 4vw, 2rem) clamp(0.5rem, 2vw, 0.75rem);
            background-color: var(--card-bg);
            border-radius: 8px;
            margin-top: clamp(0.5rem, 2vw, 0.75rem);
            color: var(--text-muted);
            border: 1px solid var(--border-color);
          }

          .empty-state h3 {
            font-size: clamp(0.875rem, 3.5vw, 1rem);
            margin-bottom: clamp(0.25rem, 1vw, 0.5rem);
          }

          .empty-state p {
            font-size: clamp(0.75rem, 3vw, 0.875rem);
            margin: 0;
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

          .delete-modal {
            max-width: min(95vw, 500px);
          }

          .modal-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding: clamp(0.5rem, 2vw, 0.75rem) clamp(0.75rem, 3vw, 1rem);
            border-bottom: 1px solid var(--border-color);
            background-color: var(--card-bg);
          }

          .delete-modal-header {
            background-color: #fed7d7;
          }

          .modal-title {
            font-size: clamp(1rem, 4vw, 1.125rem);
            font-weight: 600;
            color: var(--text-color);
            margin: 0;
          }

          .delete-modal-title {
            color: var(--danger-color);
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

          .close-button:hover {
            color: var(--text-color);
          }

          .modal-body {
            padding: clamp(0.75rem, 3vw, 1rem);
            max-height: calc(90vh - 140px);
            overflow-y: auto;
          }

          .modal-error {
            background-color: #fef2f2;
            border: 1px solid #fecaca;
            border-radius: 6px;
            padding: clamp(0.5rem, 2vw, 0.75rem);
            color: #991b1b;
            font-size: clamp(0.75rem, 3vw, 0.875rem);
            margin-bottom: clamp(0.5rem, 2vw, 0.75rem);
          }

          .details-grid {
            display: grid;
            gap: clamp(0.5rem, 2vw, 0.75rem);
          }

          .detail-section {
            padding: clamp(0.5rem, 2vw, 0.75rem);
            background-color: var(--bg-color);
            border-radius: 8px;
            border: 1px solid var(--border-color);
          }

          .section-title {
            display: flex;
            align-items: center;
            gap: clamp(0.25rem, 1vw, 0.5rem);
            font-size: clamp(0.875rem, 3.5vw, 1rem);
            font-weight: 600;
            color: var(--text-color);
            margin: 0 0 clamp(0.5rem, 2vw, 0.75rem) 0;
          }

          .detail-row {
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding: clamp(0.25rem, 1vw, 0.5rem) 0;
            border-bottom: 1px solid var(--border-color);
          }

          .detail-label {
            font-size: clamp(0.625rem, 2.5vw, 0.75rem);
            font-weight: 500;
            color: var(--text-muted);
          }

          .detail-value {
            font-size: clamp(0.625rem, 2.5vw, 0.75rem);
            font-weight: 600;
            color: var(--text-color);
            text-align: right;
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

          .input, .select {
            width: 100%;
            padding: clamp(0.5rem, 2vw, 0.625rem);
            border: 1px solid var(--border-color);
            border-radius: 6px;
            font-size: clamp(0.625rem, 2.5vw, 0.75rem);
            background-color: var(--card-bg);
            outline: none;
            box-sizing: border-box;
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
            background-color: var(--card-bg);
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

          .delete-modal-body {
            padding: clamp(0.75rem, 3vw, 1rem);
            text-align: center;
          }

          .warning-icon {
            display: flex;
            justify-content: center;
            margin-bottom: clamp(0.5rem, 2vw, 0.75rem);
          }

          .delete-message {
            font-size: clamp(0.75rem, 3vw, 0.875rem);
            color: var(--text-color);
            margin-bottom: clamp(0.25rem, 1vw, 0.5rem);
            line-height: 1.5;
          }

          .delete-warning {
            font-size: clamp(0.625rem, 2.5vw, 0.75rem);
            color: var(--text-muted);
            font-style: italic;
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

          .mobile-users {
            display: none;
          }

          .mobile-user-card {
            background: var(--card-bg);
            border: 1px solid var(--border-color);
            border-radius: 8px;
            padding: clamp(0.75rem, 3vw, 1rem);
            box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
            margin-bottom: clamp(0.5rem, 2vw, 0.75rem);
            display: flex;
            flex-direction: column;
            gap: clamp(0.5rem, 2vw, 0.75rem);
          }

          .mobile-user-info {
            display: flex;
            flex-direction: column;
            gap: clamp(0.25rem, 1vw, 0.5rem);
          }

          .mobile-user-code {
            font-size: clamp(0.75rem, 3vw, 0.875rem);
            font-weight: 600;
            color: var(--text-color);
            margin: 0;
          }

          .mobile-user-details-grid {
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
            display: flex;
            align-items: center;
            justify-content: center;
            gap: clamp(0.25rem, 1vw, 0.5rem);
          }

          .mobile-view-button {
            background-color: #6b7280;
            color: white;
          }

          .mobile-edit-button {
            background-color: var(--primary-color);
            color: white;
          }

          .mobile-delete-button {
            background-color: var(--danger-color);
            color: white;
          }

          .mobile-view-button:hover {
            background-color: #4b5563;
          }

          .mobile-edit-button:hover {
            background-color: #5a6fd8;
          }

          .mobile-delete-button:hover {
            background-color: #c53030;
          }

          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }

          .cancel-button:hover {
            background-color: var(--hover-color);
          }

          .save-button:hover {
            background-color: #2f855a;
          }

          .delete-confirm-button:hover {
            background-color: #c53030;
          }

          .input:focus, .select:focus {
            border-color: var(--primary-color);
            box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
          }

          @media (max-width: 768px) {
            .header {
              flex-direction: column;
              align-items: flex-start;
              gap: clamp(0.5rem, 2vw, 0.75rem);
            }

            .table-wrapper {
              overflow-x: auto;
              -webkit-overflow-scrolling: touch;
            }

            .th, .td {
              padding: clamp(0.25rem, 1vw, 0.5rem);
            }

            .action-buttons {
              flex-direction: column;
            }
          }

          @media (max-width: 600px) {
            .users-container {
              padding: clamp(0.5rem, 3vw, 0.75rem);
            }

            .title {
              font-size: clamp(1rem, 4vw, 1.25rem);
            }

            .stats {
              font-size: clamp(0.625rem, 2.5vw, 0.75rem);
            }

            .table {
              display: none;
            }

            .mobile-users {
              display: flex;
              flex-direction: column;
              gap: clamp(0.5rem, 2vw, 0.75rem);
            }

            .modal, .delete-modal {
              max-width: 98vw;
              margin: clamp(0.25rem, 1vw, 0.5rem);
            }

            .modal-body, .delete-modal-body {
              padding: clamp(0.5rem, 2vw, 0.75rem);
            }

            .modal-footer, .delete-modal-footer {
              flex-direction: column;
              align-items: stretch;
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
        <h2 className="title">Users Management</h2>
        <div className="stats">
          Total Users: <span className="count">{users.length}</span>
        </div>
      </div>

      <div className="table-wrapper">
        {users.length === 0 ? (
          <div className="empty-state">
            <h3>No Users Found</h3>
            <p>There are no users to display at the moment.</p>
          </div>
        ) : (
          <>
            <table className="table">
              <thead>
                <tr className="header-row">
                  <th className="th">User Code</th>
                  <th className="th">Email</th>
                  <th className="th">Phone</th>
                  <th className="th">Role</th>
                  <th className="th">Registration Date</th>
                  <th className="th">Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => {
                  const roleStyle = getRoleColor(user.role);
                  
                  return (
                    <tr key={user._id} className="row">
                      <td className="td" data-label="User Code">
                        <span className="user-code">{user.userCode}</span>
                      </td>
                      <td className="td" data-label="Email">
                        <div className="email-container">
                          <Mail size={14} color="#718096" />
                          <span className="email">{user.email}</span>
                        </div>
                      </td>
                      <td className="td" data-label="Phone">
                        <span className="phone">
                          {user.phone || <span className="no-phone">No phone</span>}
                        </span>
                      </td>
                      <td className="td" data-label="Role">
                        <span className="role" style={{
                          backgroundColor: roleStyle.bg,
                          color: roleStyle.color,
                          borderColor: roleStyle.border
                        }}>
                          {user.role}
                        </span>
                      </td>
                      <td className="td" data-label="Registration Date">
                        <span className="date">{formatDate(user.createdAt)}</span>
                      </td>
                      <td className="td" data-label="Actions">
                        <div className="action-buttons">
                          <button 
                            onClick={() => handleView(user)}
                            className="view-button"
                            title="View Details"
                          >
                            <Eye size={16} />
                          </button>
                          <button 
                            onClick={() => handleEdit(user)}
                            className="edit-button"
                            title="Edit User"
                          >
                            <Edit2 size={16} />
                          </button>
                          <button 
                            onClick={() => handleDelete(user)}
                            className="delete-button"
                            title="Delete User"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>

            <div className="mobile-users">
              {users.map((user) => {
                const roleStyle = getRoleColor(user.role);
                return (
                  <div key={user._id} className="mobile-user-card">
                    <div className="mobile-user-info">
                      <div className="mobile-user-code">{user.userCode}</div>
                      <div className="email-container">
                        <Mail size={14} color="#718096" />
                        <span className="email">{user.email}</span>
                      </div>
                    </div>
                    <div className="mobile-user-details-grid">
                      <div>
                        <div className="mobile-detail-label">Phone</div>
                        <div className="mobile-detail-value">
                          {user.phone || <span className="no-phone">No phone</span>}
                        </div>
                      </div>
                      <div>
                        <div className="mobile-detail-label">Role</div>
                        <div className="mobile-detail-value">
                          <span className="role" style={{
                            backgroundColor: roleStyle.bg,
                            color: roleStyle.color,
                            borderColor: roleStyle.border
                          }}>
                            {user.role}
                          </span>
                        </div>
                      </div>
                      <div>
                        <div className="mobile-detail-label">Registration Date</div>
                        <div className="mobile-detail-value">{formatDate(user.createdAt)}</div>
                      </div>
                    </div>
                    <div className="mobile-actions-container">
                      <button 
                        onClick={() => handleView(user)}
                        className="mobile-action-btn mobile-view-button"
                        title="View Details"
                        disabled={editLoading || deleteLoading}
                      >
                        <Eye size={16} /> View
                      </button>
                      <button 
                        onClick={() => handleEdit(user)}
                        className="mobile-action-btn mobile-edit-button"
                        title="Edit User"
                        disabled={editLoading || deleteLoading}
                      >
                        <Edit2 size={16} /> Edit
                      </button>
                      <button 
                        onClick={() => handleDelete(user)}
                        className="mobile-action-btn mobile-delete-button"
                        title="Delete User"
                        disabled={editLoading || deleteLoading}
                      >
                        <Trash2 size={16} /> Delete
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>

      {/* View Modal */}
      {viewModal.isOpen && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <h3 className="modal-title">User Details</h3>
              <button onClick={handleCloseModals} className="close-button">
                <X size={20} />
              </button>
            </div>

            <div className="modal-body">
              <div className="details-grid">
                <div className="detail-section">
                  <h4 className="section-title">
                    <User size={16} />
                    User Information
                  </h4>
                  <div className="detail-row">
                    <span className="detail-label">User ID:</span>
                    <span className="detail-value">{viewModal.user?._id}</span>
                  </div>
                  <div className="detail-row">
                    <span className="detail-label">User Code:</span>
                    <span className="detail-value">{viewModal.user?.userCode}</span>
                  </div>
                  <div className="detail-row">
                    <span className="detail-label">Email:</span>
                    <span className="detail-value">{viewModal.user?.email}</span>
                  </div>
                  <div className="detail-row">
                    <span className="detail-label">Phone:</span>
                    <span className="detail-value">
                      {viewModal.user?.phone || 'Not provided'}
                    </span>
                  </div>
                  <div className="detail-row">
                    <span className="detail-label">Role:</span>
                    <span className="detail-value">{viewModal.user?.role}</span>
                  </div>
                  <div className="detail-row">
                    <span className="detail-label">Registration Date:</span>
                    <span className="detail-value">{formatDate(viewModal.user?.createdAt)}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {editModal.isOpen && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <h3 className="modal-title">Edit User</h3>
              <button onClick={handleCloseModals} className="close-button" disabled={editLoading}>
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
                <label className="label">Email</label>
                <input
                  type="email"
                  value={editModal.user?.email || ''}
                  onChange={(e) => handleInputChange('email', e.target.value)}
                  className="input"
                  placeholder="Enter email address"
                />
              </div>

              <div className="form-group">
                <label className="label">Phone</label>
                <input
                  type="tel"
                  value={editModal.user?.phone || ''}
                  onChange={(e) => handleInputChange('phone', e.target.value)}
                  className="input"
                  placeholder="Enter phone number"
                />
              </div>

              <div className="form-group">
                <label className="label">Role</label>
                <select
                  value={editModal.user?.role || ''}
                  onChange={(e) => handleInputChange('role', e.target.value)}
                  className="select"
                >
                  <option value="user">User</option>
                  <option value="admin">Admin</option>
                  <option value="moderator">Moderator</option>
                </select>
              </div>
            </div>

            <div className="modal-footer">
              <button 
                onClick={handleCloseModals}
                className="cancel-button"
                disabled={editLoading}
              >
                Cancel
              </button>
              <button 
                onClick={handleUpdateUser}
                className="save-button"
                disabled={editLoading}
              >
                {editLoading ? (
                  'Updating...'
                ) : (
                  <>
                    <Save size={16} />
                    Update User
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteModal.isOpen && (
        <div className="modal-overlay">
          <div className="modal delete-modal">
            <div className="modal-header delete-modal-header">
              <h3 className="modal-title delete-modal-title">Delete User</h3>
              <button 
                onClick={handleCloseModals}
                className="close-button"
                disabled={deleteLoading}
              >
                <X size={20} />
              </button>
            </div>

            <div className="delete-modal-body">
              <div className="warning-icon">
                <Trash2 size={48} color="#e53e3e" />
              </div>
              <p className="delete-message">
                Are you sure you want to delete user <strong>"{deleteModal.user?.email}"</strong>?
              </p>
              <p className="delete-warning">
                This action cannot be undone and will permanently remove all user data and associated bookings.
              </p>
            </div>

            <div className="modal-footer delete-modal-footer">
              <button 
                onClick={handleCloseModals}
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
                {deleteLoading ? 'Deleting...' : 'Delete User'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default UsersTable;