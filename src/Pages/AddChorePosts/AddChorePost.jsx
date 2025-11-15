import { useState, useEffect } from 'react';
import baseUrl from '../../../server.js';

const BlogPostForm = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [submitLoading, setSubmitLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    category: '',
    tags: '',
    author: '',
    featured: false,
    image: null,
    excerpt: ''
  });

  // Fetch categories on component mount
  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${baseUrl}/api/category/admin/list`);
      if (!response.ok) {
        throw new Error('Failed to fetch categories');
      }
      const data = await response.json();
      if (data.success && data.data) {
        setCategories(data.data);
      }
    } catch (error) {
      setMessage({ type: 'error', text: 'Failed to load categories: ' + error.message });
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked, files } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : 
               type === 'file' ? files[0] : 
               value
    }));
  };

  const handleSubmit = async () => {
    setSubmitLoading(true);
    setMessage({ type: '', text: '' });

    // Basic validation
    if (!formData.title || !formData.content || !formData.category || !formData.author) {
      setMessage({ type: 'error', text: 'Please fill in all required fields' });
      setSubmitLoading(false);
      return;
    }

    try {
      const submitData = new FormData();
      
      // Append all form fields
      submitData.append('title', formData.title);
      submitData.append('content', formData.content);
      submitData.append('category', formData.category);
      submitData.append('tags', formData.tags);
      submitData.append('author', formData.author);
      submitData.append('featured', formData.featured);
      submitData.append('excerpt', formData.excerpt);
      
      // Append image if selected
      if (formData.image) {
        submitData.append('image', formData.image);
      }

      const response = await fetch(`${baseUrl}/api/posts/add`, {
        method: 'POST',
        body: submitData
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result = await response.json();
      
      if (result.success) {
        setMessage({ type: 'success', text: 'Post created successfully!' });
        // Reset form
        setFormData({
          title: '',
          content: '',
          category: '',
          tags: '',
          author: '',
          featured: false,
          image: null,
          excerpt: ''
        });
        // Reset file input
        const fileInput = document.querySelector('input[type="file"]');
        if (fileInput) fileInput.value = '';
      } else {
        throw new Error(result.message || 'Failed to create post');
      }
    } catch (error) {
      setMessage({ type: 'error', text: 'Error creating post: ' + error.message });
    } finally {
      setSubmitLoading(false);
    }
  };

  const styles = {
    container: {
      maxWidth: '800px',
      margin: '0 auto',
      padding: '20px',
      fontFamily: 'Arial, sans-serif',
      backgroundColor: '#f9f9f9',
      minHeight: '100vh'
    },
    card: {
      backgroundColor: 'white',
      borderRadius: '10px',
      padding: '30px',
      boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
      border: '1px solid #e0e0e0'
    },
    title: {
      fontSize: '28px',
      fontWeight: 'bold',
      marginBottom: '30px',
      textAlign: 'center',
      color: '#333',
      borderBottom: '3px solid #007bff',
      paddingBottom: '10px'
    },
    formContainer: {
      display: 'flex',
      flexDirection: 'column',
      gap: '20px'
    },
    inputGroup: {
      display: 'flex',
      flexDirection: 'column'
    },
    label: {
      marginBottom: '8px',
      fontWeight: '600',
      color: '#555',
      fontSize: '14px'
    },
    input: {
      padding: '12px',
      border: '2px solid #ddd',
      borderRadius: '6px',
      fontSize: '16px',
      transition: 'border-color 0.3s ease',
      outline: 'none',
      ':focus': {
        borderColor: '#007bff'
      }
    },
    textarea: {
      padding: '12px',
      border: '2px solid #ddd',
      borderRadius: '6px',
      fontSize: '16px',
      minHeight: '120px',
      resize: 'vertical',
      fontFamily: 'Arial, sans-serif',
      outline: 'none'
    },
    select: {
      padding: '12px',
      border: '2px solid #ddd',
      borderRadius: '6px',
      fontSize: '16px',
      backgroundColor: 'white',
      outline: 'none'
    },
    checkboxGroup: {
      display: 'flex',
      alignItems: 'center',
      gap: '10px',
      marginTop: '5px'
    },
    checkbox: {
      width: '18px',
      height: '18px',
      cursor: 'pointer'
    },
    checkboxLabel: {
      margin: '0',
      cursor: 'pointer',
      fontSize: '16px'
    },
    button: {
      padding: '15px 30px',
      backgroundColor: '#007bff',
      color: 'white',
      border: 'none',
      borderRadius: '6px',
      fontSize: '16px',
      fontWeight: '600',
      cursor: 'pointer',
      transition: 'all 0.3s ease',
      marginTop: '10px'
    },
    buttonDisabled: {
      backgroundColor: '#ccc',
      cursor: 'not-allowed'
    },
    message: {
      padding: '12px',
      borderRadius: '6px',
      marginBottom: '20px',
      fontSize: '14px',
      fontWeight: '500'
    },
    successMessage: {
      backgroundColor: '#d4edda',
      color: '#155724',
      border: '1px solid #c3e6cb'
    },
    errorMessage: {
      backgroundColor: '#f8d7da',
      color: '#721c24',
      border: '1px solid #f5c6cb'
    },
    loadingText: {
      textAlign: 'center',
      color: '#666',
      fontSize: '16px',
      margin: '20px 0'
    },
    fileInput: {
      padding: '8px',
      border: '2px dashed #ddd',
      borderRadius: '6px',
      backgroundColor: '#fafafa'
    },
    required: {
      color: '#e74c3c'
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <h1 style={styles.title}>Create New Blog Post</h1>
        
        {message.text && (
          <div style={{
            ...styles.message,
            ...(message.type === 'success' ? styles.successMessage : styles.errorMessage)
          }}>
            {message.text}
          </div>
        )}

        {loading ? (
          <div style={styles.loadingText}>Loading categories...</div>
        ) : (
          <div style={styles.formContainer}>
            <div style={styles.inputGroup}>
              <label style={styles.label}>
                Title <span style={styles.required}>*</span>
              </label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleInputChange}
                style={styles.input}
                placeholder="Enter post title"
              />
            </div>

            <div style={styles.inputGroup}>
              <label style={styles.label}>
                Content <span style={styles.required}>*</span>
              </label>
              <textarea
                name="content"
                value={formData.content}
                onChange={handleInputChange}
                style={styles.textarea}
                placeholder="Write your post content here..."
              />
            </div>

            <div style={styles.inputGroup}>
              <label style={styles.label}>
                Category <span style={styles.required}>*</span>
              </label>
              <select
                name="category"
                value={formData.category}
                onChange={handleInputChange}
                style={styles.select}
              >
                <option value="">Select a category</option>
                {categories.map(category => (
                  <option key={category._id} value={category.name}>
                    {category.name}
                  </option>
                ))}
              </select>
            </div>

            <div style={styles.inputGroup}>
              <label style={styles.label}>Tags</label>
              <input
                type="text"
                name="tags"
                value={formData.tags}
                onChange={handleInputChange}
                style={styles.input}
                placeholder="Enter tags separated by commas (e.g., cleaning,home,tips)"
              />
            </div>

            <div style={styles.inputGroup}>
              <label style={styles.label}>
                Author <span style={styles.required}>*</span>
              </label>
              <input
                type="text"
                name="author"
                value={formData.author}
                onChange={handleInputChange}
                style={styles.input}
                placeholder="Enter author name"
              />
            </div>

            <div style={styles.inputGroup}>
              <label style={styles.label}>Excerpt</label>
              <textarea
                name="excerpt"
                value={formData.excerpt}
                onChange={handleInputChange}
                style={{...styles.textarea, minHeight: '80px'}}
                placeholder="Brief description of the post..."
              />
            </div>

            <div style={styles.inputGroup}>
              <label style={styles.label}>Featured Image</label>
              <input
                type="file"
                name="image"
                onChange={handleInputChange}
                accept="image/*"
                style={styles.fileInput}
              />
            </div>

            <div style={styles.inputGroup}>
              <div style={styles.checkboxGroup}>
                <input
                  type="checkbox"
                  name="featured"
                  checked={formData.featured}
                  onChange={handleInputChange}
                  style={styles.checkbox}
                  id="featured"
                />
                <label htmlFor="featured" style={styles.checkboxLabel}>
                  Featured Post
                </label>
              </div>
            </div>

            <button
              type="button"
              onClick={handleSubmit}
              disabled={submitLoading}
              style={{
                ...styles.button,
                ...(submitLoading ? styles.buttonDisabled : {})
              }}
            >
              {submitLoading ? 'Creating Post...' : 'Create Post'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default BlogPostForm;