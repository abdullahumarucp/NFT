import React from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar/Navbar';

const Cancel = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-black">
      <Navbar />
      <div className="pt-24 px-4 pb-12">
        <div className="max-w-6xl mx-auto">
          <div className="bg-gray-900 rounded-2xl p-8 border border-gray-800">
            <h1 className="text-4xl font-bold text-white mb-6">Payment Canceled</h1>
            <p className="text-gray-400 text-lg mb-6">
              Your payment was not completed. This could be due to canceling the payment or an issue during the checkout process.
            </p>
            <div className="flex gap-4">
              <button
                onClick={() => navigate('/coin-purchase')}
                className="bg-purple-600 hover:bg-purple-700 text-white py-3 px-6 rounded-lg font-semibold transition duration-300"
              >
                Retry Purchase
              </button>
              <button
                onClick={() => navigate('/')}
                className="bg-gray-700 hover:bg-gray-600 text-white py-3 px-6 rounded-lg font-semibold transition duration-300"
              >
                Back to Home
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Cancel;