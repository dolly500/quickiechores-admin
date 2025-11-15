import { useState, useEffect } from 'react';
import toast, { Toaster } from 'react-hot-toast';
import baseUrl from '../../../server.js';

const ProviderManagement = () => {
  const [providers, setProviders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [approveLoading, setApproveLoading] = useState({});
  const [rejectLoading, setRejectLoading] = useState({});
  const [selectedProvider, setSelectedProvider] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    fetchProviders();
  }, []);

  const fetchProviders = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${baseUrl}/api/auth/providers`);
      const data = await response.json();
      console.log("Fetched providers:", data.providers);

      if (data.success) {
        setProviders(data.providers);
      } else {
        setError('Failed to fetch providers');
        toast.error('Failed to fetch providers');
      }
    } catch (err) {
      setError('Error connecting to server');
      toast.error('Error connecting to server');
    } finally {
      setLoading(false);
    }
  };


  const handleApproveReject = async (providerId, isApproved) => {
    const provider = providers.find(p => p.id === providerId);
    const currentStatus = getProviderStatus(provider);

    if ((isApproved && currentStatus === 'approved') || (!isApproved && currentStatus === 'rejected')) {
      return;
    }

    if (isApproved) {
      setApproveLoading(prev => ({ ...prev, [providerId]: true }));
      setRejectLoading(prev => ({ ...prev, [providerId]: false })); // Enable reject
    } else {
      setRejectLoading(prev => ({ ...prev, [providerId]: true }));
      setApproveLoading(prev => ({ ...prev, [providerId]: false })); // Enable approve
    }

    try {
      const response = await fetch(`${baseUrl}/api/auth/approve-service`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          providerId,
          isApproved
        })
      });

      console.log("Payload being sent:", {
  providerId,
  isApproved
});


      const data = await response.json();

      if (data.success) {
        setProviders(prev =>
          prev.map(p =>
            p.id === providerId
              ? { ...p, isApproved, status: isApproved ? 'approved' : 'rejected' }
              : p
          )
        );
        toast.success(isApproved ? 'Provider approved!' : 'Provider rejected!');
      } else {
        toast.error('Failed to update status');
      }
    } catch (err) {
      toast.error('Server error. Try again.');
    } finally {
      if (isApproved) {
        setApproveLoading(prev => ({ ...prev, [providerId]: false }));
      } else {
        setRejectLoading(prev => ({ ...prev, [providerId]: false }));
      }
    }
  };

  const getProviderStatus = (provider) => {
    if (provider.status === 'rejected') return 'rejected';
    if (provider.isApproved) return 'approved';
    return 'Pending';
  };

  const getStatusDisplay = (status) => {
    switch (status) {
      case 'approved': return 'Approved';
      case 'rejected': return 'Rejected';
      default: return 'Pending';
    }
  };

  const truncateText = (text, maxLength = 50) => {
    if (!text) return 'N/A';
    return text.length > maxLength ? text.substring(0, maxLength) + '...' : text;
  };

  const openModal = (provider) => {
    setSelectedProvider(provider);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setSelectedProvider(null);
  };

  const ImagePreview = ({ src, alt, label }) => {
    if (!src) return <p><em>No {label} uploaded</em></p>;
  const imageUrl = `${baseUrl}/images/${src}`;
    return (
      <div className="image-preview">
        <p><strong>{label}:</strong></p>
        <img src={src} alt={alt} style={{ maxWidth: '100%', maxHeight: '300px', borderRadius: '8px', marginTop: '8px' }} />
      </div>
    );
  };

  if (loading) {
    return (
      <div className="providers-container">
        <Toaster position="top-right" />
        <div className="loading-container">
          <div className="spinner"></div>
          <p>Loading providers...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="providers-container">
        <Toaster position="top-right" />
        <div className="error-container">
          <h2>Error</h2>
          <p>{error}</p>
          <button className="retry-btn" onClick={fetchProviders}>
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="providers-container">
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 3000,
          style: {
            background: '#333',
            color: '#fff',
            fontSize: '14px',
          },
        }}
      />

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

          .providers-container {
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
            text-align: center;
            margin-bottom: clamp(0.75rem, 3vw, 1rem);
          }

          .header h1 {
            font-size: clamp(1.25rem, 5vw, 1.5rem);
            font-weight: 500;
            color: var(--text-color);
            margin: 0 0 clamp(0.25rem, 1vw, 0.5rem) 0;
          }

          .header p {
            font-size: clamp(0.75rem, 3vw, 0.875rem);
            color: var(--text-muted);
            margin: 0;
          }

          .table-container {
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
            min-width: 1000px;
          }

          .table th {
            background: var(--card-bg);
            color: var(--text-color);
            font-weight: 400;
            padding: clamp(0.5rem, 2vw, 0.75rem) clamp(0.25rem, 1vw, 0.5rem);
            text-align: left;
            border-bottom: 2px solid var(--border-color);
            font-size: clamp(0.625rem, 2.5vw, 0.75rem);
            text-transform: uppercase;
            letter-spacing: 0.5px;
            white-space: nowrap;
          }

          .table td {
            padding: clamp(0.5rem, 2vw, 0.75rem) clamp(0.25rem, 1vw, 0.5rem);
            border-bottom: 1px solid var(--border-color);
            color: var(--text-color);
            vertical-align: middle;
            font-size: clamp(0.625rem, 2.5vw, 0.75rem);
          }

          .table tbody tr:hover {
            background-color: var(--hover-color);
            transition: background-color 0.2s ease;
          }

          .status-badge {
            display: inline-block;
            padding: clamp(0.25rem, 1vw, 0.5rem) clamp(0.5rem, 2vw, 0.75rem);
            border-radius: 20px;
            font-size: clamp(0.625rem, 2.5vw, 0.75rem);
            font-weight: 400;
            text-transform: uppercase;
            letter-spacing: 0.5px;
            text-align: center;
          }

          .status-approved {
            background: #d4edda;
            color: #155724;
            border: 1px solid #c3e6cb;
          }

          .status-pending {
            background: #fff3cd;
            color: #856404;
            border: 1px solid #ffeaa7;
          }

          .status-rejected {
            background: #f8d7da;
            color: #721c24;
            border: 1px solid #f5c6cb;
          }

          .action-buttons {
            display: flex;
            gap: clamp(0.25rem, 1vw, 0.5rem);
            flex-wrap: wrap;
            align-items: center;
          }

          .btn {
            padding: clamp(0.5rem, 2vw, 0.625rem) clamp(0.75rem, 3vw, 1rem);
            border: none;
            border-radius: 6px;
            font-size: clamp(0.625rem, 2.5vw, 0.75rem);
            font-weight: 400;
            text-transform: uppercase;
            cursor: pointer;
            transition: all 0.2s ease;
            min-width: clamp(4rem, 10vw, 5rem);
          }

          .btn:disabled {
            opacity: 0.5;
            cursor: not-allowed;
            transform: none;
          }

          .btn-approve {
            background: var(--success-color);
            color: white;
          }

          .btn-approve:hover:not(:disabled) {
            background: #2f855a;
            transform: translateY(-1px);
          }

          .btn-reject {
            background: var(--danger-color);
            color: white;
          }

          .btn-reject:hover:not(:disabled) {
            background: #c53030;
            transform: translateY(-1px);
          }

          .eye-btn {
            background: var(--info-color);
            color: white;
            padding: clamp(0.4rem, 1.5vw, 0.5rem);
            min-width: auto;
            width: 36px;
            height: 36px;
            display: flex;
            align-items: center;
            justify-content: center;
            border-radius: 50%;
            font-size: 1rem;
          }

          .eye-btn:hover:not(:disabled) {
            background: #2c5282;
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
            font-weight: 400;
            cursor: pointer;
            transition: background-color 0.2s ease;
          }

          .retry-btn:hover {
            background-color: #c53030;
          }

          .email {
            color: var(--primary-color);
            text-decoration: none;
            transition: color 0.2s ease;
          }

          .email:hover {
            color: #5a6fd8;
          }

          .business-name, .provider-name {
            font-weight: 400;
            color: var(--text-color);
          }

          .business-address, .business-description {
            color: var(--text-muted);
            font-size: clamp(0.625rem, 2.5vw, 0.75rem);
            line-height: 1.4;
            max-width: 200px;
          }

          .tooltip {
            position: relative;
            cursor: help;
          }

          .tooltip:hover::after {
            content: attr(data-tooltip);
            position: absolute;
            background: var(--text-color);
            color: white;
            padding: clamp(0.25rem, 1vw, 0.5rem) clamp(0.5rem, 2vw, 0.75rem);
            border-radius: 4px;
            font-size: clamp(0.625rem, 2.5vw, 0.75rem);
            white-space: normal;
            max-width: 300px;
            z-index: 1000;
            bottom: 100%;
            left: 50%;
            transform: translateX(-50%);
            margin-bottom: 5px;
            word-wrap: break-word;
          }

          .tooltip:hover::before {
            content: '';
            position: absolute;
            border: 5px solid transparent;
            border-top-color: var(--text-color);
            z-index: 1000;
            bottom: 100%;
            left: 50%;
            transform: translateX(-50%);
          }

          /* Modal Styles */
          .modal-overlay {
            position: fixed;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            background-color: rgba(0, 0, 0, 0.6);
            display: flex;
            align-items: center;
            justify-content: center;
            z-index: 1000;
            padding: 1rem;
          }

          .modal-content {
            background: white;
            border-radius: 12px;
            max-width: 700px;
            width: 100%;
            max-height: 90vh;
            overflow-y: auto;
            box-shadow: 0 10px 25px rgba(0, 0, 0, 0.2);
            position: relative;
          }

          .modal-header {
            padding: 1.5rem 1.5rem 1rem;
            border-bottom: 1px solid var(--border-color);
            display: flex;
            justify-content: space-between;
            align-items: center;
          }

          .modal-title {
            font-size: 1.25rem;
            font-weight: 600;
            color: var(--text-color);
          }

          .modal-close {
            background: none;
            border: none;
            font-size: 1.5rem;
            cursor: pointer;
            color: var(--text-muted);
            padding: 0.25rem;
          }

          .modal-close:hover {
            color: var(--text-color);
          }

          .modal-body {
            padding: 1.5rem;
            display: grid;
            gap: 1.5rem;
            grid-template-columns: 1fr 1fr;
          }

          .modal-field {
            display: flex;
            flex-direction: column;
          }

          .modal-field label {
            font-weight: 500;
            color: var(--text-color);
            margin-bottom: 0.5rem;
            font-size: 0.9rem;
          }

          .modal-field p {
            margin: 0;
            color: var(--text-muted);
            font-size: 0.9rem;
          }

          .modal-field strong {
            color: var(--text-color);
          }

          .image-preview img {
            object-fit: cover;
            border: 1px solid var(--border-color);
          }

          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }

          /* Mobile View - Hidden on Desktop */
          .mobile-providers {
            display: none;
            flex-direction: column;
            gap: 1rem;
            padding: 1rem;
          }

          .mobile-provider-card {
            background: white;
            border: 1px solid var(--border-color);
            border-radius: 12px;
            padding: 1rem;
            box-shadow: 0 2px 8px rgba(0,0,0,0.05);
          }

          .mobile-provider-info {
            margin-bottom: 0.75rem;
          }

          .mobile-provider-name {
            font-weight: 600;
            font-size: 1.1rem;
            color: var(--text-color);
          }

          .mobile-provider-details-grid {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 0.75rem;
            margin-bottom: 1rem;
            font-size: 0.9rem;
          }

          .mobile-detail-label {
            color: var(--text-muted);
            font-size: 0.8rem;
            text-transform: uppercase;
            letter-spacing: 0.5px;
          }

          .mobile-detail-value {
            color: var(--text-color);
            font-weight: 500;
          }

          .mobile-actions-container {
            display: flex;
            gap: 0.5rem;
            flex-wrap: wrap;
          }

          .mobile-btn {
            flex: 1;
            min-width: 100px;
            padding: 0.75rem 0.5rem;
            font-size: 0.875rem;
            font-weight: 500;
            border-radius: 8px;
            border: none;
            cursor: pointer;
            transition: all 0.2s ease;
          }

          .mobile-btn-approve {
            background: var(--success-color);
            color: white;
          }

          .mobile-btn-approve:hover:not(:disabled) {
            background: #2f855a;
          }

          .mobile-btn-reject {
            background: var(--danger-color);
            color: white;
          }

          .mobile-btn-reject:hover:not(:disabled) {
            background: #c53030;
          }

          .mobile-btn:disabled {
            opacity: 0.6;
            cursor: not-allowed;
          }

          /* Responsive */
          @media (max-width: 600px) {
            .table, .table-container > *:not(.mobile-providers) {
              display: none !important;
            }
            .mobile-providers {
              display: flex;
            }
            .modal-body {
              grid-template-columns: 1fr;
            }
          }

          @media (min-width: 601px) {
            .mobile-providers {
              display: none !important;
            }
          }
        `}
      </style>

      <div className="header">
        <h1>Chores Helper Management</h1>
        <p>Total Chores Helper: {providers.length}</p>
      </div>

      <div className="table-container">
        {/* Desktop Table */}
        <table className="table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Chores Helper Name</th>
              <th>Chores Helper Address</th>
              <th>Description</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {providers.map((provider) => {
              const status = getProviderStatus(provider);
              const isApproveLoading = approveLoading[provider.id];
              const isRejectLoading = rejectLoading[provider.id];
              return (
                <tr key={provider._id}>
                  <td className="provider-name">{provider.name}</td>
                  <td>
                    <a href={`mailto:${provider.email}`} className="email">
                      {provider.email}
                    </a>
                  </td>
                  <td className="business-name">{provider.businessName || 'N/A'}</td>
                  <td className="business-address">
                    {provider.businessAddress ? (
                      <span className="tooltip" data-tooltip={provider.businessAddress}>
                        {truncateText(provider.businessAddress, 30)}
                      </span>
                    ) : 'N/A'}
                  </td>
                  <td className="business-description">
                    {provider.businessDescription ? (
                      <span className="tooltip" data-tooltip={provider.businessDescription}>
                        {truncateText(provider.businessDescription, 40)}
                      </span>
                    ) : 'N/A'}
                  </td>
                  <td>
                    <span className={`status-badge status-${status}`}>
                      {getStatusDisplay(status)}
                    </span>
                  </td>
                  <td>
                    <div className="action-buttons">
                      <button
                        className="btn btn-approve"
                        onClick={() => handleApproveReject(provider.id, true)}
                        disabled={isApproveLoading || status === 'approved' || isRejectLoading}
                      >
                        {isApproveLoading ? 'Loading...' : 'Approve'}
                      </button>
                      <button
                        className="btn btn-reject"
                        onClick={() => handleApproveReject(provider.id, false)}
                        disabled={isRejectLoading || status === 'rejected' || isApproveLoading}
                      >
                        {isRejectLoading ? 'Loading...' : 'Reject'}
                      </button>
                      <button
                        className="btn eye-btn"
                        onClick={() => openModal(provider)}
                        title="View Details"
                      >
                        view
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>

        {/* Mobile View */}
        <div className="mobile-providers">
          {providers.map((provider) => {
            const status = getProviderStatus(provider);
            const isApproveLoading = approveLoading[provider.id];
            const isRejectLoading = rejectLoading[provider.id];
            return (
              <div key={provider.id} className="mobile-provider-card">
                <div className="mobile-provider-info">
                  <div className="mobile-provider-name">{provider.name}</div>
                  <a href={`mailto:${provider.email}`} className="email">{provider.email}</a>
                </div>
                <div className="mobile-provider-details-grid">
                  <div>
                    <div className="mobile-detail-label">Business</div>
                    <div className="mobile-detail-value">{provider.businessName || 'N/A'}</div>
                  </div>
                  <div>
                    <div className="mobile-detail-label">Status</div>
                    <div className="mobile-detail-value">
                      <span className={`status-badge status-${status}`}>{getStatusDisplay(status)}</span>
                    </div>
                  </div>
                </div>
                <div className="mobile-actions-container">
                  <button
                    className="mobile-btn mobile-btn-approve"
                    onClick={() => handleApproveReject(provider.id, true)}
                    disabled={isApproveLoading || status === 'approved' || isRejectLoading}
                  >
                    {isApproveLoading ? 'Loading...' : 'Approve'}
                  </button>
                  <button
                    className="mobile-btn mobile-btn-reject"
                    onClick={() => handleApproveReject(provider.id, false)}
                    disabled={isRejectLoading || status === 'rejected' || isApproveLoading}
                  >
                    {isRejectLoading ? 'Loading...' : 'Reject'}
                  </button>
                  <button
                    className="mobile-btn"
                    style={{ background: '#3182ce', color: 'white' }}
                    onClick={() => openModal(provider)}
                  >
                    View Details
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Modal */}
      {isModalOpen && selectedProvider && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2 className="modal-title">Chores Helper Details: {selectedProvider.name}</h2>
              <button className="modal-close" onClick={closeModal} aria-label="Close">×</button>
            </div>
            <div className="modal-body">
              <div className="modal-field">
                <ImagePreview src={selectedProvider.profileImage} alt="Profile" label="Profile Image" />
              </div>
              <div className="modal-field">
                <ImagePreview src={selectedProvider.proofOfWork} alt="DBS" label="DBS" />
              </div>
              
              <div className="modal-field">
                <ImagePreview src={selectedProvider.rightToWork} alt="Right to Work" label="Right to Work" />
              </div>
                <div className="modal-field">
                <label>Date of Birth</label>
                <p><strong>{selectedProvider.dateOfBirth ? new Date(selectedProvider.dateOfBirth).toLocaleDateString('en-GB', { day: '2-digit', month: 'long', year: 'numeric' }) : 'Not provided'}</strong></p>
              </div>
              <div className="modal-field">
                <label>Gender</label>
                <p><strong>{selectedProvider.gender ? selectedProvider.gender.charAt(0).toUpperCase() + selectedProvider.gender.slice(1) : 'Not provided'}</strong></p>
              </div>
              <div className="modal-field">
                <label>Country of Origin</label>
                <p><strong>{selectedProvider.countryOfOrigin || 'Not provided'}</strong></p>
              </div>
              <div className="modal-field">
                <label>Citizenship</label>
                <p><strong>{selectedProvider.isCitizen ? 'Yes' : 'No'}</strong></p>
              </div>
            
              <div className="modal-field" style={{ gridColumn: '1 / -1' }}>
                <label>Professional Experience</label>
                <p>{selectedProvider.homeworkExperience || 'Not provided'}</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProviderManagement;