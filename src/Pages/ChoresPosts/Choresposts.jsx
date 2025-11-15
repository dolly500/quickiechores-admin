import { useState, useEffect } from 'react';
import baseUrl from '../../../server.js';

const AdminPostsTable = () => {
  const [posts, setPosts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [pagination, setPagination] = useState(null);
  const [editingPost, setEditingPost] = useState(null);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deletingPost, setDeletingPost] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    Promise.all([fetchPosts(), fetchCategories()])
      .catch(err => console.error('Error in initial fetch:', err))
      .finally(() => setLoading(false));
  }, []);

  const fetchPosts = async () => {
    try {
      const response = await fetch(`${baseUrl}/api/posts/admin/list`);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      
      if (data.success) {
        setPosts(data.data);
        setPagination(data.pagination);
      } else {
        throw new Error('Failed to fetch posts');
      }
    } catch (err) {
      setError(err.message);
      console.error('Error fetching posts:', err);
    }
  };

  const fetchCategories = async () => {
    try {
      const response = await fetch(`${baseUrl}/api/category/list`);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      
      if (data.success) {
        setCategories(data.data);
      } else {
        throw new Error('Failed to fetch categories');
      }
    } catch (err) {
      console.error('Error fetching categories:', err);
      setError(err.message);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const truncateContent = (content, maxLength = 100) => {
    return content.length > maxLength ? content.substring(0, maxLength) + '...' : content;
  };

  const handleEdit = (post) => {
    setEditingPost({
      id: post._id,
      title: post.title,
      content: post.content,
      category: post.categoryName,
      featured: post.featured,
      isPublished: post.isPublished,
      image: null
    });
    setShowEditModal(true);
  };

  const handleDelete = (post) => {
    setDeletingPost(post);
    setShowDeleteModal(true);
  };

  const submitEdit = async (e) => {
    e.preventDefault();
    setActionLoading(true);
    
    try {
      const formData = new FormData();
      formData.append('id', editingPost.id);
      formData.append('title', editingPost.title);
      formData.append('content', editingPost.content);
      formData.append('category', editingPost.category);
      formData.append('featured', editingPost.featured);
      formData.append('isPublished', editingPost.isPublished);
      
      if (editingPost.image) {
        formData.append('image', editingPost.image);
      }

      const response = await fetch(`${baseUrl}/api/posts/edit`, {
        method: 'PUT',
        body: formData
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      
      if (data.success) {
        await fetchPosts();
        setShowEditModal(false);
        setEditingPost(null);
      } else {
        throw new Error(data.message || 'Failed to update post');
      }
    } catch (err) {
      console.error('Error updating post:', err);
      alert('Error updating post: ' + err.message);
    } finally {
      setActionLoading(false);
    }
  };

  const confirmDelete = async () => {
    setActionLoading(true);
    
    try {
      const response = await fetch(`${baseUrl}/api/posts/remove`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          id: deletingPost._id
        })
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      
      if (data.success) {
        setPosts(posts.filter(post => post._id !== deletingPost._id));
        setShowDeleteModal(false);
        setDeletingPost(null);
      } else {
        throw new Error(data.message || 'Failed to delete post');
      }
    } catch (err) {
      console.error('Error deleting post:', err);
      alert('Error deleting post: ' + err.message);
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="posts-container">
        <div className="loading-container">
          <div className="spinner"></div>
          <p>Loading posts...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="posts-container">
        <div className="error-container">
          <h2>Error</h2>
          <p>Error loading data: {error}</p>
          <button className="retry-btn" onClick={() => Promise.all([fetchPosts(), fetchCategories()])}>
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="posts-container">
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

          .posts-container {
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
            flex-wrap: wrap;
            gap: clamp(0.5rem, 2vw, 0.75rem);
          }

          .title {
            font-size: clamp(1.25rem, 5vw, 1.5rem);
            font-weight: 500;
            color: var(--text-color);
            margin: 0;
          }

          .pagination-info {
            font-size: clamp(0.625rem, 2.5vw, 0.75rem);
            color: var(--text-muted);
            font-weight: 400;
          }

          .table-container {
            background-color: var(--card-bg);
            border-radius: 8px;
            box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
            overflow: hidden;
            border: 1px solid var(--border-color);
            overflow-x: auto;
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
            font-weight: 400;
            color: var(--text-color);
            text-transform: uppercase;
            letter-spacing: 0.05em;
            border-bottom: 2px solid var(--border-color);
            white-space: nowrap;
          }

          .body-row {
            border-bottom: 1px solid var(--border-color);
            transition: background-color 0.2s ease;
          }

          .body-row:hover {
            background-color: var(--hover-color);
          }

          .td {
            padding: clamp(0.5rem, 2vw, 0.75rem) clamp(0.25rem, 1vw, 0.5rem);
            font-size: clamp(0.625rem, 2.5vw, 0.75rem);
            color: var(--text-color);
            vertical-align: top;
          }

          .post-image {
            width: clamp(3rem, 12vw, 3.75rem);
            height: clamp(2rem, 8vw, 2.5rem);
            object-fit: cover;
            border-radius: 6px;
            display: block;
          }

          .title-cell {
            max-width: 300px;
            display: flex;
            flex-direction: column;
            gap: clamp(0.125rem, 0.5vw, 0.25rem);
          }

          .post-title {
            font-size: clamp(0.625rem, 2.5vw, 0.75rem);
            font-weight: 400;
            color: var(--text-color);
            margin: 0;
          }

          .excerpt {
            font-size: clamp(0.625rem, 2.5vw, 0.75rem);
            color: var(--text-muted);
            line-height: 1.4;
            margin: 0;
          }

          .metadata {
            font-size: clamp(0.5rem, 2vw, 0.625rem);
            color: var(--text-muted);
          }

          .category-badge {
            display: inline-block;
            padding: clamp(0.25rem, 1vw, 0.5rem) clamp(0.5rem, 2vw, 0.75rem);
            background-color: #dbeafe;
            color: #1e40af;
            font-size: clamp(0.625rem, 2.5vw, 0.75rem);
            font-weight: 500;
            border-radius: 6px;
          }

          .status-badge {
            display: inline-block;
            padding: clamp(0.25rem, 1vw, 0.5rem) clamp(0.5rem, 2vw, 0.75rem);
            color: white;
            font-size: clamp(0.625rem, 2.5vw, 0.75rem);
            font-weight: 500;
            border-radius: 6px;
          }

          .featured-badge {
            display: inline-block;
            padding: clamp(0.25rem, 1vw, 0.5rem) clamp(0.5rem, 2vw, 0.75rem);
            color: white;
            font-size: clamp(0.625rem, 2.5vw, 0.75rem);
            font-weight: 500;
            border-radius: 6px;
          }

          .actions {
            display: flex;
            gap: clamp(0.25rem, 1vw, 0.5rem);
            flex-wrap: wrap;
          }

          .action-button {
            padding: clamp(0.25rem, 1vw, 0.5rem) clamp(0.5rem, 2vw, 0.75rem);
            background-color: var(--primary-color);
            color: white;
            border: none;
            border-radius: 6px;
            font-size: clamp(0.625rem, 2.5vw, 0.75rem);
            font-weight: 500;
            cursor: pointer;
            transition: background-color 0.2s ease, transform 0.2s ease;
          }

          .action-button.delete {
            background-color: var(--danger-color);
          }

          .action-button:hover {
            opacity: 0.9;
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

          .empty-state {
            text-align: center;
            padding: clamp(1rem, 4vw, 2rem);
            color: var(--text-muted);
            font-size: clamp(0.75rem, 3vw, 0.875rem);
            background-color: var(--card-bg);
            border-radius: 8px;
            margin-top: clamp(0.5rem, 2vw, 0.75rem);
          }

          .modal-overlay {
            position: fixed;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            background-color: rgba(0, 0, 0, 0.5);
            display: flex;
            justify-content: center;
            align-items: center;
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
            max-width: min(95vw, 400px);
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

          .form {
            padding: clamp(0.75rem, 3vw, 1rem);
          }

          .form-group {
            margin-bottom: clamp(0.5rem, 2vw, 0.75rem);
          }

          .form-row {
            display: flex;
            gap: clamp(0.5rem, 2vw, 0.75rem);
            margin-bottom: clamp(0.5rem, 2vw, 0.75rem);
            flex-wrap: wrap;
          }

          .label {
            display: block;
            font-size: clamp(0.625rem, 2.5vw, 0.75rem);
            font-weight: 500;
            color: var(--text-color);
            margin-bottom: clamp(0.25rem, 1vw, 0.5rem);
          }

          .input, .textarea, .select {
            width: 100%;
            padding: clamp(0.5rem, 2vw, 0.625rem);
            border: 1px solid var(--border-color);
            border-radius: 6px;
            font-size: clamp(0.625rem, 2.5vw, 0.75rem);
            background-color: var(--card-bg);
            outline: none;
            box-sizing: border-box;
          }

          .textarea {
            height: clamp(4rem, 16vw, 5rem);
            resize: vertical;
          }

          .file-input {
            padding: clamp(0.25rem, 1vw, 0.5rem);
            background-color: var(--bg-color);
          }

          .checkbox-group {
            flex: 1;
            display: flex;
            align-items: center;
            gap: clamp(0.25rem, 1vw, 0.5rem);
          }

          .checkbox-label {
            font-size: clamp(0.625rem, 2.5vw, 0.75rem);
            color: var(--text-color);
            cursor: pointer;
            display: flex;
            align-items: center;
            gap: clamp(0.25rem, 1vw, 0.5rem);
          }

          .checkbox {
            width: clamp(0.75rem, 3vw, 1rem);
            height: clamp(0.75rem, 3vw, 1rem);
          }

          .modal-actions {
            display: flex;
            gap: clamp(0.25rem, 1vw, 0.5rem);
            justify-content: flex-end;
            margin-top: clamp(0.5rem, 2vw, 0.75rem);
            padding: clamp(0.5rem, 2vw, 0.75rem) clamp(0.75rem, 3vw, 1rem);
            border-top: 1px solid var(--border-color);
          }

          .cancel-button {
            padding: clamp(0.5rem, 2vw, 0.625rem) clamp(0.75rem, 3vw, 1rem);
            background-color: var(--bg-color);
            color: var(--text-color);
            border: 1px solid var(--border-color);
            border-radius: 6px;
            font-size: clamp(0.625rem, 2.5vw, 0.75rem);
            font-weight: 500;
            cursor: pointer;
            transition: background-color 0.2s ease;
          }

          .submit-button {
            padding: clamp(0.5rem, 2vw, 0.625rem) clamp(0.75rem, 3vw, 1rem);
            background-color: var(--primary-color);
            color: white;
            border: none;
            border-radius: 6px;
            font-size: clamp(0.625rem, 2.5vw, 0.75rem);
            font-weight: 500;
            cursor: pointer;
            transition: background-color 0.2s ease;
          }

          .delete-button {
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

          .delete-content {
            padding: clamp(0.75rem, 3vw, 1rem);
            text-align: center;
          }

          .delete-text {
            font-size: clamp(0.75rem, 3vw, 0.875rem);
            color: var(--text-color);
            line-height: 1.5;
            margin: 0 0 clamp(0.5rem, 2vw, 0.75rem) 0;
          }

          .mobile-posts {
            display: none;
          }

          .mobile-post-card {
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

          .mobile-post-image-container {
            width: 100%;
            max-width: clamp(5rem, 20vw, 6.25rem);
            height: clamp(3rem, 12vw, 3.75rem);
            border-radius: 6px;
            overflow: hidden;
            align-self: center;
          }

          .mobile-post-image {
            width: 100%;
            height: 100%;
            object-fit: cover;
            display: block;
          }

          .mobile-post-info {
            display: flex;
            flex-direction: column;
            gap: clamp(0.25rem, 1vw, 0.5rem);
          }

          .mobile-post-title {
            font-size: clamp(0.75rem, 3vw, 0.875rem);
            font-weight: 600;
            color: var(--text-color);
            margin: 0;
          }

          .mobile-post-details-grid {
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

          .mobile-status-badge {
            padding: clamp(0.25rem, 1vw, 0.5rem) clamp(0.5rem, 2vw, 0.75rem);
            color: white;
            font-size: clamp(0.625rem, 2.5vw, 0.75rem);
            font-weight: 500;
            border-radius: 6px;
            display: inline-block;
          }

          .mobile-featured-badge {
            padding: clamp(0.25rem, 1vw, 0.5rem) clamp(0.5rem, 2vw, 0.75rem);
            color: white;
            font-size: clamp(0.625rem, 2.5vw, 0.75rem);
            font-weight: 500;
            border-radius: 6px;
            display: inline-block;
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

          .retry-btn:hover {
            background-color: #c53030;
          }

          .close-button:hover {
            color: var(--text-color);
          }

          .action-button:hover, .mobile-edit-button:hover {
            background-color: #5a6fd8;
          }

          .action-button.delete:hover, .mobile-delete-button:hover {
            background-color: #c53030;
          }

          .cancel-button:hover {
            background-color: var(--hover-color);
          }

          .submit-button:hover {
            background-color: #5a6fd8;
          }

          .delete-button:hover {
            background-color: #c53030;
          }

          .input:focus, .textarea:focus, .select:focus, .file-input:focus {
            border-color: var(--primary-color);
            box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
          }

          @media (max-width: 768px) {
            .header {
              flex-direction: column;
              align-items: flex-start;
              gap: clamp(0.5rem, 2vw, 0.75rem);
            }

            .table-container {
              overflow-x: auto;
              -webkit-overflow-scrolling: touch;
            }

            .table {
              font-size: clamp(0.625rem, 2.5vw, 0.75rem);
            }

            .th, .td {
              padding: clamp(0.25rem, 1vw, 0.5rem);
            }

            .actions {
              flex-direction: column;
            }

            .form-row {
              flex-direction: column;
            }
          }

          @media (max-width: 600px) {
            .posts-container {
              padding: clamp(0.5rem, 3vw, 0.75rem);
            }

            .title {
              font-size: clamp(1rem, 4vw, 1.25rem);
            }

            .pagination-info {
              font-size: clamp(0.625rem, 2.5vw, 0.75rem);
            }

            .table {
              display: none;
            }

            .mobile-posts {
              display: flex;
              flex-direction: column;
              gap: clamp(0.5rem, 2vw, 0.75rem);
            }

            .modal, .delete-modal {
              max-width: 98vw;
              margin: clamp(0.25rem, 1vw, 0.5rem);
            }

            .form, .delete-content {
              padding: clamp(0.5rem, 2vw, 0.75rem);
            }

            .modal-actions {
              flex-direction: column;
              align-items: stretch;
            }

            .cancel-button, .submit-button, .delete-button {
              width: 100%;
              text-align: center;
              padding: clamp(0.5rem, 2vw, 0.75rem);
            }
          }
        `}
      </style>

      <div className="header">
        <h1 className="title">Admin Posts Management</h1>
        {pagination && (
          <div className="pagination-info">
            Total Posts: {pagination.totalPosts} | Page {pagination.currentPage} of {pagination.totalPages}
          </div>
        )}
      </div>

      <div className="table-container">
        {posts.length === 0 ? (
          <div className="empty-state">
            No posts found
          </div>
        ) : (
          <>
            <table className="table">
              <thead>
                <tr className="header-row">
                  <th className="th">Image</th>
                  <th className="th">Title</th>
                  <th className="th">Category</th>
                  <th className="th">Status</th>
                  <th className="th">Featured</th>
                  <th className="th">Views</th>
                  <th className="th">Likes</th>
                  <th className="th">Published</th>
                  <th className="th">Actions</th>
                </tr>
              </thead>
              <tbody>
                {posts.map((post) => (
                  <tr key={post._id} className="body-row">
                    <td className="td" data-label="Image">
                      {post.image && (
                        <img 
                          src={`${baseUrl}/Uploads/${post.image}`}
                          alt={post.title}
                          className="post-image"
                          onError={(e) => {
                            e.target.style.display = 'none';
                          }}
                        />
                      )}
                    </td>
                    <td className="td" data-label="Title">
                      <div className="title-cell">
                        <strong className="post-title">{post.title}</strong>
                        <div className="excerpt">{truncateContent(post.excerpt)}</div>
                        <div className="metadata">
                          By {post.author} • {post.readTime} min read
                        </div>
                      </div>
                    </td>
                    <td className="td" data-label="Category">
                      <span className="category-badge">
                        {post.categoryName}
                      </span>
                    </td>
                    <td className="td" data-label="Status">
                      <span 
                        className="status-badge"
                        style={{
                          backgroundColor: post.isPublished && post.isActive ? '#38a169' : '#e53e3e'
                        }}
                      >
                        {post.isPublished && post.isActive ? 'Published' : 'Draft'}
                      </span>
                    </td>
                    <td className="td" data-label="Featured">
                      <span 
                        className="featured-badge"
                        style={{
                          backgroundColor: post.featured ? '#d69e2e' : '#6b7280'
                        }}
                      >
                        {post.featured ? 'Featured' : 'Regular'}
                      </span>
                    </td>
                    <td className="td" data-label="Views">{post.views}</td>
                    <td className="td" data-label="Likes">{post.likes}</td>
                    <td className="td" data-label="Published">{formatDate(post.publishedAt)}</td>
                    <td className="td" data-label="Actions">
                      <div className="actions">
                        <button 
                          className="action-button"
                          onClick={() => handleEdit(post)}
                          disabled={actionLoading}
                        >
                          Edit
                        </button>
                        <button 
                          className="action-button delete"
                          onClick={() => handleDelete(post)}
                          disabled={actionLoading}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="mobile-posts">
              {posts.map((post) => (
                <div key={post._id} className="mobile-post-card">
                  {post.image && (
                    <div className="mobile-post-image-container">
                      <img 
                        src={`${baseUrl}/Uploads/${post.image}`}
                        alt={post.title}
                        className="mobile-post-image"
                        onError={(e) => {
                          e.target.parentElement.style.display = 'none';
                        }}
                      />
                    </div>
                  )}
                  <div className="mobile-post-info">
                    <div className="mobile-post-title">{post.title}</div>
                    <div className="excerpt">{truncateContent(post.excerpt)}</div>
                    <div className="metadata">By {post.author} • {post.readTime} min read</div>
                  </div>
                  <div className="mobile-post-details-grid">
                    <div>
                      <div className="mobile-detail-label">Category</div>
                      <div className="mobile-detail-value">{post.categoryName}</div>
                    </div>
                    <div>
                      <div className="mobile-detail-label">Status</div>
                      <div className="mobile-detail-value">
                        <span 
                          className="mobile-status-badge"
                          style={{
                            backgroundColor: post.isPublished && post.isActive ? '#38a169' : '#e53e3e'
                          }}
                        >
                          {post.isPublished && post.isActive ? 'Published' : 'Draft'}
                        </span>
                      </div>
                    </div>
                    <div>
                      <div className="mobile-detail-label">Featured</div>
                      <div className="mobile-detail-value">
                        <span 
                          className="mobile-featured-badge"
                          style={{
                            backgroundColor: post.featured ? '#d69e2e' : '#6b7280'
                          }}
                        >
                          {post.featured ? 'Featured' : 'Regular'}
                        </span>
                      </div>
                    </div>
                    <div>
                      <div className="mobile-detail-label">Views</div>
                      <div className="mobile-detail-value">{post.views}</div>
                    </div>
                    <div>
                      <div className="mobile-detail-label">Likes</div>
                      <div className="mobile-detail-value">{post.likes}</div>
                    </div>
                    <div>
                      <div className="mobile-detail-label">Published</div>
                      <div className="mobile-detail-value">{formatDate(post.publishedAt)}</div>
                    </div>
                  </div>
                  <div className="mobile-actions-container">
                    <button 
                      className="mobile-action-btn mobile-edit-button"
                      onClick={() => handleEdit(post)}
                      disabled={actionLoading}
                    >
                      Edit
                    </button>
                    <button 
                      className="mobile-action-btn mobile-delete-button"
                      onClick={() => handleDelete(post)}
                      disabled={actionLoading}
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

      {showEditModal && (
        <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && setShowEditModal(false)}>
          <div className="modal">
            <div className="modal-header">
              <h2 className="modal-title">Edit Post</h2>
              <button 
                className="close-button"
                onClick={() => setShowEditModal(false)}
              >
                ✕
              </button>
            </div>
            <form onSubmit={submitEdit} className="form">
              <div className="form-group">
                <label className="label">Title</label>
                <input
                  type="text"
                  value={editingPost?.title || ''}
                  onChange={(e) => setEditingPost({...editingPost, title: e.target.value})}
                  className="input"
                  required
                />
              </div>
              <div className="form-group">
                <label className="label">Content</label>
                <textarea
                  value={editingPost?.content || ''}
                  onChange={(e) => setEditingPost({...editingPost, content: e.target.value})}
                  className="textarea"
                  required
                />
              </div>
              <div className="form-group">
                <label className="label">Category</label>
                <select
                  value={editingPost?.category || ''}
                  onChange={(e) => setEditingPost({...editingPost, category: e.target.value})}
                  className="select"
                  required
                >
                  <option value="">Select a category</option>
                  {categories.map((category) => (
                    <option key={category._id} value={category.name}>
                      {category.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-row">
                <div className="checkbox-group">
                  <label className="checkbox-label">
                    <input
                      type="checkbox"
                      checked={editingPost?.featured || false}
                      onChange={(e) => setEditingPost({...editingPost, featured: e.target.checked})}
                      className="checkbox"
                    />
                    Featured
                  </label>
                </div>
                <div className="checkbox-group">
                  <label className="checkbox-label">
                    <input
                      type="checkbox"
                      checked={editingPost?.isPublished || false}
                      onChange={(e) => setEditingPost({...editingPost, isPublished: e.target.checked})}
                      className="checkbox"
                    />
                    Published
                  </label>
                </div>
              </div>
              <div className="form-group">
                <label className="label">New Image (Optional)</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setEditingPost({...editingPost, image: e.target.files[0]})}
                  className="file-input"
                />
              </div>
              <div className="modal-actions">
                <button 
                  type="button"
                  className="cancel-button"
                  onClick={() => setShowEditModal(false)}
                  disabled={actionLoading}
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="submit-button"
                  disabled={actionLoading}
                >
                  {actionLoading ? 'Updating...' : 'Update Post'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showDeleteModal && (
        <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && setShowDeleteModal(false)}>
          <div className="modal delete-modal">
            <div className="modal-header delete-modal-header">
              <h2 className="modal-title delete-modal-title">Confirm Delete</h2>
              <button 
                className="close-button"
                onClick={() => setShowDeleteModal(false)}
                disabled={actionLoading}
              >
                ✕
              </button>
            </div>
            <div className="delete-content">
              <p className="delete-text">
                Are you sure you want to delete "<strong>{deletingPost?.title}</strong>"? 
                This action cannot be undone.
              </p>
              <div className="modal-actions">
                <button 
                  type="button"
                  className="cancel-button"
                  onClick={() => setShowDeleteModal(false)}
                  disabled={actionLoading}
                >
                  Cancel
                </button>
                <button 
                  type="button"
                  className="delete-button"
                  onClick={confirmDelete}
                  disabled={actionLoading}
                >
                  {actionLoading ? 'Deleting...' : 'Delete Post'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminPostsTable;