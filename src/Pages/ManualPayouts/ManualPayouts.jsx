 import { useState } from 'react';
import { AlertCircle, CheckCircle, Mail, Building, CreditCard } from 'lucide-react';
import baseUrl from '../../../server';

export default function ManualPayout() {
  const [bookingId, setBookingId] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  const handleSubmit = async () => {
    if (!bookingId) return;
    
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const response = await fetch(`${baseUrl}/api/booking/manual-payouts`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ bookingId }),
      });

      const data = await response.json();

      if (data.success) {
        setResult(data.data);
        setBookingId('');
      } else {
        setError(data.message || 'Payout failed');
      }
    } catch (err) {
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container">
      <style>{`
        .payout-container {
          min-height: 100vh;
          background: white;
          padding: 20px;
          font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
        }
        
        .payout-card {
          max-width: 700px;
          margin: 0 auto;
          background: white;
          border-radius: 16px;
          box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
          padding: 32px;
        }
        
        .payout-header {
          display: flex;
          align-items: center;
          gap: 12px;
          margin-bottom: 24px;
        }
        
        .payout-header-icon {
          width: 32px;
          height: 32px;
          color: #f5576c;
        }
        
        .payout-title {
          font-size: 28px;
          font-weight: 700;
          color: #1a202c;
          margin: 0;
        }
        
        .payout-form-group {
          margin-bottom: 20px;
        }
        
        .payout-label {
          display: block;
          font-size: 14px;
          font-weight: 600;
          color: #4a5568;
          margin-bottom: 8px;
        }
        
        .payout-input {
          width: 100%;
          padding: 12px 16px;
          font-size: 16px;
          border: 2px solid #e2e8f0;
          border-radius: 8px;
          outline: none;
          transition: border-color 0.3s;
          box-sizing: border-box;
        }
        
        .payout-input:focus {
          border-color: #f5576c;
        }
        
        .payout-button {
          width: 100%;
          padding: 14px;
          font-size: 16px;
          font-weight: 600;
          color: white;
          background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
          border: none;
          border-radius: 8px;
          cursor: pointer;
          transition: transform 0.2s, box-shadow 0.2s;
        }
        
        .payout-button:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 8px 20px rgba(245, 87, 108, 0.4);
        }
        
        .payout-button:disabled {
          opacity: 0.6;
          cursor: not-allowed;
          transform: none;
        }
        
        .payout-alert {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 16px;
          background: #fed7d7;
          border: 1px solid #fc8181;
          border-radius: 8px;
          margin-top: 20px;
        }
        
        .payout-alert-icon {
          color: #c53030;
          flex-shrink: 0;
        }
        
        .payout-alert-text {
          margin: 0;
          color: #c53030;
          font-size: 14px;
        }
        
        .payout-success-card {
          background: #fef3c7;
          border: 2px solid #fbbf24;
          border-radius: 12px;
          padding: 24px;
          margin-top: 24px;
        }
        
        .payout-success-header {
          display: flex;
          align-items: center;
          gap: 12px;
          margin-bottom: 20px;
        }
        
        .payout-success-icon {
          color: #d97706;
        }
        
        .payout-success-title {
          font-size: 18px;
          font-weight: 700;
          color: #78350f;
          margin: 0;
        }
        
        .payout-result-grid {
          display: grid;
          gap: 16px;
          margin-bottom: 20px;
        }
        
        .payout-result-item {
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-wrap: wrap;
          gap: 8px;
        }
        
        .payout-result-label {
          font-size: 14px;
          font-weight: 600;
          color: #78350f;
        }
        
        .payout-result-value {
          font-size: 14px;
          color: #1a202c;
          word-break: break-all;
        }
        
        .payout-badge {
          padding: 4px 12px;
          background: #fde68a;
          color: #78350f;
          border-radius: 12px;
          font-size: 12px;
          font-weight: 600;
          text-transform: uppercase;
        }
        
        .payout-provider-section {
          margin-top: 20px;
          padding: 20px;
          background: white;
          border-radius: 8px;
        }
        
        .payout-section-title {
          font-size: 16px;
          font-weight: 700;
          color: #78350f;
          margin-bottom: 12px;
          margin-top: 0;
        }
        
        .payout-provider-info {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }
        
        .payout-info-row {
          display: flex;
          align-items: center;
          gap: 8px;
        }
        
        .payout-info-icon {
          color: #d97706;
        }
        
        .payout-info-text {
          font-size: 14px;
          color: #1a202c;
        }
        
        .payout-amounts-section {
          margin-top: 20px;
          padding: 20px;
          background: white;
          border-radius: 8px;
        }
        
        .payout-amounts-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
          gap: 16px;
        }
        
        .payout-amount-card {
          padding: 12px;
          background: #fef3c7;
          border-radius: 8px;
          text-align: center;
        }
        
        .payout-amount-label {
          font-size: 12px;
          font-weight: 600;
          color: #78350f;
          display: block;
          margin-bottom: 8px;
        }
        
        .payout-amount-value {
          font-size: 20px;
          font-weight: 700;
          color: #d97706;
        }
        
        .payout-override-badge {
          display: inline-block;
          margin-top: 8px;
          padding: 4px 8px;
          background: #dbeafe;
          color: #1e40af;
          border-radius: 6px;
          font-size: 10px;
          font-weight: 600;
        }
        
        @media (max-width: 640px) {
          .payout-card {
            padding: 20px;
          }
          .payout-title {
            font-size: 24px;
          }
          .payout-amounts-grid {
            grid-template-columns: 1fr;
          }
        }
        
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.5; }
        }
        
        .payout-loading {
          animation: pulse 1.5s infinite;
        }
      `}</style>
      
      <div className="payout-container">
        <div className="payout-card">
          <div className="payout-header">
            
            <h1 className="payout-title">Manual Payout</h1>
          </div>

          <div>
            <div className="payout-form-group">
              <label className="payout-label">Booking ID</label>
              <input
                type="text"
                value={bookingId}
                onChange={(e) => setBookingId(e.target.value)}
                placeholder="Enter booking ID"
                className="payout-input"
              />
            </div>

            <button
              onClick={handleSubmit}
              disabled={loading || !bookingId}
              className={`payout-button ${loading ? 'payout-loading' : ''}`}
            >
              {loading ? 'Processing...' : 'Process Payout'}
            </button>
          </div>

          {error && (
            <div className="payout-alert">
              <AlertCircle className="payout-alert-icon" size={20} />
              <p className="payout-alert-text">{error}</p>
            </div>
          )}

          {result && (
            <div className="payout-success-card">
              <div className="payout-success-header">
                <CheckCircle className="payout-success-icon" size={24} />
                <h2 className="payout-success-title">Payout Processed Successfully</h2>
              </div>

              <div className="payout-result-grid">
                <div className="payout-result-item">
                  <span className="payout-result-label">Booking ID:</span>
                  <span className="payout-result-value">{result.bookingId}</span>
                </div>

                <div className="payout-result-item">
                  <span className="payout-result-label">Payout ID:</span>
                  <span className="payout-result-value">{result.payoutId}</span>
                </div>

                <div className="payout-result-item">
                  <span className="payout-result-label">Status:</span>
                  <span className="payout-badge">{result.status}</span>
                </div>
              </div>

              {result.provider && (
                <div className="payout-provider-section">
                  <h3 className="payout-section-title">Provider Details</h3>
                  <div className="payout-provider-info">
                    <div className="payout-info-row">
                      <Building size={16} className="payout-info-icon" />
                      <span className="payout-info-text">{result.provider.name}</span>
                    </div>
                    <div className="payout-info-row">
                      <Mail size={16} className="payout-info-icon" />
                      <span className="payout-info-text">{result.provider.email}</span>
                    </div>
                    <div className="payout-info-row">
                      <CreditCard size={16} className="payout-info-icon" />
                      <span className="payout-info-text">{result?.provider?.paypalEmail}</span>
                    </div>
                  </div>
                </div>
              )}

              {result.amounts && (
                <div className="payout-amounts-section">
                  <h3 className="payout-section-title">Payment Breakdown</h3>
                  <div className="payout-amounts-grid">
                    <div className="payout-amount-card">
                      <span className="payout-amount-label">Booking Total</span>
                      <div className="payout-amount-value">
                        £{result?.amounts?.bookingTotal?.toFixed(2)}
                      </div>
                    </div>
                    <div className="payout-amount-card">
                      <span className="payout-amount-label">Payout Amount</span>
                      <div className="payout-amount-value">
                        £{result?.amounts?.payoutAmount?.toFixed(2)}
                      </div>
                    </div>
                    <div className="payout-amount-card">
                      <span className="payout-amount-label">Platform Fee</span>
                      <div className="payout-amount-value">
                        £{result?.amounts?.platformFee?.toFixed(2)}
                      </div>
                      {result.amounts.isOverridden && (
                        <span className="payout-override-badge">OVERRIDDEN</span>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}