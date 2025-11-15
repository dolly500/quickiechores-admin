import { useState, useEffect } from 'react';
import { X, Save, Eye, Trash2, Calendar, User, CreditCard, UserPlus, RefreshCw, Search, MapPin } from 'lucide-react';
import baseUrl from '../../../server.js';

const AdminBookingsTable = () => {
  const [bookings, setBookings] = useState([]);
  const [filteredBookings, setFilteredBookings] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [viewModal, setViewModal] = useState({ isOpen: false, booking: null });
  const [editModal, setEditModal] = useState({ isOpen: false, booking: null });
  const [deleteModal, setDeleteModal] = useState({ isOpen: false, booking: null });
  const [assignModal, setAssignModal] = useState({ isOpen: false, booking: null });
  const [providerModal, setProviderModal] = useState({ isOpen: false, booking: null });
  const [reassignModal, setReassignModal] = useState({ isOpen: false, booking: null });
  const [editLoading, setEditLoading] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [assignLoading, setAssignLoading] = useState(false);
  const [reassignLoading, setReassignLoading] = useState(false);
  const [editError, setEditError] = useState(null);
  const [assignError, setAssignError] = useState(null);
  const [reassignError, setReassignError] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [pagination, setPagination] = useState({});

  useEffect(() => {
    fetchBookings();
  }, [currentPage]);

  useEffect(() => {
    const filtered = bookings.filter(booking => 
      booking.bookingId?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      booking.customerDetails?.name.toLowerCase().includes(searchQuery.toLowerCase())
    );
    setFilteredBookings(filtered);
  }, [bookings, searchQuery]);

  const fetchBookings = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${baseUrl}/api/booking/adminbookings?page=${currentPage}`, {
        headers: {
          'Content-Type': 'application/json'
        }
      });
      const result = await response.json();
      
      if (result.success) {
        setBookings(result.data);
        setPagination(result.pagination);
      } else {
        setError('Failed to fetch bookings: ' + result.message);
      }
    } catch (err) {
      setError('Error connecting to API: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSearchChange = (e) => {
    setSearchQuery(e.target.value);
    setCurrentPage(1);
  };

  const handleView = (booking) => {
    setViewModal({
      isOpen: true,
      booking: booking
    });
  };

  const handleViewProvider = (booking) => {
    setProviderModal({
      isOpen: true,
      booking: booking
    });
  };

  const handleCloseModals = () => {
    setViewModal({ isOpen: false, booking: null });
    setEditModal({ isOpen: false, booking: null });
    setDeleteModal({ isOpen: false, booking: null });
    setAssignModal({ isOpen: false, booking: null });
    setProviderModal({ isOpen: false, booking: null });
    setReassignModal({ isOpen: false, booking: null });
    setEditError(null);
    setAssignError(null);
    setReassignError(null);
  };

  const handleInputChange = (field, value) => {
    setEditModal(prev => ({
      ...prev,
      booking: {
        ...prev.booking,
        [field]: value
      }
    }));
  };

  const handleAssignProvider = async (providerId) => {
    if (!assignModal.booking) return;

    try {
      setAssignLoading(true);
      setAssignError(null);

      const token = 'your-auth-token';
      const assignData = {
        bookingId: assignModal.booking.bookingId,
        providerId: providerId
      };

      const response = await fetch(`${baseUrl}/api/booking/assign-booking`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(assignData)
      });

      const result = await response.json();

      if (result.success) {
        setBookings(prev => prev.map(booking => 
          booking._id === assignModal.booking._id 
            ? { ...booking, assignedProvider: result.data.assignedProvider }
            : booking
        ));
        handleCloseModals();
      } else {
        setAssignError(result.message || 'Failed to assign provider');
      }
    } catch (err) {
      setAssignError('Error assigning provider: ' + err.message);
    } finally {
      setAssignLoading(false);
    }
  };

  const handleReassignProvider = async (providerId) => {
    if (!reassignModal.booking) return;

    try {
      setReassignLoading(true);
      setReassignError(null);

      const token = 'your-auth-token';
      const reassignData = {
        bookingId: reassignModal.booking.bookingId,
        newProviderId: providerId
      };

      const response = await fetch(`${baseUrl}/api/booking/reassign-booking`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(reassignData)
      });

      const result = await response.json();

      if (result.success) {
        setBookings(prev => prev.map(booking => 
          booking._id === reassignModal.booking._id 
            ? { 
                ...booking, 
                assignedProvider: result.data.assignedProvider,
                reassignmentInfo: result.data.reassignmentInfo 
              }
            : booking
        ));
        handleCloseModals();
      } else {
        setReassignError(result.message || 'Failed to reassign provider');
      }
    } catch (err) {
      setReassignError('Error reassigning provider: ' + err.message);
    } finally {
      setReassignLoading(false);
    }
  };

  const handleUpdateBooking = async () => {
    if (!editModal.booking) return;

    try {
      setEditLoading(true);
      setEditError(null);

      const token = 'your-auth-token';
      const updateData = {
        id: editModal.booking._id,
        status: editModal.booking.status,
        paymentStatus: editModal.booking.paymentStatus,
        specialRequests: editModal.booking.specialRequests
      };

      const response = await fetch(`${baseUrl}/api/booking/update`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(updateData)
      });

      const result = await response.json();

      if (result.success) {
        setBookings(prev => prev.map(booking => 
          booking._id === editModal.booking._id ? { ...booking, ...updateData } : booking
        ));
        handleCloseModals();
      } else {
        setEditError(result.message || 'Failed to update booking');
      }
    } catch (err) {
      setEditError('Error updating booking: ' + err.message);
    } finally {
      setEditLoading(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteModal.booking) return;

    try {
      setDeleteLoading(true);
      const token = 'your-auth-token';

      const response = await fetch(`${baseUrl}/api/booking/delete`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          id: deleteModal.booking._id
        })
      });

      const result = await response.json();

      if (result.success) {
        setBookings(prev => prev.filter(booking => booking._id !== deleteModal.booking._id));
        handleCloseModals();
      } else {
        setError(result.message || 'Failed to delete booking');
      }
    } catch (err) {
      setError('Error deleting booking: ' + err.message);
    } finally {
      setDeleteLoading(false);
    }
  };

 const formatBookingDate = (bookingDate) => {
    if (!bookingDate) return 'Date not set';
    
    // Handle date range
    if (bookingDate.isDateRange && bookingDate.dateRange) {
      const startDate = new Date(bookingDate.dateRange.startDate);
      const endDate = new Date(bookingDate.dateRange.endDate);
      
      const startFormatted = startDate.toLocaleDateString('en-GB', {
        day: 'numeric',
        month: 'short',
        year: 'numeric'
      });
      const endFormatted = endDate.toLocaleDateString('en-GB', {
        day: 'numeric',
        month: 'short',
        year: 'numeric'
      });
      
      return `${startFormatted} to ${endFormatted}`;
    }
    
    // Handle single date with singleDate property
    if (!bookingDate.isDateRange && bookingDate.singleDate) {
      const date = new Date(bookingDate.singleDate);
      return date.toLocaleDateString('en-GB', {
        day: 'numeric',
        month: 'short',
        year: 'numeric'
      });
    }
    
    // Handle single date string (fallback for old format)
    if (typeof bookingDate === 'string') {
      const date = new Date(bookingDate);
      return date.toLocaleDateString('en-GB', {
        day: 'numeric',
        month: 'short',
        year: 'numeric'
      });
    }
    
    return 'Invalid date format';
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const formatDateTime = (dateString) => {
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

  const formatDuration = (minutes) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    if (hours > 0) {
      return `${hours}h ${mins > 0 ? `${mins}m` : ''}`;
    }
    return `${mins}m`;
  };

  const formatServiceLocation = (location) => {
    if (!location) {
      return 'Location Not Provided';
    }
    if (typeof location === 'string') {
      return location;
    }
    if (typeof location === 'object' && location.type === 'customer_location') {
      return 'Customer Location';
    }
    if (typeof location === 'object' && location.address && location.city && location.postalCode) {
      return `${location.address}, ${location.city}, ${location.postalCode}`;
    }
    console.warn('Invalid serviceLocation format:', location);
    return 'Invalid Location Data';
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'confirmed': return { bg: '#c6f6d5', color: '#38a169', border: '#9ae6b4' };
      case 'pending': return { bg: '#fef3c7', color: '#92400e', border: '#fde68a' };
      case 'cancelled': return { bg: '#fed7d7', color: '#e53e3e', border: '#feb2b2' };
      case 'completed': return { bg: '#ddd6fe', color: '#5b21b6', border: '#c4b5fd' };
      case 'ASSIGNED': return { bg: '#bfdbfe', color: '#1e3a8a', border: '#93c5fd' };
      default: return { bg: '#f3f4f6', color: '#6b7280', border: '#d1d5db' };
    }
  };

  const getPaymentStatusColor = (status) => {
    switch (status) {
      case 'paid': return { bg: '#c6f6d5', color: '#38a169', border: '#9ae6b4' };
      case 'pending': return { bg: '#fef3c7', color: '#92400e', border: '#fde68a' };
      case 'failed': return { bg: '#fed7d7', color: '#e53e3e', border: '#feb2b2' };
      default: return { bg: '#f3f4f6', color: '#6b7280', border: '#d1d5db' };
    }
  };

  const getPayoutStatusColor = (status) => {
    switch (status) {
      case 'paid': return { bg: '#c6f6d5', color: '#38a169', border: '#9ae6b4' };
      case 'pending': return { bg: '#fef3c7', color: '#92400e', border: '#fde68a' };
      case 'processed': return { bg: '#c6f6d5', color: '#38a169', border: '#9ae6b4' }; // Processed treated as paid
      default: return { bg: '#f3f4f6', color: '#6b7280', border: '#d1d5db' };
    }
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Loading bookings...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="error-container">
        <h2>Error</h2>
        <p>{error}</p>
        <button onClick={fetchBookings} className="retry-btn">
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="bookings-container">
      <style>
        {`
          :root {
            --primary-color: #rgb(78, 205, 196);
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

          .bookings-container {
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
            font-weight: 500;
            color: var(--text-color);
            margin: 0;
          }

          .stats {
            display: flex;
            gap: clamp(0.5rem, 2vw, 0.75rem);
            align-items: center;
            font-size: clamp(0.75rem, 3vw, 0.875rem);
            color: var(--text-muted);
            font-weight: 400;
          }

          .stat-item {
            display: flex;
            gap: 0.25rem;
          }

          .count {
            color: var(--primary-color);
            font-weight: 500;
          }

          .search-container {
            display: flex;
            align-items: center;
            gap: 0.5rem;
            margin-bottom: 1rem;
            width: 100%;
            max-width: 400px;
          }

          .search-input {
            flex: 1;
            padding: clamp(0.5rem, 2vw, 0.625rem);
            border: 1px solid var(--border-color);
            border-radius: 6px;
            font-size: clamp(0.625rem, 2.5vw, 0.75rem);
            outline: none;
            transition: border-color 0.2s ease;
          }

          .search-input:focus {
            border-color: var(--primary-color);
            box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
          }

          .search-icon {
            color: var(--text-muted);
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
            min-width: 900px;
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

          .customer-info {
            display: flex;
            flex-direction: column;
            gap: 2px;
          }

          .customer-name {
            font-weight: 400;
            color: var(--text-color);
          }

          .customer-email {
            font-size: clamp(0.625rem, 2vw, 0.75rem);
            color: var(--text-muted);
          }

          .service-name {
            font-weight: 400;
            color: var(--text-color);
            text-transform: capitalize;
          }

          .date-time-info {
            display: flex;
            flex-direction: column;
            gap: 2px;
          }

          .booking-date {
            font-weight: 400;
            color: var(--text-color);
          }

          .time-slot {
            font-size: clamp(0.625rem, 2vw, 0.75rem);
            color: var(--text-muted);
          }

          .duration {
            font-weight: 400;
            color: var(--success-color);
          }

          .price {
            font-weight: 500;
            color: var(--success-color);
            font-size: clamp(0.75rem, 3vw, 0.875rem);
          }

          .service-location {
            font-size: clamp(0.625rem, 2vw, 0.75rem);
            color: var(--text-color);
            max-width: 200px;
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
          }

          .status {
            padding: clamp(0.25rem, 1vw, 0.5rem) clamp(0.5rem, 2vw, 0.75rem);
            border-radius: 16px;
            font-size: clamp(0.625rem, 2vw, 0.75rem);
            font-weight: 400;
            text-transform: capitalize;
            letter-spacing: 0.025em;
            border: 1px solid;
            cursor: pointer;
          }

          .action-buttons {
            display: flex;
            gap: clamp(0.25rem, 1vw, 0.5rem);
            align-items: center;
            flex-wrap: wrap;
          }

          .view-button {
            background-color: var(--text-muted);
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

          .assign-button {
            background-color: rgb(78, 205, 196);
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

          .reassign-button {
            background-color: var(--success-color);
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

          .pagination {
            display: flex;
            justify-content: center;
            align-items: center;
            gap: clamp(0.5rem, 2vw, 0.75rem);
            margin-top: clamp(0.75rem, 3vw, 1rem);
            padding: clamp(0.5rem, 2vw, 0.75rem);
          }

          .pagination-button {
            padding: clamp(0.5rem, 2vw, 0.75rem) clamp(0.75rem, 3vw, 1rem);
            background-color: var(--primary-color);
            color: white;
            border: none;
            border-radius: 6px;
            font-size: clamp(0.625rem, 2.5vw, 0.75rem);
            font-weight: 400;
            cursor: pointer;
            transition: background-color 0.2s ease;
          }

          .pagination-button:disabled {
            opacity: 0.5;
            cursor: not-allowed;
          }

          .pagination-info {
            font-size: clamp(0.625rem, 2.5vw, 0.75rem);
            color: var(--text-muted);
            font-weight: 400;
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
            font-weight: 400;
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
            max-width: min(95vw, 800px);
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
            font-weight: 400;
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

          .details-grid {
            display: grid;
            gap: clamp(0.5rem, 2vw, 0.75rem);
          }

          .detail-section {
            padding: clamp(0.5rem, 2vw, 0.75rem);
            background-color: var(--hover-color);
            border-radius: 8px;
            border: 1px solid var(--border-color);
          }

          .section-title {
            display: flex;
            align-items: center;
            gap: clamp(0.25rem, 1vw, 0.5rem);
            font-size: clamp(0.75rem, 3vw, 0.875rem);
            font-weight: 400;
            color: var(--text-color);
            margin-bottom: clamp(0.5rem, 2vw, 0.75rem);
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
            font-weight: 400;
            color: var(--text-muted);
          }

          .detail-value {
            font-size: clamp(0.625rem, 2.5vw, 0.75rem);
            font-weight: 400;
            color: var(--text-color);
            text-align: right;
          }

          .special-requests {
            font-size: clamp(0.625rem, 2.5vw, 0.75rem);
            color: var(--text-color);
            line-height: 1.5;
            margin: 0;
            padding: clamp(0.5rem, 2vw, 0.75rem);
            background-color: var(--card-bg);
            border-radius: 6px;
            border: 1px solid var(--border-color);
          }

          .form-group {
            margin-bottom: clamp(0.5rem, 2vw, 0.75rem);
          }

          .label {
            display: block;
            font-size: clamp(0.625rem, 2.5vw, 0.75rem);
            font-weight: 400;
            color: var(--text-color);
            margin-bottom: clamp(0.25rem, 1vw, 0.5rem);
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
            font-weight: 400;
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
            font-weight: 400;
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
            font-weight: 400;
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
            font-weight: 400;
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
            font-weight: 400;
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
            font-weight: 400;
          }

          .mobile-detail-value {
            font-size: clamp(0.625rem, 2.5vw, 0.75rem);
            color: var(--text-color);
            font-weight: 400;
          }

          .mobile-status {
            font-size: clamp(0.625rem, 2vw, 0.75rem);
            padding: clamp(0.25rem, 1vw, 0.5rem) clamp(0.5rem, 2vw, 0.75rem);
            border-radius: 12px;
            font-weight: 400;
            text-transform: capitalize;
            letter-spacing: 0.5px;
            border: 1px solid;
            cursor: pointer;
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

          .mobile-view-button {
            background-color: var(--text-muted);
            color: white;
          }

          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }

          .row:hover {
            background-color: var(--hover-color) !important;
          }

          .view-button:hover {
            background-color: #4b5563 !important;
          }

          .edit-button:hover {
            background-color: #5a6fd8 !important;
          }

          .delete-button:hover {
            background-color: #c53030 !important;
          }

          .assign-button:hover {
            background-color: #7c3aed !important;
          }

          .reassign-button:hover {
            background-color: #2f855a !important;
          }

          .retry-btn:hover {
            background-color: #c53030 !important;
          }

          .close-button:hover {
            color: var(--text-color) !important;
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

          .mobile-view-button:hover {
            background-color: #4b5563 !important;
          }

          .select:focus, .textarea:focus {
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

            .action-buttons {
              flex-direction: column;
            }

            .pagination {
              flex-direction: column;
              gap: clamp(0.25rem, 1vw, 0.5rem);
            }

            .pagination-button {
              width: 100%;
              text-align: center;
            }

            .search-container {
              max-width: 100%;
            }
          }

          @media (max-width: 600px) {
            .bookings-container {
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
              display: none;
            }

            .mobile-bookings {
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
        <h2 className="title">Bookings Management</h2>
        <div className="stats">
          <span className="stat-item">
            Total Bookings: <span className="count">{pagination.totalBookings || 0}</span>
          </span>
          <span className="stat-item">
            Page: <span className="count">{pagination.currentPage || 1}</span> of <span className="count">{pagination.totalPages || 1}</span>
          </span>
        </div>
      </div>

      <div className="search-container">
        <Search size={20} className="search-icon" />
        <input
          type="text"
          className="search-input"
          placeholder="Search by Booking ID or Customer Name..."
          value={searchQuery}
          onChange={handleSearchChange}
        />
      </div>

      <div className="table-wrapper">
        {filteredBookings.length === 0 ? (
          <div className="empty-state">
            <h3>No Bookings Found</h3>
            <p>{searchQuery ? 'No bookings match your search criteria.' : 'There are no bookings to display at the moment.'}</p>
          </div>
        ) : (
          <>
            <table className="table">
              <thead>
                <tr className="header-row">
                  <th className="th">Customer</th>
                  <th className="th">Service</th>
                  <th className="th">Time</th>
                  <th className="th">Duration</th>
                  <th className="th">Total Price</th>
                  <th className="th">Location</th>
                  <th className="th">Payment</th>
                  <th className="th">Payout</th>
                  <th className="th">Status</th>
                  <th className="th">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredBookings.map((booking) => {
                  const statusStyle = getStatusColor(booking.status);
                  const paymentStyle = getPaymentStatusColor(booking.paymentStatus);
                  const payoutStyle = getPayoutStatusColor(booking.payoutStatus?.status === 'processed' ? 'paid' : booking.payoutStatus?.status);
                  
                  return (
                    <tr key={booking._id} className="row">
                      <td className="td" data-label="Customer">
                        <div className="customer-info">
                          <span className="customer-name">{booking.customerDetails.name}</span>
                          <span className="customer-email">{booking.customerDetails.email}</span>
                        </div>
                      </td>
                      <td className="td" data-label="Service">
                        <span className="service-name">
                          {booking.service ? booking.service.name : 'Service Deleted'}
                        </span>
                      </td>
                      <td className="td" data-label="Time">
                        <div className="date-time-info">
                          <span className="booking-date">{formatBookingDate(booking.bookingDate)}</span>
                          <span className="time-slot">
                            {booking.timeSlot.startTime} - {booking.timeSlot.endTime}
                          </span>
                        </div>
                      </td>
                      <td className="td" data-label="Duration">
                        <span className="duration">{formatDuration(booking.duration)}</span>
                      </td>
                      <td className="td" data-label="Total Price">
                        <span className="price">{formatPrice(booking.totalPrice)}</span>
                      </td>
                      <td className="td" data-label="Location">
                        <span className="service-location">{formatServiceLocation(booking.serviceLocation)}</span>
                      </td>
                      <td className="td" data-label="Payment">
                        <span 
                          className="status"
                          style={{
                            backgroundColor: paymentStyle.bg,
                            color: paymentStyle.color,
                            borderColor: paymentStyle.border
                          }}
                        >
                          {booking.paymentStatus}
                        </span>
                      </td>
                      <td className="td" data-label="Payout">
                        <span 
                          className="status"
                          style={{
                            backgroundColor: payoutStyle.bg,
                            color: payoutStyle.color,
                            borderColor: payoutStyle.border
                          }}
                        >
                          {booking.payoutStatus?.status === 'processed' ? 'paid' : booking.payoutStatus?.status}
                        </span>
                      </td>
                      <td className="td" data-label="Status">
                        <span 
                          className="status"
                          style={{
                            backgroundColor: statusStyle.bg,
                            color: statusStyle.color,
                            borderColor: statusStyle.border,
                            cursor: booking.assignedProvider ? 'pointer' : 'default'
                          }}
                          onClick={() => booking.assignedProvider && handleViewProvider(booking)}
                        >
                          {booking.status === 'completed' 
                            ? 'completed' 
                            : booking.assignedProvider 
                              ? 'ASSIGNED' 
                              : booking.status}
                        </span>
                      </td>
                      <td className="td" data-label="Actions">
                        <div className="action-buttons">
                          <button 
                            onClick={() => handleView(booking)}
                            className="view-button"
                            title="View Details"
                          >
                            <Eye size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>

            <div className="mobile-bookings">
              {filteredBookings.map((booking) => {
                const statusStyle = getStatusColor(booking.status === 'completed' ? 'completed' : booking.assignedProvider ? 'ASSIGNED' : booking.status);
                const paymentStyle = getPaymentStatusColor(booking.paymentStatus);
                const payoutStyle = getPayoutStatusColor(booking.payoutStatus?.status === 'processed' ? 'paid' : booking.payoutStatus?.status);
                
                return (
                  <div key={booking._id} className="mobile-booking-card">
                    <div className="mobile-booking-info">
                      <div className="mobile-booking-details">
                        <div className="mobile-booking-name">{booking.customerDetails.name}</div>
                        <div className="mobile-service-name">{booking.service ? booking.service.name : 'Service Deleted'}</div>
                      </div>
                    </div>
                    <div className="mobile-booking-details-grid">
                      <div>
                        <div className="mobile-detail-label">Time</div>
                        <div className="mobile-detail-value">
                          {formatBookingDate(booking.bookingDate)}<br />
                          {booking.timeSlot.startTime} - {booking.timeSlot.endTime}
                        </div>
                      </div>
                      <div>
                        <div className="mobile-detail-label">Duration</div>
                        <div className="mobile-detail-value duration">{formatDuration(booking.duration)}</div>
                      </div>
                      <div>
                        <div className="mobile-detail-label">Total Price</div>
                        <div className="mobile-detail-value price">{formatPrice(booking.totalPrice)}</div>
                      </div>
                      <div>
                        <div className="mobile-detail-label">Location</div>
                        <div className="mobile-detail-value">{formatServiceLocation(booking.serviceLocation)}</div>
                      </div>
                      <div>
                        <div className="mobile-detail-label">Payment</div>
                        <div className="mobile-detail-value">
                          <span 
                            className="mobile-status"
                            style={{
                              backgroundColor: paymentStyle.bg,
                              color: paymentStyle.color,
                              borderColor: paymentStyle.border
                            }}
                          >
                            {booking.paymentStatus}
                          </span>
                        </div>
                      </div>
                      <div>
                        <div className="mobile-detail-label">Payout</div>
                        <div className="mobile-detail-value">
                          <span 
                            className="mobile-status"
                            style={{
                              backgroundColor: payoutStyle.bg,
                              color: payoutStyle.color,
                              borderColor: payoutStyle.border
                            }}
                          >
                            {booking.payoutStatus?.status === 'processed' ? 'paid' : booking.payoutStatus?.status}
                          </span>
                        </div>
                      </div>
                      <div>
                        <div className="mobile-detail-label">Status</div>
                        <div className="mobile-detail-value">
                          <span 
                            className="mobile-status"
                            style={{
                              backgroundColor: statusStyle.bg,
                              color: statusStyle.color,
                              borderColor: statusStyle.border,
                              cursor: booking.assignedProvider ? 'pointer' : 'default'
                            }}
                            onClick={() => booking.assignedProvider && handleViewProvider(booking)}
                          >
                            {booking.status === 'completed' 
                              ? 'completed' 
                              : booking.assignedProvider 
                                ? 'ASSIGNED' 
                                : booking.status}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="mobile-actions-container">
                      <button 
                        onClick={() => handleView(booking)}
                        className="mobile-action-btn mobile-view-button"
                        title="View Details"
                      >
                        View Details
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>

      {pagination.totalPages > 1 && (
        <div className="pagination">
          <button 
            onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
            disabled={!pagination.hasPrevPage}
            className="pagination-button"
          >
            Previous
          </button>
          <span className="pagination-info">
            Page {pagination.currentPage} of {pagination.totalPages}
          </span>
          <button 
            onClick={() => setCurrentPage(prev => Math.min(pagination.totalPages, prev + 1))}
            disabled={!pagination.hasNextPage}
            className="pagination-button"
          >
            Next
          </button>
        </div>
      )}

      {viewModal.isOpen && (
        <div className="modal-overlay" onClick={handleCloseModals}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">Booking Details</h3>
              <button onClick={handleCloseModals} className="close-button">
                <X size={20} />
              </button>
            </div>

            <div className="modal-body">
              <div className="details-grid">
                <div className="detail-section">
                  <h4 className="section-title">
                    <Calendar size={16} />
                    Booking Information
                  </h4>
                  <div className="detail-row">
                    <span className="detail-label">Booking ID:</span>
                    <span className="detail-value">{viewModal.booking?.bookingId}</span>
                  </div>
                  <div className="detail-row">
                    <span className="detail-label">Date:</span>
                    <span className="detail-value">{formatBookingDate(viewModal.booking?.bookingDate)}</span>
                  </div>
                  <div className="detail-row">
                    <span className="detail-label">Time:</span>
                    <span className="detail-value">
                      {viewModal.booking?.timeSlot.startTime} - {viewModal.booking?.timeSlot.endTime}
                    </span>
                  </div>
                  <div className="detail-row">
                    <span className="detail-label">Duration:</span>
                    <span className="detail-value">{formatDuration(viewModal.booking?.duration)}</span>
                  </div>
                </div>

                <div className="detail-section">
                  <h4 className="section-title">
                    <MapPin size={16} />
                    Service Location
                  </h4>
                  <div className="detail-row">
                    <span className="detail-label">Location:</span>
                    <span className="detail-value">{formatServiceLocation(viewModal.booking?.serviceLocation)}</span>
                  </div>
                </div>

                <div className="detail-section">
                  <h4 className="section-title">
                    <User size={16} />
                    Customer Details
                  </h4>
                  <div className="detail-row">
                    <span className="detail-label">Name:</span>
                    <span className="detail-value">{viewModal.booking?.customerDetails.name}</span>
                  </div>
                  <div className="detail-row">
                    <span className="detail-label">Email:</span>
                    <span className="detail-value">{viewModal.booking?.customerDetails.email}</span>
                  </div>
                  <div className="detail-row">
                    <span className="detail-label">Phone:</span>
                    <span className="detail-value">{viewModal.booking?.customerDetails.phone}</span>
                  </div>
                </div>

                <div className="detail-section">
                  <h4 className="section-title">
                    <CreditCard size={16} />
                    Payment & Service
                  </h4>
                  <div className="detail-row">
                    <span className="detail-label">Service:</span>
                    <span className="detail-value">
                      {viewModal.booking?.service ? viewModal.booking.service.name : 'Service Deleted'}
                    </span>
                  </div>
                  <div className="detail-row">
                    <span className="detail-label">Total Price:</span>
                    <span className="detail-value">{formatPrice(viewModal.booking?.totalPrice)}</span>
                  </div>
                  <div className="detail-row">
                    <span className="detail-label">Payment Method:</span>
                    <span className="detail-value">{viewModal.booking?.paymentMethod}</span>
                  </div>
                  <div className="detail-row">
                    <span className="detail-label">Payout Status:</span>
                    <span className="detail-value">{viewModal.booking?.payoutStatus?.status === 'processed' ? 'paid' : viewModal.booking?.payoutStatus?.status}</span>
                  </div>
                  {viewModal.booking?.metadata?.paypalOrderId && (
                    <div className="detail-row">
                      <span className="detail-label">PayPal Order ID:</span>
                      <span className="detail-value">{viewModal.booking.metadata.paypalOrderId}</span>
                    </div>
                  )}
                </div>

                {viewModal.booking?.assignedProvider && (
                  <div className="detail-section">
                    <h4 className="section-title">
                      <UserPlus size={16} />
                      Assigned Chore Helper
                    </h4>
                    <div className="detail-row">
                      <span className="detail-label">Chore Helper Name:</span>
                      <span className="detail-value">{viewModal.booking.assignedProvider.businessName}</span>
                    </div>
                    <div className="detail-row">
                      <span className="detail-label">Email:</span>
                      <span className="detail-value">{viewModal.booking.assignedProvider.email}</span>
                    </div>
                    <div className="detail-row">
                      <span className="detail-label">Phone:</span>
                      <span className="detail-value">{viewModal.booking.assignedProvider.phone}</span>
                    </div>
                  </div>
                )}

                {viewModal.booking?.reassignmentInfo && (
                  <div className="detail-section">
                    <h4 className="section-title">
                      <RefreshCw size={16} />
                      Reassignment Information
                    </h4>
                    <div className="detail-row">
                      <span className="detail-label">Reassignment Count:</span>
                      <span className="detail-value">{viewModal.booking.reassignmentInfo.reassignmentCount}</span>
                    </div>
                    <div className="detail-row">
                      <span className="detail-label">Last Reassigned:</span>
                      <span className="detail-value">{formatDateTime(viewModal.booking.reassignmentInfo.reassignedAt)}</span>
                    </div>
                  </div>
                )}

                {viewModal.booking?.specialRequests && (
                  <div className="detail-section">
                    <h4 className="section-title">Special Requests</h4>
                    <p className="special-requests">{viewModal.booking.specialRequests}</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {editModal.isOpen && (
        <div className="modal-overlay" onClick={handleCloseModals}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">Edit Booking</h3>
              <button onClick={handleCloseModals} className="close-button">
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
                <label className="label">Booking Status</label>
                <select
                  value={editModal.booking?.status || ''}
                  onChange={(e) => handleInputChange('status', e.target.value)}
                  className="select"
                >
                  <option value="pending">Pending</option>
                  <option value="confirmed">Confirmed</option>
                  <option value="completed">Completed</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>

              <div className="form-group">
                <label className="label">Payment Status</label>
                <select
                  value={editModal.booking?.paymentStatus || ''}
                  onChange={(e) => handleInputChange('paymentStatus', e.target.value)}
                  className="select"
                >
                  <option value="pending">Pending</option>
                  <option value="paid">Paid</option>
                  <option value="failed">Failed</option>
                </select>
              </div>

              <div className="form-group">
                <label className="label">Special Requests</label>
                <textarea
                  value={editModal.booking?.specialRequests || ''}
                  onChange={(e) => handleInputChange('specialRequests', e.target.value)}
                  className="textarea"
                  placeholder="Enter special requests or notes"
                  rows="3"
                />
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
                onClick={handleUpdateBooking}
                className="save-button"
                disabled={editLoading}
              >
                {editLoading ? (
                  'Updating...'
                ) : (
                  <>
                    <Save size={16} />
                    Update Booking
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {assignModal.isOpen && (
        <div className="modal-overlay" onClick={handleCloseModals}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">Assign Provider</h3>
              <button onClick={handleCloseModals} className="close-button">
                <X size={20} />
              </button>
            </div>

            <div className="modal-body">
              {assignError && (
                <div className="modal-error">
                  {assignError}
                </div>
              )}

              <div className="form-group">
                <label className="label">Select Provider</label>
                <select
                  onChange={(e) => handleAssignProvider(e.target.value)}
                  className="select"
                  disabled={assignLoading}
                >
                  <option value="">Select a provider</option>
                  {assignModal.booking?.availableProviders.map(provider => (
                    <option key={provider._id} value={provider._id}>
                      {provider.businessName} ({provider.email})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="modal-footer">
              <button 
                onClick={handleCloseModals}
                className="cancel-button"
                disabled={assignLoading}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {reassignModal.isOpen && (
        <div className="modal-overlay" onClick={handleCloseModals}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">Reassign Provider</h3>
              <button onClick={handleCloseModals} className="close-button">
                <X size={20} />
              </button>
            </div>

            <div className="modal-body">
              {reassignError && (
                <div className="modal-error">
                  {reassignError}
                </div>
              )}

              <div className="form-group">
                <label className="label">Current Provider</label>
                <div className="detail-value">
                  {reassignModal.booking?.assignedProvider?.businessName} ({reassignModal.booking?.assignedProvider?.email})
                </div>
              </div>

              <div className="form-group">
                <label className="label">Select New Provider</label>
                <select
                  onChange={(e) => handleReassignProvider(e.target.value)}
                  className="select"
                  disabled={reassignLoading}
                >
                  <option value="">Select a new provider</option>
                  {reassignModal.booking?.availableProviders
                    .filter(provider => provider._id !== reassignModal.booking?.assignedProvider?._id)
                    .map(provider => (
                      <option key={provider._id} value={provider._id}>
                        {provider.businessName} ({provider.email})
                      </option>
                    ))}
                </select>
              </div>
            </div>

            <div className="modal-footer">
              <button 
                onClick={handleCloseModals}
                className="cancel-button"
                disabled={reassignLoading}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {providerModal.isOpen && (
        <div className="modal-overlay" onClick={handleCloseModals}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">Assigned Provider Details</h3>
              <button onClick={handleCloseModals} className="close-button">
                <X size={20} />
              </button>
            </div>

            <div className="modal-body">
              <div className="detail-section">
                <h4 className="section-title">
                  <UserPlus size={16} />
                  Provider Information
                </h4>
                <div className="detail-row">
                  <span className="detail-label">Chore Helper Name:</span>
                  <span className="detail-value">{providerModal.booking?.assignedProvider?.businessName}</span>
                </div>
                <div className="detail-row">
                  <span className="detail-label">Email:</span>
                  <span className="detail-value">{providerModal.booking?.assignedProvider?.email}</span>
                </div>
                <div className="detail-row">
                  <span className="detail-label">Phone:</span>
                  <span className="detail-value">{providerModal.booking?.assignedProvider?.phone}</span>
                </div>
              </div>

              {providerModal.booking?.reassignmentInfo && (
                <div className="detail-section">
                  <h4 className="section-title">
                    <RefreshCw size={16} />
                    Reassignment Information
                  </h4>
                  <div className="detail-row">
                    <span className="detail-label">Reassignment Count:</span>
                    <span className="detail-value">{providerModal.booking.reassignmentInfo.reassignmentCount}</span>
                  </div>
                  <div className="detail-row">
                    <span className="detail-label">Last Reassigned:</span>
                    <span className="detail-value">{formatDateTime(providerModal.booking.reassignmentInfo.reassignedAt)}</span>
                  </div>
                </div>
              )}
            </div>

            <div className="modal-footer">
              <button 
                onClick={handleCloseModals}
                className="cancel-button"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {deleteModal.isOpen && (
        <div className="modal-overlay" onClick={handleCloseModals}>
          <div className="delete-modal-container" onClick={(e) => e.stopPropagation()}>
            <div className="delete-modal-header">
              <h3 className="delete-modal-title">Delete Booking</h3>
              <button 
                onClick={handleCloseModals}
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
                  Are you sure you want to delete booking <strong>"{deleteModal.booking?.bookingId}"</strong>?
                </p>
                <p className="delete-warning-text">
                  This action cannot be undone and will permanently remove all booking data.
                </p>
              </div>
            </div>

            <div className="delete-modal-footer">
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
                {deleteLoading ? 'Deleting...' : 'Delete Booking'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminBookingsTable;