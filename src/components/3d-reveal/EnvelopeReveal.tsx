"use client";

import React, { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";

interface EnvelopeRevealProps {
  children: React.ReactNode;
}

export default function EnvelopeReveal({ children }: EnvelopeRevealProps) {
  const [stage, setStage] = useState<"cover" | "opening" | "inside">("cover");
  const videoRef = useRef<HTMLVideoElement>(null);

  // Placeholder URLs (Will be replaced by user's generated videos)
  const placeholderPhoto = "https://images.unsplash.com/photo-1607198889154-1fc64b4c1074?q=80&w=2070&auto=format&fit=crop"; 
  const placeholderVideo = "https://cdn.pixabay.com/video/2021/04/09/70659-536098068_large.mp4"; // Golden dust transition

  const handleOpenClick = () => {
    setStage("opening");
    if (videoRef.current) {
      videoRef.current.play();
    }
  };

  const handleVideoEnded = () => {
    setStage("inside");
    // Unlock body scroll once inside
    document.body.style.overflow = "auto";
  };

  useEffect(() => {
    // Lock scroll initially
    if (stage !== "inside") {
      document.body.style.overflow = "hidden";
    }
    return () => {
      document.body.style.overflow = "auto";
    };
  }, [stage]);

  return (
    <>
      <AnimatePresence>
        {stage !== "inside" && (
          <motion.div
            initial={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 2 }} // Dive into the envelope
            transition={{ duration: 1.5, ease: "easeInOut" }}
            style={{
              position: "fixed",
              top: 0,
              left: 0,
              width: "100%",
              height: "100vh",
              zIndex: 50,
              backgroundColor: "#111",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              overflow: "hidden"
            }}
          >
            {/* Cover Stage */}
            {stage === "cover" && (
              <div 
                style={{ 
                  position: "absolute", inset: 0, 
                  backgroundImage: `url(${placeholderPhoto})`,
                  backgroundSize: "cover",
                  backgroundPosition: "center",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  cursor: "pointer"
                }}
                onClick={handleOpenClick}
              >
                <motion.div 
                  initial={{ opacity: 0.5, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1.1 }}
                  transition={{ repeat: Infinity, duration: 1.5, repeatType: "reverse" }}
                  style={{
                    backgroundColor: "rgba(255, 255, 255, 0.2)",
                    backdropFilter: "blur(10px)",
                    padding: "20px 40px",
                    borderRadius: "30px",
                    color: "white",
                    fontSize: "24px",
                    fontWeight: "bold",
                    border: "1px solid rgba(255,255,255,0.4)",
                    textShadow: "0px 2px 4px rgba(0,0,0,0.5)"
                  }}
                >
                  Tap to Open
                </motion.div>
              </div>
            )}

            {/* Opening Stage (Video) */}
            <video
              ref={videoRef}
              src={placeholderVideo}
              muted
              playsInline
              onEnded={handleVideoEnded}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                display: stage === "opening" ? "block" : "none"
              }}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* The content revealed after opening */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: stage === "inside" ? 1 : 0 }}
        transition={{ duration: 1, delay: 0.5 }}
      >
        {children}
      </motion.div>
    </>
  );
}
