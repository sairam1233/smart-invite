"use client";

import React, { useEffect, useRef } from "react";
import { useScroll, motion, useTransform } from "framer-motion";

export default function ScrollVideoBackground() {
  const { scrollYProgress } = useScroll();
  
  // For the placeholder, since we don't have an image sequence, 
  // we will use a looping CSS/Video background that parallax scrolls.
  // When the user has the image sequence, this component can be updated to draw to canvas.
  
  const yPos = useTransform(scrollYProgress, [0, 1], ["0%", "50%"]);
  
  const placeholderVideo = "https://cdn.pixabay.com/video/2022/04/11/113619-698305018_large.mp4"; // Abstract elegant background

  return (
    <motion.div 
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        width: "100%",
        height: "120vh", // Extra height for parallax
        zIndex: -1,
        y: yPos
      }}
    >
      <video
        autoPlay
        loop
        muted
        playsInline
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          opacity: 0.6
        }}
      >
        <source src={placeholderVideo} type="video/mp4" />
      </video>
      <div 
        style={{
          position: "absolute",
          inset: 0,
          background: "linear-gradient(to bottom, rgba(0,0,0,0.3), rgba(0,0,0,0.8))"
        }}
      />
    </motion.div>
  );
}
