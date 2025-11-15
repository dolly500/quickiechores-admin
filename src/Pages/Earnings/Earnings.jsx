import { useState, useEffect } from 'react';
import { TrendingUp, Users, FileText } from 'lucide-react';
import baseUrl from '../../../server';

export default function AdminEarningsDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activePeriod, setActivePeriod] = useState('week');

  useEffect(() => {
    fetchEarnings(activePeriod);
  }, [activePeriod]);

  const fetchEarnings = async (period) => {
    try {
      setLoading(true);
      const response = await fetch(`${baseUrl}/api/payments/admin-earnings?period=${period}`);
      const result = await response.json();
      
      if (result.success) {
        setData(result.data);
      } else {
        setError('Failed to fetch earnings data');
      }
    } catch (err) {
      setError('Error connecting to server');
    } finally {
      setLoading(false);
    }
  };

  const handlePeriodChange = (period) => {
    setActivePeriod(period);
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'GBP'
    }).format(amount);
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

  if (loading) {
    return (
      <div className="earnings-container">
        <div className="loading-container">
          <div className="spinner"></div>
          <p>Loading earnings data...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="earnings-container">
        <div className="error-container">
          <h2>Error</h2>
          <p>{error}</p>
          <button className="retry-btn" onClick={() => fetchEarnings(activePeriod)}>
            Retry
          </button>
        </div>
      </div>
    );
  }

  if (!data) return null;

  const { platform, providers } = data;

  const periods = [
    { value: 'week', label: 'This Week' },
    { value: 'month', label: 'This Month' },
    { value: 'year', label: 'This Year' },
    { value: 'all', label: 'All Time' }
  ];

  return (
    <div className="earnings-container">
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

          .earnings-container {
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
            font-weight: 700;
            color: var(--text-color);
            margin: 0;
          }

          .period-tabs {
            display: flex;
            gap: clamp(0.25rem, 1vw, 0.5rem);
            background-color: var(--card-bg);
            padding: clamp(0.25rem, 1vw, 0.5rem);
            border-radius: 10px;
            box-shadow: 0 1px 3px rgba(0,0,0,0.1);
            flex-wrap: wrap;
          }

          .period-tab {
            padding: clamp(0.5rem, 2vw, 0.625rem) clamp(0.75rem, 3vw, 1rem);
            border: none;
            border-radius: 8px;
            font-size: clamp(0.625rem, 2.5vw, 0.75rem);
            font-weight: 500;
            cursor: pointer;
            background-color: transparent;
            color: var(--text-muted);
            transition: all 0.2s;
            outline: none;
          }

          .period-tab.active {
            background-color: var(--primary-color);
            color: white;
            box-shadow: 0 2px 4px rgba(59,130,246,0.3);
          }

          .stats-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
            gap: clamp(0.5rem, 2vw, 0.75rem);
            margin-bottom: clamp(0.75rem, 3vw, 1rem);
          }

          .stat-card {
            background-color: var(--card-bg);
            padding: clamp(0.75rem, 3vw, 1rem);
            border-radius: 8px;
            box-shadow: 0 1px 3px rgba(0,0,0,0.1);
            display: flex;
            align-items: center;
            gap: clamp(0.5rem, 2vw, 0.75rem);
          }

          .stat-icon {
            width: clamp(2rem, 8vw, 2.5rem);
            height: clamp(2rem, 8vw, 2.5rem);
            border-radius: 8px;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: clamp(1rem, 4vw, 1.25rem);
            background-color: var(--hover-color);
          }

          .stat-content {
            flex: 1;
          }

          .stat-label {
            font-size: clamp(0.625rem, 2.5vw, 0.75rem);
            color: var(--text-muted);
            margin: 0 0 clamp(0.125rem, 0.5vw, 0.25rem) 0;
          }

          .stat-value {
            font-size: clamp(1rem, 4vw, 1.25rem);
            font-weight: 700;
            color: var(--text-color);
            margin: 0;
          }

          .section {
            background-color: var(--card-bg);
            padding: clamp(0.75rem, 3vw, 1rem);
            border-radius: 8px;
            box-shadow: 0 1px 3px rgba(0,0,0,0.1);
            margin-bottom: clamp(0.75rem, 3vw, 1rem);
          }

          .section-title {
            font-size: clamp(0.875rem, 3.5vw, 1rem);
            font-weight: 600;
            color: var(--text-color);
            margin-top: 0;
            margin-bottom: clamp(0.5rem, 2vw, 0.75rem);
          }

          .table-container {
            overflow-x: auto;
            -webkit-overflow-scrolling: touch;
          }

          .table {
            width: 100%;
            border-collapse: collapse;
            min-width: 600px;
          }

          .table-header-row {
            border-bottom: 2px solid var(--border-color);
          }

          .table-header {
            padding: clamp(0.5rem, 2vw, 0.75rem);
            text-align: left;
            font-size: clamp(0.625rem, 2.5vw, 0.75rem);
            font-weight: 600;
            color: var(--text-muted);
            text-transform: uppercase;
            letter-spacing: 0.5px;
          }

          .table-row {
            border-bottom: 1px solid var(--border-color);
            transition: background-color 0.2s ease;
          }

          .table-row:hover {
            background-color: var(--hover-color) !important;
          }

          .table-cell {
            padding: clamp(0.5rem, 2vw, 0.75rem);
            font-size: clamp(0.625rem, 2.5vw, 0.75rem);
            color: var(--text-color);
            border-bottom: 1px solid var(--border-color);
          }

          .provider-info {
            display: flex;
            flex-direction: column;
            gap: 2px;
          }

          .provider-name {
            font-weight: 500;
            color: var(--text-color);
            margin-bottom: clamp(0.125rem, 0.5vw, 0.25rem);
          }

          .provider-email {
            font-size: clamp(0.625rem, 2.5vw, 0.75rem);
            color: var(--text-muted);
          }

          .provider-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
            gap: clamp(0.5rem, 2vw, 0.75rem);
          }

          .provider-card {
            padding: clamp(0.5rem, 2vw, 0.75rem);
            border: 1px solid var(--border-color);
            border-radius: 8px;
            background-color: var(--card-bg);
            transition: background-color 0.2s ease;
          }

          .provider-card:hover {
            background-color: var(--hover-color);
          }

          .provider-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: clamp(0.25rem, 1vw, 0.5rem);
          }

          .provider-name-large {
            font-size: clamp(0.75rem, 3vw, 0.875rem);
            font-weight: 600;
            color: var(--text-color);
            margin: 0;
          }

          .badge {
            font-size: clamp(0.625rem, 2.5vw, 0.75rem);
            padding: clamp(0.25rem, 1vw, 0.5rem) clamp(0.5rem, 2vw, 0.75rem);
            background-color: #dbeafe;
            color: #1e40af;
            border-radius: 12px;
            font-weight: 500;
          }

          .provider-email-large {
            font-size: clamp(0.625rem, 2.5vw, 0.75rem);
            color: var(--text-muted);
            margin-bottom: clamp(0.5rem, 2vw, 0.75rem);
          }

          .provider-earnings {
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding-top: clamp(0.5rem, 2vw, 0.75rem);
            border-top: 1px solid var(--border-color);
          }

          .earnings-label {
            font-size: clamp(0.625rem, 2.5vw, 0.75rem);
            color: var(--text-muted);
            font-weight: 500;
          }

          .earnings-value {
            font-size: clamp(0.875rem, 3.5vw, 1rem);
            font-weight: 700;
            color: var(--success-color);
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

          .mobile-bookings {
            display: none;
          }

          .mobile-booking-card {
            background: var(--card-bg);
            border: 1px solid var(--border-color);
            border-radius: 8px;
            padding: clamp(0.75rem, 3vw, 1rem);
            box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
            margin-bottom: clamp(0.5rem, 2vw, 0.75rem);
          }

          .mobile-booking-info {
            display: flex;
            flex-direction: column;
            gap: clamp(0.25rem, 1vw, 0.5rem);
            margin-bottom: clamp(0.5rem, 2vw, 0.75rem);
          }

          .mobile-booking-details {
            flex: 1;
          }

          .mobile-booking-name {
            font-size: clamp(0.75rem, 3vw, 0.875rem);
            font-weight: 600;
            color: var(--text-color);
            margin-bottom: clamp(0.125rem, 0.5vw, 0.25rem);
          }

          .mobile-booking-details-grid {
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

          .mobile-provider-info {
            display: flex;
            flex-direction: column;
            gap: 2px;
          }

          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }

          .retry-btn:hover {
            background-color: #c53030 !important;
          }

          .period-tab:hover:not(.active) {
            background-color: var(--hover-color);
            color: var(--text-color);
          }

          @media (max-width: 768px) {
            .header {
              flex-direction: column;
              align-items: flex-start;
              gap: clamp(0.5rem, 2vw, 0.75rem);
            }

            .stats-grid {
              grid-template-columns: 1fr;
            }

            .period-tabs {
              width: 100%;
              justify-content: space-between;
            }

            .period-tab {
              flex: 1;
              text-align: center;
            }

            .table-container {
              overflow-x: auto;
              -webkit-overflow-scrolling: touch;
            }

            .table {
              font-size: clamp(0.625rem, 2.5vw, 0.75rem);
            }

            .table-header, .table-cell {
              padding: clamp(0.25rem, 1vw, 0.5rem);
            }

            .provider-grid {
              grid-template-columns: 1fr;
            }
          }

          @media (max-width: 600px) {
            .earnings-container {
              padding: clamp(0.5rem, 3vw, 0.75rem);
            }

            .title {
              font-size: clamp(1rem, 4vw, 1.25rem);
            }

            .period-tabs {
              flex-direction: column;
              align-items: stretch;
            }

            .period-tab {
              width: 100%;
              text-align: center;
            }

            .stats-grid {
              grid-template-columns: 1fr;
            }

            .stat-card {
              padding: clamp(0.5rem, 2vw, 0.75rem);
            }

            .table {
              display: none;
            }

            .mobile-bookings {
              display: flex;
              flex-direction: column;
              gap: clamp(0.5rem, 2vw, 0.75rem);
            }

            .provider-grid {
              grid-template-columns: 1fr;
            }
          }
        `}
      </style>

      <div className="header">
        <h1 className="title">Admin Earnings Dashboard</h1>
        <div className="period-tabs">
          {periods.map((period) => (
            <button
              key={period.value}
              className={`period-tab ${activePeriod === period.value ? 'active' : ''}`}
              onClick={() => handlePeriodChange(period.value)}
            >
              {period.label}
            </button>
          ))}
        </div>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon">💰</div>
          <div className="stat-content">
            <p className="stat-label">Total Revenue</p>
            <h2 className="stat-value">{formatCurrency(platform.totalRevenue)}</h2>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">
            <TrendingUp size={24} color="#667eea" />
          </div>
          <div className="stat-content">
            <p className="stat-label">Platform Earnings</p>
            <h2 className="stat-value">{formatCurrency(platform.platformEarnings)}</h2>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">
            <Users size={24} color="#8b5cf6" />
          </div>
          <div className="stat-content">
            <p className="stat-label">Chores Helper Payouts</p>
            <h2 className="stat-value">{formatCurrency(platform.totalProviderPayouts)}</h2>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">
            <FileText size={24} color="#d69e2e" />
          </div>
          <div className="stat-content">
            <p className="stat-label">Total Bookings</p>
            <h2 className="stat-value">{platform.bookingCount}</h2>
          </div>
        </div>
      </div>

      <div className="section">
        <h2 className="section-title">Recent Bookings</h2>
        <div className="table-container">
          <table className="table">
            <thead>
              <tr className="table-header-row">
                <th className="table-header">Booking ID</th>
                <th className="table-header">Service</th>
                <th className="table-header">Chores Helper</th>
                <th className="table-header">Total Price</th>
                <th className="table-header">Chores Helper Payout</th>
                <th className="table-header">Completion Date</th>
              </tr>
            </thead>
            <tbody>
              {platform.bookings.map((booking, index) => (
                <tr key={booking.bookingId} className="table-row">
                  <td className="table-cell" data-label="Booking ID">{booking.bookingId}</td>
                  <td className="table-cell" data-label="Service">{booking.serviceName}</td>
                  <td className="table-cell" data-label="Chores Helper">
                    <div className="provider-info">
                      <div className="provider-name">{booking.providerName}</div>
                      <div className="provider-email">{booking.providerEmail}</div>
                    </div>
                  </td>
                  <td className="table-cell" data-label="Total Price">{formatCurrency(booking.totalPrice)}</td>
                  <td className="table-cell" data-label="Chores Helper Payout">{formatCurrency(booking.payoutAmount)}</td>
                  <td className="table-cell" data-label="Completion Date">{formatDate(booking.completionDate)}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="mobile-bookings">
            {platform.bookings.map((booking) => (
              <div key={booking.bookingId} className="mobile-booking-card">
                <div className="mobile-booking-info">
                  <div className="mobile-booking-details">
                    <div className="mobile-booking-name">{booking.serviceName}</div>
                    <div className="provider-info">
                      <div className="provider-name">{booking.providerName}</div>
                      <div className="provider-email">{booking.providerEmail}</div>
                    </div>
                  </div>
                </div>
                <div className="mobile-booking-details-grid">
                  <div>
                    <div className="mobile-detail-label">Booking ID</div>
                    <div className="mobile-detail-value">{booking.bookingId}</div>
                  </div>
                  <div>
                    <div className="mobile-detail-label">Total Price</div>
                    <div className="mobile-detail-value">{formatCurrency(booking.totalPrice)}</div>
                  </div>
                  <div>
                    <div className="mobile-detail-label">Payout</div>
                    <div className="mobile-detail-value">{formatCurrency(booking.payoutAmount)}</div>
                  </div>
                  <div>
                    <div className="mobile-detail-label">Completion Date</div>
                    <div className="mobile-detail-value">{formatDate(booking.completionDate)}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="section">
        <h2 className="section-title">Chores Helper Earnings</h2>
        <div className="provider-grid">
          {providers.map((provider) => (
            <div key={provider._id} className="provider-card">
              <div className="provider-header">
                <h3 className="provider-name-large">{provider.providerName}</h3>
                <span className="badge">{provider.bookingCount} bookings</span>
              </div>
              <p className="provider-email-large">{provider.providerEmail}</p>
              <div className="provider-earnings">
                <span className="earnings-label">Total Earnings</span>
                <span className="earnings-value">{formatCurrency(provider.totalEarnings)}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}