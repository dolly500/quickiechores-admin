import { useState, useEffect } from 'react';
import baseUrl from '../../../server.js';

const ProvidersDisplay = () => {
  const [providers, setProviders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchProviders();
  }, []);

  const fetchProviders = async () => {
    try {
      const response = await fetch(`${baseUrl}/api/auth/providers`);
      const data = await response.json();
      
      if (data.success) {
        setProviders(data.providers);
      } else {
        setError('Failed to fetch providers');
      }
    } catch (err) {
      setError('Error connecting to server');
    } finally {
      setLoading(false);
    }
  };

  const truncateText = (text, maxLength = 50) => {
    if (!text) return 'N/A';
    return text.length > maxLength ? text.substring(0, maxLength) + '...' : text;
  };

  if (loading) {
    return (
      <div className="providers-container">
        <div className="loading-container">
          <div className="spinner"></div>
          <p>Loading Chores Helper...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="providers-container">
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
            min-width: 800px;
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

          .email {
            color: var(--primary-color);
            text-decoration: none;
            transition: color 0.2s ease;
          }

          .business-name {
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

          .mobile-providers {
            display: none;
          }

          .mobile-provider-card {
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

          .mobile-provider-info {
            display: flex;
            flex-direction: column;
            gap: clamp(0.25rem, 1vw, 0.5rem);
          }

          .mobile-provider-name {
            font-size: clamp(0.75rem, 3vw, 0.875rem);
            font-weight: 400;
            color: var(--text-color);
            margin: 0;
          }

          .mobile-provider-details-grid {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: clamp(0.5rem, 2vw, 0.75rem);
            margin-bottom: clamp(0.5rem, 2vw, 0.75rem);
          }

          .mobile-detail-label {
            font-size: clamp(0.625rem, 2.5vw, 0.75rem);
            color: var(--text-muted);
            font-weight: 400;
          }

          .mobile-detail-value {
            font-size: clamp(0.625rem, 2.5vw, 0.75rem);
            color: var(--text-color);
            font-weight: 400;
          }

          .mobile-email {
            color: var(--primary-color);
            text-decoration: none;
            font-size: clamp(0.625rem, 2.5vw, 0.75rem);
          }

          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }

          .retry-btn:hover {
            background-color: #c53030;
          }

          .email:hover {
            color: #5a6fd8;
          }

          @media (max-width: 1200px) {
            .providers-container {
              padding: clamp(0.5rem, 3vw, 0.75rem);
            }

            .table-container {
              overflow-x: auto;
              -webkit-overflow-scrolling: touch;
            }
          }

          @media (max-width: 768px) {
            .header h1 {
              font-size: clamp(1rem, 4vw, 1.25rem);
            }

            .header p {
              font-size: clamp(0.625rem, 2.5vw, 0.75rem);
            }

            .table th, .table td {
              padding: clamp(0.25rem, 1vw, 0.5rem);
              font-size: clamp(0.625rem, 2.5vw, 0.75rem);
            }

            .business-address, .business-description {
              max-width: 150px;
            }
          }

          @media (max-width: 600px) {
            .providers-container {
              padding: clamp(0.5rem, 3vw, 0.75rem);
            }

            .table {
              display: none;
            }

            .mobile-providers {
              display: flex;
              flex-direction: column;
              gap: clamp(0.5rem, 2vw, 0.75rem);
            }

            .business-address, .business-description {
              max-width: none;
            }
          }
        `}
      </style>

      <div className="header">
        <h1>All Chores Helper</h1>
        <p>Total Chores Helper: {providers.length}</p>
      </div>

      <div className="table-container">
        <table className="table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Chore Helper Name</th>
              <th>Address</th>
              <th>Description</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {providers.map((provider) => (
              <tr key={provider._id}>
                <td className="name" data-label="Name">{provider.name}</td>
                <td data-label="Email">
                  <a href={`mailto:${provider.email}`} className="email">
                    {provider.email}
                  </a>
                </td>
                <td className="business-name" data-label="Chore Helper Name">{provider.businessName || 'N/A'}</td>
                <td className="business-address" data-label="Address">
                  {provider.businessAddress ? (
                    <span 
                      className="tooltip" 
                      data-tooltip={provider.businessAddress}
                    >
                      {truncateText(provider.businessAddress, 30)}
                    </span>
                  ) : (
                    'N/A'
                  )}
                </td>
                <td className="business-description" data-label="Description">
                  {provider.businessDescription ? (
                    <span 
                      className="tooltip" 
                      data-tooltip={provider.businessDescription}
                    >
                      {truncateText(provider.businessDescription, 40)}
                    </span>
                  ) : (
                    'N/A'
                  )}
                </td>
                <td data-label="Status">
                  <span className={`status-badge ${provider.isApproved ? 'status-approved' : provider.isRejected ? 'status-rejected' : 'status-pending'}`}>
                    {provider.isApproved ? 'Approved' : provider.isRejected ? 'Rejected' : 'Pending'}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="mobile-providers">
          {providers.map((provider) => (
            <div key={provider._id} className="mobile-provider-card">
              <div className="mobile-provider-info">
                <div className="mobile-provider-name">{provider.name}</div>
                <a href={`mailto:${provider.email}`} className="mobile-email">
                  {provider.email}
                </a>
              </div>
              <div className="mobile-provider-details-grid">
                <div>
                  <div className="mobile-detail-label">Chore Helper Name</div>
                  <div className="mobile-detail-value">{provider.businessName || 'N/A'}</div>
                </div>
                <div>
                  <div className="mobile-detail-label">Status</div>
                  <div className="mobile-detail-value">
                    <span className={`status-badge ${provider.isApproved ? 'status-approved' : provider.isRejected ? 'status-rejected' : 'status-pending'}`}>
                      {provider.isApproved ? 'Approved' : provider.isRejected ? 'Rejected' : 'Pending'}
                    </span>
                  </div>
                </div>
                <div>
                  <div className="mobile-detail-label">Address</div>
                  <div className="mobile-detail-value">
                    {provider.businessAddress ? (
                      <span className="tooltip" data-tooltip={provider.businessAddress}>
                        {truncateText(provider.businessAddress, 30)}
                      </span>
                    ) : (
                      'N/A'
                    )}
                  </div>
                </div>
                <div>
                  <div className="mobile-detail-label">Description</div>
                  <div className="mobile-detail-value">
                    {provider.businessDescription ? (
                      <span className="tooltip" data-tooltip={provider.businessDescription}>
                        {truncateText(provider.businessDescription, 40)}
                      </span>
                    ) : (
                      'N/A'
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ProvidersDisplay;