import React, { useState, useEffect } from 'react';
import { FaStar } from 'react-icons/fa';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import { Link } from 'react-router-dom';

// Create axios instance with default config
const api = axios.create({
  baseURL: 'http://localhost:4000',
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  }
});

const Reviews = () => {
  const [newReview, setNewReview] = useState({
    ratings: 0,
    review: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [reviews, setReviews] = useState([]);
  const [hoveredRating, setHoveredRating] = useState(0);

  useEffect(() => {
    fetchReviews();
  }, []);

  const fetchReviews = async () => {
    try {
      const response = await api.get('/api/v1/reviews/all');
      if (response.data.statuscode === 200) {
        // Get only the first 10 reviews for the main page
        setReviews(response.data.data.slice(0, 10));
      }
    } catch (error) {
      console.error('Failed to fetch reviews:', error);
      toast.error('Failed to load reviews');
    }
  };

  const renderStars = (rating, interactive = false) => {
    return [...Array(5)].map((_, index) => {
      const ratingValue = index + 1;
      return (
        <FaStar
          key={index}
          className={`${
            ratingValue <= (hoveredRating || rating) ? 'text-yellow-400' : 'text-gray-600'
          } text-xl ${interactive ? 'cursor-pointer hover:text-yellow-300' : ''}`}
          onClick={interactive ? () => setNewReview({ ...newReview, ratings: ratingValue }) : undefined}
          onMouseEnter={interactive ? () => setHoveredRating(ratingValue) : undefined}
          onMouseLeave={interactive ? () => setHoveredRating(0) : undefined}
        />
      );
    });
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (newReview.ratings === 0) {
      toast.error('Please select a rating');
      return;
    }

    setIsSubmitting(true);
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        toast.error('Please login to submit a review');
        return;
      }

      const response = await api.post('/api/v1/reviews/add', 
        {
          ratings: newReview.ratings,
          review: newReview.review
        },
        {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        }
      );

      if (response.data.statuscode === 201) {
        toast.success(response.data.message);
        // Add the new review to the reviews list
        setReviews(prevReviews => [response.data.data, ...prevReviews].slice(0, 10));
        // Reset form
        setNewReview({ ratings: 0, review: '' });
        setHoveredRating(0);
      }
    } catch (error) {
      console.error('Review submission error:', error);
      toast.error(error.response?.data?.message || 'Failed to submit review');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-black py-20 px-4">
      <div className="max-w-5xl mx-auto">
        <div className="flex justify-between items-center mb-12">
          <h2 className="text-5xl font-bold text-white">
            Customer Reviews
          </h2>
          <Link 
            to="/all-reviews"
            className="bg-purple-600 hover:bg-purple-700 text-white px-6 py-3 rounded-lg transition duration-300"
          >
            View All Reviews
          </Link>
        </div>

        <div className="space-y-6 mb-12">
          {reviews.map((review) => (
            <div
              key={review._id}
              className="border border-gray-800 rounded-3xl p-8 backdrop-blur-sm bg-black/30"
            >
              <div className="flex items-start gap-4">
                <div className="w-16 h-16 rounded-full overflow-hidden bg-gray-700 flex-shrink-0">
                  <img
                    src={`http://localhost:4000/${review.user.profile}`}
                    alt={review.user.fullname}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.target.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTAwIiBoZWlnaHQ9IjEwMCIgdmlld0JveD0iMCAwIDEwMCAxMDAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PHJlY3Qgd2lkdGg9IjEwMCIgaGVpZ2h0PSIxMDAiIGZpbGw9IiM0QjU1NjMiLz48dGV4dCB4PSI1MCIgeT0iNTAiIGRvbWluYW50LWJhc2VsaW5lPSJtaWRkbGUiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGZpbGw9IiNGRkZGRkYiIGZvbnQtc2l6ZT0iNDBweCI+VTwvdGV4dD48L3N2Zz4=';
                    }}
                  />
                </div>
                <div className="flex-1">
                  <h3 className="text-2xl font-bold text-white mb-2">
                    {review.user.fullname}
                  </h3>
                  <div className="flex gap-1 mb-3">
                    {renderStars(review.ratings)}
                  </div>
                  <p className="text-gray-400 text-lg">
                    {review.review}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="border border-gray-800 rounded-3xl p-8 backdrop-blur-sm bg-black/30">
          <h3 className="text-3xl font-bold text-white mb-8">
            Write a Review
          </h3>

          <form onSubmit={handleSubmitReview}>
            <div className="mb-6">
              <label className="block text-white mb-2">Rating</label>
              <div className="flex gap-2">
                {renderStars(newReview.ratings, true)}
              </div>
              <p className="text-gray-400 mt-2">
                {newReview.ratings === 0 ? 'Select a rating' : `${newReview.ratings} ${newReview.ratings === 1 ? 'star' : 'stars'}`}
              </p>
            </div>

            <div className="mb-6">
              <label className="block text-white mb-2">Your Review</label>
              <textarea
                value={newReview.review}
                onChange={(e) => setNewReview({ ...newReview, review: e.target.value })}
                placeholder="Share your experience..."
                rows="6"
                className="w-full px-4 py-3 rounded-lg bg-gray-900 border border-gray-700 text-gray-300 focus:outline-none focus:border-purple-500 placeholder-gray-500 resize-none"
                required
              />
            </div>

            <button
              type="submit"
              className="bg-purple-600 hover:bg-purple-700 text-white px-8 py-3 rounded-lg font-semibold transition duration-300 disabled:opacity-50"
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Submitting...' : 'Submit Review'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Reviews; 