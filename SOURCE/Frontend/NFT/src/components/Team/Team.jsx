import React from "react";
import { motion } from "framer-motion";
import Slider from "react-slick";
import muhammadImg from "../../assets/muhammad.png";
import faizaImg from "../../assets/muhammad.png";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";

// Animation variants
const cardVariants = {
  hidden: { opacity: 0, scale: 0.9 },
  visible: { opacity: 1, scale: 1, transition: { duration: 0.5 } },
};

const Team = () => {
  const teamMembers = [
    {
      id: 1,
      name: "Muhammad Zain",
      role: "CEO & Founder",
      description:
        "Leading the vision of TokenTrade Hub with over 15 years in blockchain technology.",
      image: muhammadImg,
      nameColor: "text-gold-500",
    },
    {
      id: 2,
      name: "Faiza Jaan",
      role: "CTO",
      description:
        "Pioneering our technical innovations with expertise in smart contracts and NFT standards.",
      image: faizaImg,
      nameColor: "text-gold-500",
    },
  ];

  // Slider settings
  const settings = {
    dots: true,
    infinite: true,
    speed: 500,
    slidesToShow: 2,
    slidesToScroll: 1,
    autoplay: true,
    autoplaySpeed: 3000,
    responsive: [
      {
        breakpoint: 1024,
        settings: {
          slidesToShow: 1,
          slidesToScroll: 1,
        },
      },
      {
        breakpoint: 640,
        settings: {
          slidesToShow: 1,
          slidesToScroll: 1,
        },
      },
    ],
  };

  return (
    <motion.div
      className="bg-black py-20 px-4"
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.3 }}
    >
      <div className="max-w-7xl mx-auto">
        <motion.h2
          className="text-4xl sm:text-5xl font-extrabold text-white text-center mb-16"
          initial={{ opacity: 0, y: 50 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          Our Team
        </motion.h2>
        <Slider {...settings}>
          {teamMembers.map((member) => (
            <motion.div
              key={member.id}
              className="px-4"
              variants={cardVariants}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
            >
              <div className="border border-gray-700 rounded-2xl p-8 bg-black/30 backdrop-blur-sm shadow-lg hover:shadow-xl transition-all duration-300">
                <div className="w-48 h-48 rounded-full overflow-hidden mb-6 mx-auto">
                  <img
                    src={member.image}
                    alt={member.name}
                    className="w-full h-full object-cover"
                  />
                </div>
                <h3
                  className={`text-2xl font-bold ${member.nameColor} mb-2 text-center`}
                >
                  {member.name}
                </h3>
                <p className="text-cyan-400 text-lg font-semibold mb-4 text-center">
                  {member.role}
                </p>
                <p className="text-gray-300 text-center text-base">
                  {member.description}
                </p>
              </div>
            </motion.div>
          ))}
        </Slider>
      </div>
    </motion.div>
  );
};

export default Team;
