import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const CreateNFT = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    price: '',
    royalty: '',
    category: 'art',
    file: null,
    previewUrl: null
  });

  const categories = [
    { value: 'art', label: 'Art' },
    { value: 'music', label: 'Music' },
    { value: 'photography', label: 'Photography' },
    { value: 'sports', label: 'Sports' },
    { value: 'collectibles', label: 'Collectibles' },
    { value: 'gaming', label: 'Gaming' },
  ];

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setFormData(prev => ({
        ...prev,
        file: file,
        previewUrl: URL.createObjectURL(file)
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    // Handle NFT creation logic here
    console.log('Creating NFT:', formData);
    // After successful creation, navigate to the NFT detail page
    // navigate(`/nft/${newNftId}`);
  };

  return (
    <div className="min-h-screen bg-black py-20 px-4">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold text-white mb-8">Create New NFT</h1>

        <div className="bg-gray-900 rounded-3xl p-8 backdrop-blur-sm border border-gray-800">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Image Upload Section */}
            <div className="space-y-2">
              <label className="block text-white text-sm font-medium mb-2">
                Upload File
              </label>
              <div className="border-2 border-dashed border-gray-700 rounded-xl p-6 text-center">
                {formData.previewUrl ? (
                  <div className="relative">
                    <img
                      src={formData.previewUrl}
                      alt="Preview"
                      className="max-h-64 mx-auto rounded-lg"
                    />
                    <button
                      type="button"
                      onClick={() => setFormData(prev => ({ ...prev, file: null, previewUrl: null }))}
                      className="absolute top-2 right-2 bg-red-500 text-white p-2 rounded-full hover:bg-red-600"
                    >
                      ×
                    </button>
                  </div>
                ) : (
                  <div>
                    <input
                      type="file"
                      onChange={handleFileChange}
                      accept="image/*,video/*,audio/*"
                      className="hidden"
                      id="file-upload"
                    />
                    <label
                      htmlFor="file-upload"
                      className="cursor-pointer text-gray-400 hover:text-white"
                    >
                      <div className="space-y-2">
                        <div className="mx-auto w-12 h-12 border-2 border-gray-600 rounded-full flex items-center justify-center">
                          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
                          </svg>
                        </div>
                        <p>Click to upload or drag and drop</p>
                        <p className="text-sm">Max size: 100MB</p>
                      </div>
                    </label>
                  </div>
                )}
              </div>
            </div>

            {/* Title */}
            <div>
              <label className="block text-white text-sm font-medium mb-2">
                Title
              </label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleChange}
                className="w-full px-4 py-2 bg-gray-800 rounded-lg border border-gray-700 text-white focus:outline-none focus:border-purple-500"
                placeholder="Enter NFT title"
                required
              />
            </div>

            {/* Description */}
            <div>
              <label className="block text-white text-sm font-medium mb-2">
                Description
              </label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                rows="4"
                className="w-full px-4 py-2 bg-gray-800 rounded-lg border border-gray-700 text-white focus:outline-none focus:border-purple-500"
                placeholder="Describe your NFT"
                required
              />
            </div>

            {/* Price and Royalty */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-white text-sm font-medium mb-2">
                  Price (ETH)
                </label>
                <input
                  type="number"
                  name="price"
                  value={formData.price}
                  onChange={handleChange}
                  step="0.001"
                  min="0"
                  className="w-full px-4 py-2 bg-gray-800 rounded-lg border border-gray-700 text-white focus:outline-none focus:border-purple-500"
                  placeholder="0.00"
                  required
                />
              </div>
              <div>
                <label className="block text-white text-sm font-medium mb-2">
                  Royalty (%)
                </label>
                <input
                  type="number"
                  name="royalty"
                  value={formData.royalty}
                  onChange={handleChange}
                  min="0"
                  max="50"
                  className="w-full px-4 py-2 bg-gray-800 rounded-lg border border-gray-700 text-white focus:outline-none focus:border-purple-500"
                  placeholder="0"
                  required
                />
              </div>
            </div>

            {/* Category */}
            <div>
              <label className="block text-white text-sm font-medium mb-2">
                Category
              </label>
              <select
                name="category"
                value={formData.category}
                onChange={handleChange}
                className="w-full px-4 py-2 bg-gray-800 rounded-lg border border-gray-700 text-white focus:outline-none focus:border-purple-500"
                required
              >
                {categories.map(category => (
                  <option key={category.value} value={category.value}>
                    {category.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Submit Button */}
            <div className="flex justify-end space-x-4">
              <button
                type="button"
                onClick={() => navigate('/')}
                className="px-6 py-2 border border-gray-700 rounded-lg text-white hover:bg-gray-800"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-6 py-2 bg-purple-600 rounded-lg text-white hover:bg-purple-700"
              >
                Create NFT
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default CreateNFT; 