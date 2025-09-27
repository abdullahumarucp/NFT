import React, { useState } from "react";
import { motion } from "framer-motion";
import axios from "axios";
import { toast } from "react-hot-toast";

// Create axios instance with default config
const api = axios.create({
  baseURL: "http://localhost:4000",
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

// Animation variants
const fieldVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5 } },
};

const Contact = () => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });
  const [isLoading, setIsLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prevState) => ({
      ...prevState,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const response = await api.post("/api/v1/contact/create", formData);
      if (response.data.statuscode === 201) {
        toast.success(response.data.message);
        setFormData({
          name: "",
          email: "",
          subject: "",
          message: "",
        });
      }
    } catch (error) {
      console.error("Contact submission error:", error);
      toast.error(error.response?.data?.message || "Failed to send message");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <motion.div
      className="bg-black py-20 px-4"
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.3 }}
    >
      <div className="max-w-3xl mx-auto">
        <motion.div
          className="border border-gray-700 rounded-2xl p-8 backdrop-blur-sm bg-black/30 shadow-lg"
          initial={{ opacity: 0, y: 50 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          <h2 className="text-4xl font-extrabold text-white text-center mb-12">
            Contact Us
          </h2>
          <form onSubmit={handleSubmit} className="space-y-6">
            <motion.div variants={fieldVariants}>
              <label
                htmlFor="name"
                className="block text-white mb-2 text-lg font-medium"
              >
                Name
              </label>
              <input
                type="text"
                id="name"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="Your name"
                className="w-full px-4 py-3 rounded-lg bg-gray-900 border border-gray-600 text-gray-300 focus:outline-none focus:border-purple-500 placeholder-gray-500 transition-all duration-300"
                required
                disabled={isLoading}
              />
            </motion.div>
            <motion.div variants={fieldVariants}>
              <label
                htmlFor="email"
                className="block text-white mb-2 text-lg font-medium"
              >
                Email
              </label>
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="Your email"
                className="w-full px-4 py-3 rounded-lg bg-gray-900 border border-gray-600 text-gray-300 focus:outline-none focus:border-purple-500 placeholder-gray-500 transition-all duration-300"
                required
                disabled={isLoading}
              />
            </motion.div>
            <motion.div variants={fieldVariants}>
              <label
                htmlFor="subject"
                className="block text-white mb-2 text-lg font-medium"
              >
                Subject
              </label>
              <input
                type="text"
                id="subject"
                name="subject"
                value={formData.subject}
                onChange={handleChange}
                placeholder="Message subject"
                className="w-full px-4 py-3 rounded-lg bg-gray-900 border border-gray-600 text-gray-300 focus:outline-none focus:border-purple-500 placeholder-gray-500 transition-all duration-300"
                required
                disabled={isLoading}
              />
            </motion.div>
            <motion.div variants={fieldVariants}>
              <label
                htmlFor="message"
                className="block text-white mb-2 text-lg font-medium"
              >
                Message
              </label>
              <textarea
                id="message"
                name="message"
                value={formData.message}
                onChange={handleChange}
                placeholder="Your message"
                rows="6"
                className="w-full px-4 py-3 rounded-lg bg-gray-900 border border-gray-600 text-gray-300 focus:outline-none focus:border-purple-500 placeholder-gray-500 resize-none transition-all duration-300"
                required
                disabled={isLoading}
              />
            </motion.div>
            <motion.button
              type="submit"
              className="w-full bg-purple-600 hover:bg-purple-700 text-white py-3 rounded-full font-semibold transition-all duration-300 transform hover:scale-105 disabled:opacity-50"
              disabled={isLoading}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              {isLoading ? "Sending..." : "Send Message"}
            </motion.button>
          </form>
        </motion.div>
      </div>
    </motion.div>
  );
};

export default Contact;
