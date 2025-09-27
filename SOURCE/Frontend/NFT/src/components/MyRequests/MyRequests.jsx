import React, { useState, useEffect } from 'react';
import { toast } from 'react-hot-toast';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';
import Navbar from '../Navbar/Navbar';

// Create axios instance with default config
const api = axios.create({
  baseURL: 'http://localhost:4000',
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  }
});

const MyRequests = () => {
  const { user } = useAuth();
  const [requests, setRequests] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchRequests();
  }, []);

  const fetchRequests = async () => {
    try {
      const response = await api.get('/api/v1/coin-purchase/my-requests', {
        withCredentials: true
      });
      if (response.data.statuscode === 200) {
        setRequests(response.data.data);
      }
    } catch (error) {
      console.error('Failed to fetch requests:', error);
      toast.error('Failed to fetch purchase requests');
    } finally {
      setIsLoading(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status.toLowerCase()) {
      case 'approved':
        return 'bg-green-500/20 text-green-500';
      case 'pending':
        return 'bg-yellow-500/20 text-yellow-500';
      case 'rejected':
        return 'bg-red-500/20 text-red-500';
      default:
        return 'bg-gray-500/20 text-gray-500';
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleString();
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-black">
        <Navbar />
        <div className="flex items-center justify-center h-[calc(100vh-80px)]">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-purple-500"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black">
      <Navbar />
      <div className="pt-24 px-4 pb-12">
        <div className="max-w-6xl mx-auto">
          <h1 className="text-4xl font-bold text-white mb-8">My Purchase Requests</h1>
          
          {requests.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-gray-400 text-lg">No purchase requests found</p>
            </div>
          ) : (
            <div className="space-y-6">
              {requests.map((request) => (
                <div key={request._id} className="bg-gray-900 rounded-2xl p-4 border border-gray-800">
                  <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-2 mb-2">
                    <div>
                      <h3 className="text-lg font-bold text-white">{request.coinId.name}</h3>
                      <p className="text-sm text-gray-400">Requested on {formatDate(request.createdAt)}</p>
                    </div>
                    <div className={`px-3 py-1 rounded-full text-sm ${getStatusColor(request.status)}`}>
                      {request.status.charAt(0).toUpperCase() + request.status.slice(1)}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <div>
                        <p className="text-sm text-gray-400">Amount Requested</p>
                        <p className="text-xl font-bold text-purple-500">
                          {request.amount} {request.coinId.name}
                        </p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-400">Amount Sent</p>
                        <p className="text-xl font-bold text-green-500">
                          {request.amountToSend} $
                        </p>
                      </div>
                    </div>

                    <div className="space-y-2">
                      {request.status === 'approved' && (
                        <div>
                          <p className="text-sm text-gray-400">Verified By</p>
                          <p className="text-sm text-white">{request.verifiedBy.email}</p>
                          <p className="text-xs text-gray-400">on {formatDate(request.verifiedAt)}</p>
                        </div>
                      )}
                      {request.adminRemarks && (
                        <div>
                          <p className="text-sm text-gray-400">Admin Remarks</p>
                          <p className="text-sm text-white">{request.adminRemarks}</p>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="mt-4">
                    <img
                      src={`http://localhost:4000/${request.paymentScreenshot}`}
                      alt="Payment Screenshot"
                      className="max-w-[200px] rounded-lg"
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default MyRequests; 