import { useState } from 'react';
import { AlertCircle, CheckCircle, Mail, User } from 'lucide-react';
import baseUrl from '../../../server';

export default function ManualRefund() {
  const [bookingId, setBookingId] = useState('');
  const [reason, setReason] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const response = await fetch(`${baseUrl}/api/booking/manual-refund`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ bookingId, reason }),
      });

      const data = await response.json();

      if (data.success) {
        setResult(data.data);
        setBookingId('');
        setReason('');
      } else {
        setError(data.message || 'Refund failed');
      }
    } catch (err) {
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.container}>
      <style>{`
        @keyframes slideIn {
          from {
            opacity: 0;
            transform: translateY(-10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        
        @keyframes pulse {
          0%, 100% {
            opacity: 1;
          }
          50% {
            opacity: 0.5;
          }
        }
      `}</style>
      
      <div style={styles.card}>
        <div style={styles.header}>
          <h1 style={styles.title}>Manual Refund</h1>
        </div>

        <form onSubmit={handleSubmit} style={styles.form}>
          <div style={styles.inputGroup}>
            <label style={styles.label}>Booking ID</label>
            <input
              type="text"
              value={bookingId}
              onChange={(e) => setBookingId(e.target.value)}
              placeholder="Enter booking ID"
              required
              style={styles.input}
            />
          </div>

          <div style={styles.inputGroup}>
            <label style={styles.label}>Reason</label>
            <textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Enter refund reason"
              required
              rows="4"
              style={{...styles.input, ...styles.textarea}}
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            style={{
              ...styles.button,
              ...(loading ? styles.buttonDisabled : {}),
            }}
          >
            {loading ? 'Processing...' : 'Process Refund'}
          </button>
        </form>

        {error && (
          <div style={styles.alert}>
            <AlertCircle style={styles.alertIcon} />
            <p style={styles.alertText}>{error}</p>
          </div>
        )}

        {result && (
          <div style={styles.successCard}>
            <div style={styles.successHeader}>
              <CheckCircle style={styles.successIcon} />
              <h2 style={styles.successTitle}>Refund Processed Successfully</h2>
            </div>

            <div style={styles.resultGrid}>
              <div style={styles.resultItem}>
                <span style={styles.resultLabel}>Booking ID:</span>
                <span style={styles.resultValue}>{result.bookingId}</span>
              </div>

              <div style={styles.resultItem}>
                <span style={styles.resultLabel}>Refund ID:</span>
                <span style={styles.resultValue}>{result.refundId}</span>
              </div>

              <div style={styles.resultItem}>
                <span style={styles.resultLabel}>Amount:</span>
                <span style={{...styles.resultValue, ...styles.amountValue}}>
                  ${result?.amount?.toFixed(2)}
                </span>
              </div>

              <div style={styles.resultItem}>
                <span style={styles.resultLabel}>Status:</span>
                <span style={styles.badge}>{result.status}</span>
              </div>

              <div style={styles.resultItem}>
                <span style={styles.resultLabel}>Payment Status:</span>
                <span style={styles.badge}>{result.paymentStatus}</span>
              </div>

              <div style={styles.resultItem}>
                <span style={styles.resultLabel}>Refund Status:</span>
                <span style={styles.badge}>{result.refundStatus}</span>
              </div>

              <div style={styles.resultItem}>
                <span style={styles.resultLabel}>Service:</span>
                <span style={styles.resultValue}>{result.service}</span>
              </div>
            </div>

            {result.customer && (
              <div style={styles.customerSection}>
                <h3 style={styles.sectionTitle}>Customer Details</h3>
                <div style={styles.customerInfo}>
                  <div style={styles.infoRow}>
                    <User size={16} style={styles.infoIcon} />
                    <span style={styles.infoText}>
                      {result.customer.name || 'N/A'}
                    </span>
                  </div>
                  <div style={styles.infoRow}>
                    <Mail size={16} style={styles.infoIcon} />
                    <span style={styles.infoText}>{result.customer.email}</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

const styles = {
  container: {
    minHeight: '100vh',
    background: 'white',
    padding: '20px',
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
  },
  card: {
    maxWidth: '600px',
    margin: '0 auto',
    background: 'white',
    borderRadius: '16px',
    boxShadow: '0 20px 60px rgba(0, 0, 0, 0.3)',
    padding: '32px',
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    marginBottom: '24px',
  },
  headerIcon: {
    width: '32px',
    height: '32px',
    color: '#667eea',
  },
  title: {
    fontSize: '28px',
    fontWeight: '700',
    color: '#1a202c',
    margin: 0,
  },
  form: {
    marginBottom: '24px',
  },
  inputGroup: {
    marginBottom: '20px',
  },
  label: {
    display: 'block',
    fontSize: '14px',
    fontWeight: '600',
    color: '#4a5568',
    marginBottom: '8px',
  },
  input: {
    width: '100%',
    padding: '12px 16px',
    fontSize: '16px',
    border: '2px solid #e2e8f0',
    borderRadius: '8px',
    outline: 'none',
    transition: 'border-color 0.3s',
    boxSizing: 'border-box',
  },
  textarea: {
    resize: 'vertical',
    fontFamily: 'inherit',
  },
  button: {
    width: '100%',
    padding: '14px',
    fontSize: '16px',
    fontWeight: '600',
    color: 'white',
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    border: 'none',
    borderRadius: '8px',
    cursor: 'pointer',
    transition: 'transform 0.2s, box-shadow 0.2s',
  },
  buttonDisabled: {
    opacity: 0.6,
    cursor: 'not-allowed',
    animation: 'pulse 1.5s infinite',
  },
  alert: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    padding: '16px',
    background: '#fed7d7',
    border: '1px solid #fc8181',
    borderRadius: '8px',
    animation: 'slideIn 0.3s ease-out',
  },
  alertIcon: {
    width: '20px',
    height: '20px',
    color: '#c53030',
    flexShrink: 0,
  },
  alertText: {
    margin: 0,
    color: '#c53030',
    fontSize: '14px',
  },
  successCard: {
    background: '#f0fdf4',
    border: '2px solid #86efac',
    borderRadius: '12px',
    padding: '24px',
    animation: 'slideIn 0.4s ease-out',
  },
  successHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    marginBottom: '20px',
  },
  successIcon: {
    width: '24px',
    height: '24px',
    color: '#16a34a',
  },
  successTitle: {
    fontSize: '18px',
    fontWeight: '700',
    color: '#166534',
    margin: 0,
  },
  resultGrid: {
    display: 'grid',
    gap: '16px',
    marginBottom: '20px',
  },
  resultItem: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: '8px',
  },
  resultLabel: {
    fontSize: '14px',
    fontWeight: '600',
    color: '#065f46',
  },
  resultValue: {
    fontSize: '14px',
    color: '#1a202c',
    wordBreak: 'break-all',
  },
  amountValue: {
    fontSize: '18px',
    fontWeight: '700',
    color: '#16a34a',
  },
  badge: {
    padding: '4px 12px',
    background: '#dcfce7',
    color: '#166534',
    borderRadius: '12px',
    fontSize: '12px',
    fontWeight: '600',
    textTransform: 'uppercase',
  },
  customerSection: {
    marginTop: '20px',
    paddingTop: '20px',
    borderTop: '1px solid #86efac',
  },
  sectionTitle: {
    fontSize: '16px',
    fontWeight: '700',
    color: '#166534',
    marginBottom: '12px',
  },
  customerInfo: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
  },
  infoRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  infoIcon: {
    color: '#16a34a',
  },
  infoText: {
    fontSize: '14px',
    color: '#1a202c',
  },
};

// Media query styles
if (typeof window !== 'undefined') {
  const mediaQuery = window.matchMedia('(max-width: 640px)');
  if (mediaQuery.matches) {
    styles.card.padding = '20px';
    styles.title.fontSize = '24px';
  }
}