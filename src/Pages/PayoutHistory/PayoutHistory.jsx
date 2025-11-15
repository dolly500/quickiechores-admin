import { useState, useEffect } from 'react';
import baseUrl from '../../../server';

const PayoutHistory = () => {
  const [payoutData, setPayoutData] = useState([]);
  const [pagination, setPagination] = useState({});
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchPayoutHistory = async () => {
      try {
        const response = await fetch(`${baseUrl}/api/booking/payout-history`);
        const result = await response.json();
        if (result.success) {
          setPayoutData(result.data);
          setPagination(result.pagination);
          setStats(result.stats);
        } else {
          setError('Failed to fetch payout history');
        }
      } catch (err) {
        setError('An error occurred while fetching data');
      } finally {
        setLoading(false);
      }
    };

    fetchPayoutHistory();
  }, []);

  const truncateText = (text, maxLength = 50) => {
    if (!text) return 'N/A';
    return text.length > maxLength ? text.substring(0, maxLength) + '...' : text;
  };

  if (loading) {
    return (
      <div className="payout-history-container">
        <div className="loading-container">
          <div className="spinner"></div>
          <p>Loading Payout History...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="payout-history-container">
        <div className="error-container">
          <h2>Error</h2>
          <p>{error}</p>
          <button className="retry-btn" onClick={() => window.location.reload()}>
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="payout-history-container">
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

          .payout-history-container {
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
            font-weight: 700;
            color: var(--text-color);
            margin: 0 0 clamp(0.25rem, 1vw, 0.5rem) 0;
          }

          .stats {
            display: flex;
            flex-direction: column;
            gap: clamp(0.25rem, 1vw, 0.5rem);
            margin-bottom: clamp(0.75rem, 3vw, 1rem);
            padding: clamp(0.75rem, 3vw, 1rem);
            background-color: var(--card-bg);
            border-radius: 8px;
            border: 1px solid var(--border-color);
            text-align: center;
            box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
          }

          .stats p {
            margin: 0;
            font-size: clamp(0.75rem, 3vw, 0.875rem);
            color: var(--text-color);
          }

          .stats p strong {
            color: var(--text-muted);
            font-weight: 500;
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
            font-weight: 600;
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
            font-weight: 600;
            text-transform: uppercase;
            letter-spacing: 0.5px;
            text-align: center;
          }

          .status-processed {
            background: #d4edda;
            color: #155724;
            border: 1px solid #c3e6cb;
          }

          .status-pending {
            background: #fff3cd;
            color: #856404;
            border: 1px solid #ffeaa7;
          }

          .status-failed {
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
            font-weight: 500;
            cursor: pointer;
            transition: background-color 0.2s ease;
          }

          .retry-btn:hover {
            background-color: #c53030;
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

          .pagination {
            text-align: center;
            margin-top: clamp(0.75rem, 3vw, 1rem);
            font-size: clamp(0.75rem, 3vw, 0.875rem);
            color: var(--text-muted);
          }

          .pagination p {
            margin: clamp(0.25rem, 1vw, 0.5rem) 0;
          }

          .mobile-payouts {
            display: none;
          }

          .mobile-payout-card {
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

          .mobile-payout-info {
            display: flex;
            flex-direction: column;
            gap: clamp(0.25rem, 1vw, 0.5rem);
          }

          .mobile-payout-name {
            font-size: clamp(0.75rem, 3vw, 0.875rem);
            font-weight: 600;
            color: var(--text-color);
            margin: 0;
          }

          .mobile-payout-details-grid {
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

          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }

          @media (max-width: 1200px) {
            .payout-history-container {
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

            .stats p {
              font-size: clamp(0.625rem, 2.5vw, 0.75rem);
            }

            .table th, .table td {
              padding: clamp(0.25rem, 1vw, 0.5rem);
              font-size: clamp(0.625rem, 2.5vw, 0.75rem);
            }
          }

          @media (max-width: 600px) {
            .payout-history-container {
              padding: clamp(0.5rem, 3vw, 0.75rem);
            }

            .table {
              display: none;
            }

            .mobile-payouts {
              display: flex;
              flex-direction: column;
              gap: clamp(0.5rem, 2vw, 0.75rem);
            }
          }
        `}
      </style>

      <div className="header">
        <h1>Payout History</h1>
      </div>

      <div className="stats">
        <p><strong>Total Processed Payouts:</strong> {stats?.processed?.count || 0}</p>
        <p><strong>Total Payout Amount:</strong> ${stats?.processed?.totalAmount?.toFixed(2) || 0}</p>
      </div>

      <div className="table-container">
        <table className="table">
          <thead>
            <tr>
              <th>Booking ID</th>
              <th>Service</th>
              <th>Provider</th>
              <th>Payout Amount</th>
              <th>Payout Date</th>
              <th>Status</th>
              <th>Completion Date</th>
            </tr>
          </thead>
          <tbody>
            {payoutData.map((item) => (
              <tr key={item._id}>
                <td data-label="Booking ID">{item.bookingId}</td>
                <td data-label="Service">
                  <span className="tooltip" data-tooltip={item.service.name}>
                    {truncateText(item.service.name, 30)}
                  </span>
                </td>
                <td data-label="Provider">
                  <span className="tooltip" data-tooltip={item.assignedProvider.businessName}>
                    {truncateText(item.assignedProvider.businessName, 30)}
                  </span>
                </td>
                <td data-label="Payout Amount">${item?.payoutStatus?.payoutAmount?.toFixed(2)}</td>
                <td data-label="Payout Date">{new Date(item?.payoutStatus?.payoutDate)?.toLocaleDateString()}</td>
                <td data-label="Status">
                  <span
                    className={`status-badge ${
                      item.payoutStatus.status === 'Processed'
                        ? 'status-processed'
                        : item.payoutStatus.status === 'Failed'
                        ? 'status-failed'
                        : 'status-pending'
                    }`}
                  >
                    {item.payoutStatus.status}
                  </span>
                </td>
                <td data-label="Completion Date">{new Date(item.completionStatus.completionDate).toLocaleDateString()}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="mobile-payouts">
          {payoutData.map((item) => (
            <div key={item._id} className="mobile-payout-card">
              <div className="mobile-payout-info">
                <div className="mobile-payout-name">{item.bookingId}</div>
              </div>
              <div className="mobile-payout-details-grid">
                <div>
                  <div className="mobile-detail-label">Service</div>
                  <div className="mobile-detail-value">
                    <span className="tooltip" data-tooltip={item.service.name}>
                      {truncateText(item.service.name, 30)}
                    </span>
                  </div>
                </div>
                <div>
                  <div className="mobile-detail-label">Provider</div>
                  <div className="mobile-detail-value">
                    <span className="tooltip" data-tooltip={item.assignedProvider.businessName}>
                      {truncateText(item.assignedProvider.businessName, 30)}
                    </span>
                  </div>
                </div>
                <div>
                  <div className="mobile-detail-label">Payout Amount</div>
                  <div className="mobile-detail-value">${item?.payoutStatus?.payoutAmount?.toFixed(2)}</div>
                </div>
                <div>
                  <div className="mobile-detail-label">Status</div>
                  <div className="mobile-detail-value">
                    <span
                      className={`status-badge ${
                        item.payoutStatus.status === 'Processed'
                          ? 'status-processed'
                          : item.payoutStatus.status === 'Failed'
                          ? 'status-failed'
                          : 'status-pending'
                      }`}
                    >
                      {item.payoutStatus.status}
                    </span>
                  </div>
                </div>
                <div>
                  <div className="mobile-detail-label">Payout Date</div>
                  <div className="mobile-detail-value">{new Date(item.payoutStatus.payoutDate).toLocaleDateString()}</div>
                </div>
                <div>
                  <div className="mobile-detail-label">Completion Date</div>
                  <div className="mobile-detail-value">{new Date(item.completionStatus.completionDate).toLocaleDateString()}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="pagination">
        <p>Page {pagination.currentPage} of {pagination.totalPages}</p>
        <p>Total Payouts: {pagination.totalPayouts}</p>
      </div>
    </div>
  );
};

export default PayoutHistory;