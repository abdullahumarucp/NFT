import React from "react";
import { motion } from "framer-motion";

// Animation variants
const sectionVariants = {
  hidden: { opacity: 0, y: 50 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.8, ease: "easeOut", staggerChildren: 0.2 },
  },
};

const childVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6 } },
};

const About = () => {
  return (
    <motion.div
      className="bg-black py-20 px-4"
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.3 }}
      variants={sectionVariants}
    >
      <div className="max-w-6xl mx-auto text-center">
        <motion.h2
          className="text-4xl sm:text-5xl font-extrabold text-white mb-8"
          variants={childVariants}
        >
          About TokenTrade Hub
        </motion.h2>
        <motion.p
          className="text-gray-300 text-lg sm:text-xl mb-12 leading-relaxed max-w-3xl mx-auto"
          variants={childVariants}
        >
          TokenTrade Hub is a premier NFT marketplace where creators and
          collectors come together to discover, trade, and own unique digital
          assets.
        </motion.p>
        <motion.h3
          className="text-3xl sm:text-4xl font-bold text-white mb-8"
          variants={childVariants}
        >
          Our Mission
        </motion.h3>
        <motion.div
          className="border border-gray-700 rounded-2xl p-8 backdrop-blur-sm bg-black/30 shadow-lg"
          variants={childVariants}
        >
          <p className="text-gray-300 text-lg sm:text-xl leading-relaxed">
            To create a seamless and secure platform for NFT trading, empowering
            artists and collectors in the digital age while maintaining the
            highest standards of transparency and innovation.
          </p>
        </motion.div>
      </div>
    </motion.div>
  );
};

export default About;
