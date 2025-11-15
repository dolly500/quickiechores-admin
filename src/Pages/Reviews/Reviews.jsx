import { useState, useEffect } from 'react';
import baseUrl from '../../../server';

const Reviews = () => {
  const [reviews, setReviews] = useState([]);
  const [pagination, setPagination] = useState({});
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);

  const fetchReviews = async (page = 1) => {
    try {
      setLoading(true);
      const response = await fetch(`${baseUrl}/api/booking/admin/reviews?page=${page}`);
      const data = await response.json();
      if (data.success) {
        setReviews(data.data);
        setPagination(data.pagination);
        setStats(data.stats);
      } else {
        setError('Failed to fetch reviews');
      }
    } catch (err) {
      setError('Error fetching reviews');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReviews(currentPage);
  }, [currentPage]);

  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= pagination.totalPages) {
      setCurrentPage(newPage);
    }
  };

  const StarRating = ({ rating }) => {
    return (
      <div className="star-rating">
        {[...Array(5)].map((_, index) => (
          <span key={index} className={index < rating ? 'star filled' : 'star'}>
            ★
          </span>
        ))}
      </div>
    );
  };

  return (
    <div className="reviews-container">
      {loading && <p className="loading">Loading...</p>}
      {error && <p className="error">{error}</p>}
      {!loading && !error && (
        <>
          <div className="stats">
            <p>Average Rating: {stats.pending?.averageRating || 0}/5</p>
          </div>
          <div className="reviews-list">
            {reviews.length > 0 ? (
              reviews.map((review) => (
                <div key={review._id} className="review-card">
                  <StarRating rating={review.rating} />
                  <p className="review-text">{review.review}</p>
                  <p className="date">
                    {new Date(review.createdAt).toLocaleDateString()}
                  </p>
                </div>
              ))
            ) : (
              <p>No reviews available.</p>
            )}
          </div>
          <div className="pagination">
            <button
              onClick={() => handlePageChange(currentPage - 1)}
              disabled={!pagination.hasPrevPage}
            >
              Previous
            </button>
            <span>
              Page {pagination.currentPage} of {pagination.totalPages}
            </span>
            <button
              onClick={() => handlePageChange(currentPage + 1)}
              disabled={!pagination.hasNextPage}
            >
              Next
            </button>
          </div>
        </>
      )}
      <style>
        {`
          .reviews-container {
            max-width: 800px;
            margin: 0 auto;
            padding: 20px;
            font-family: Arial, sans-serif;
          }

          .stats {
            text-align: center;
            margin-bottom: 20px;
          }

          .stats h2 {
            font-size: 24px;
            margin-bottom: 10px;
          }

          .reviews-list {
            display: grid;
            gap: 20px;
          }

          .review-card {
            background: #f9f9f9;
            padding: 20px;
            border-radius: 8px;
            box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
          }

          .review-card h3 {
            margin: 0 0 10px;
            font-size: 18px;
          }

          .star-rating {
            margin: 10px 0;
          }

          .star {
            font-size: 20px;
            color: #ccc;
          }

          .star.filled {
            color: #f4c107;
          }

          .review-text {
            margin: 10px 0;
            font-size: 16px;
          }

          .status {
            font-weight: bold;
            color: #555;
          }

          .date {
            font-size: 14px;
            color: #888;
          }

          .pagination {
            display: flex;
            justify-content: center;
            align-items: center;
            gap: 10px;
            margin-top: 20px;
          }

          .pagination button {
            padding: 10px 20px;
            border: none;
            background: #007bff;
            color: white;
            border-radius: 5px;
            cursor: pointer;
            transition: background 0.3s;
          }

          .pagination button:disabled {
            background: #ccc;
            cursor: not-allowed;
          }

          .pagination button:hover:not(:disabled) {
            background: #0056b3;
          }

          .loading, .error {
            text-align: center;
            font-size: 18px;
            margin: 20px 0;
          }

          @media (max-width: 600px) {
            .reviews-container {
              padding: 10px;
            }

            .stats h2 {
              font-size: 20px;
            }

            .review-card {
              padding: 15px;
            }

            .review-card h3 {
              font-size: 16px;
            }

            .review-text {
              font-size: 14px;
            }

            .pagination button {
              padding: 8px 15px;
              font-size: 14px;
            }
          }
        `}
      </style>
    </div>
  );
};

export default Reviews;