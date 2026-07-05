"use client";

import { motion } from "framer-motion";

/* ─── 1. Easy Customization (Color Theme Cycling) ─── */
export function FeatureCustomizationCard() {
  const themes = [
    { bg: "#F0F9FF", primary: "#0284C7" }, // Blue
    { bg: "#FDF2F8", primary: "#DB2777" }, // Pink
    { bg: "#F0FDF4", primary: "#16A34A" }, // Green
    { bg: "#F0F9FF", primary: "#0284C7" }, // Loop back to blue
  ];

  const swatchScales = [
    [1.3, 1, 1, 1.3],
    [1, 1.3, 1, 1],
    [1, 1, 1.3, 1],
  ];
  
  return (
    <div style={{ position: "relative", width: "100%", height: "100%", background: "#ffffff", overflow: "hidden", display: "flex", alignItems: "center", justifyContent: "center" }}>
      
      {/* Background that smoothly shifts color */}
      <motion.div
        style={{ position: "absolute", inset: 0 }}
        animate={{ backgroundColor: themes.map(t => t.bg) }}
        transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
      />
      
      <div style={{ position: "relative", display: "flex", gap: 20, alignItems: "center", zIndex: 2 }}>
        
        {/* Color Palette Panel */}
        <div style={{ display: "flex", flexDirection: "column", gap: 10, background: "#ffffff", padding: 10, borderRadius: 12, boxShadow: "0 4px 12px rgba(0,0,0,0.04)" }}>
          {themes.slice(0,3).map((t, i) => (
            <motion.div 
              key={i} 
              style={{ width: 14, height: 14, borderRadius: "50%", background: t.primary, border: "2px solid #ffffff", boxShadow: "0 2px 4px rgba(0,0,0,0.1)" }}
              animate={{ scale: swatchScales[i] }}
              transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
            />
          ))}
        </div>
        
        {/* Mini Mockup Card */}
        <motion.div 
          style={{ width: 90, height: 120, background: "#ffffff", borderRadius: 8, boxShadow: "0 10px 25px rgba(0,0,0,0.08)", display: "flex", flexDirection: "column", alignItems: "center", padding: 14, border: "1px solid rgba(0,0,0,0.03)" }}
          animate={{ y: [0, -4, 0, -4, 0] }}
          transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
        >
          {/* Header Graphic */}
          <motion.div 
            style={{ width: 32, height: 32, borderRadius: "50%", marginBottom: 14 }}
            animate={{ backgroundColor: themes.map(t => t.primary) }}
            transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
          />
          {/* Title Line */}
          <motion.div 
            style={{ width: "90%", height: 4, borderRadius: 2, marginBottom: 10 }}
            animate={{ backgroundColor: themes.map(t => t.primary) }}
            transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
          />
          {/* Dummy Text Lines */}
          <div style={{ width: "70%", height: 3, borderRadius: 2, background: "#e2e8f0", marginBottom: 6 }} />
          <div style={{ width: "50%", height: 3, borderRadius: 2, background: "#e2e8f0" }} />
        </motion.div>
      </div>
      
    </div>
  );
}

/* ─── 2. Real-time RSVPs (Floating Notifications) ───────────────── */
const notifs = [
  { id: 1, name: "Ananya RSVP'd", sub: "Attending · 2 Guests", color: "#10b981", delay: 0 },
  { id: 2, name: "Rohan Confirmed", sub: "Attending · 1 Guest", color: "#3b82f6", delay: 1.5 },
  { id: 3, name: "Priya RSVP'd", sub: "Attending · 4 Guests", color: "#8b5cf6", delay: 3 },
];

export function FeatureRsvpCard() {
  return (
    <div style={{ position: "relative", width: "100%", height: "100%", background: "linear-gradient(135deg, #ffffff, #f8fafc)", overflow: "hidden", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 12 }}>
      
      {notifs.map((n) => (
        <motion.div
          key={n.id}
          style={{ 
            position: "relative", width: "85%", padding: "10px 12px", 
            background: "rgba(255, 255, 255, 0.9)", border: "1px solid rgba(0,0,0,0.05)", borderRadius: 12, 
            display: "flex", alignItems: "center", gap: 10, zIndex: 1,
            backdropFilter: "blur(10px)", boxShadow: "0 8px 20px rgba(0,0,0,0.06)"
          }}
          initial={{ opacity: 0, y: 20, scale: 0.9 }}
          animate={{ opacity: [0, 1, 1, 0], y: [20, 0, 0, -20], scale: [0.9, 1, 1, 0.9] }}
          transition={{ duration: 7, repeat: Infinity, ease: "easeInOut", delay: n.delay }}
        >
          <div style={{ width: 26, height: 26, borderRadius: "50%", background: n.color, display: "flex", alignItems: "center", justifyContent: "center", color: "white", fontSize: 12, flexShrink: 0, boxShadow: `0 4px 10px ${n.color}40` }}>
            ✓
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
            <span style={{ color: "#1e293b", fontSize: 11, fontWeight: 700, lineHeight: 1 }}>{n.name}</span>
            <span style={{ color: "#64748b", fontSize: 9, fontWeight: 500, lineHeight: 1 }}>{n.sub}</span>
          </div>
        </motion.div>
      ))}
    </div>
  );
}

/* ─── 3. Curated Music (Vinyl & Equalizer) ──────────────────────── */
export function FeatureMusicCard() {
  return (
    <div style={{ position: "relative", width: "100%", height: "100%", background: "linear-gradient(135deg, #fafafa, #f1f5f9)", overflow: "hidden", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
      
      <div style={{ position: "relative", display: "flex", alignItems: "center", justifyContent: "center" }}>
        {/* Vinyl */}
        <motion.div
          style={{ width: 100, height: 100, borderRadius: "50%", background: "radial-gradient(circle, #333 30%, #1a1a1a 35%, #333 40%, #1a1a1a 45%, #333 50%, #1a1a1a 55%, #333 60%, #1a1a1a 65%, #333 70%)", boxShadow: "0 10px 25px rgba(0,0,0,0.2), inset 0 0 10px #000", display: "flex", alignItems: "center", justifyContent: "center" }}
          animate={{ rotate: 360 }}
          transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
        >
          {/* Label */}
          <div style={{ width: 34, height: 34, borderRadius: "50%", background: "linear-gradient(135deg, #f43f5e, #e11d48)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 2 }}>
            <div style={{ width: 6, height: 6, borderRadius: "50%", background: "#f8fafc", boxShadow: "inset 0 1px 3px rgba(0,0,0,0.5)" }} />
          </div>
        </motion.div>
        
        {/* Shiny Overlay */}
        <div style={{ position: "absolute", top: 0, left: 0, width: "100%", height: "100%", borderRadius: "50%", background: "linear-gradient(135deg, rgba(255,255,255,0.2) 0%, rgba(255,255,255,0) 40%, rgba(255,255,255,0) 60%, rgba(255,255,255,0.05) 100%)", pointerEvents: "none" }} />
        
        {/* Floating Notes */}
        <motion.div style={{ position: "absolute", color: "#e11d48", textShadow: "0 2px 4px rgba(225, 29, 72, 0.3)", fontSize: 16, fontWeight: "bold" }} animate={{ x: [0, -15], y: [0, -60], scale: [0.5, 1.2], rotate: [-10, -30], opacity: [0, 1, 0] }} transition={{ duration: 2.5, repeat: Infinity, ease: "easeIn" }}>♪</motion.div>
        <motion.div style={{ position: "absolute", color: "#e11d48", textShadow: "0 2px 4px rgba(225, 29, 72, 0.3)", fontSize: 14, fontWeight: "bold" }} animate={{ x: [0, 25], y: [0, -50], scale: [0.5, 1.4], rotate: [10, 40], opacity: [0, 1, 0] }} transition={{ duration: 3, repeat: Infinity, ease: "easeIn", delay: 0.8 }}>♫</motion.div>
        <motion.div style={{ position: "absolute", color: "#e11d48", textShadow: "0 2px 4px rgba(225, 29, 72, 0.3)", fontSize: 18, fontWeight: "bold" }} animate={{ x: [0, 10], y: [0, -70], scale: [0.5, 1.3], rotate: [-5, 15], opacity: [0, 1, 0] }} transition={{ duration: 2.2, repeat: Infinity, ease: "easeIn", delay: 1.5 }}>♬</motion.div>
      </div>

      {/* Equalizer */}
      <div style={{ position: "absolute", bottom: 15, display: "flex", gap: 5, alignItems: "flex-end", height: 20 }}>
        {[...Array(7)].map((_, i) => (
          <motion.div
            key={i}
            style={{ width: 6, background: "#e11d48", borderRadius: 3, boxShadow: "0 2px 4px rgba(225, 29, 72, 0.3)" }}
            animate={{ height: ["20%", "100%", "30%", "80%", "20%"] }}
            transition={{ duration: 0.6 + i * 0.1, repeat: Infinity, ease: "easeInOut", repeatType: "mirror" }}
          />
        ))}
      </div>
    </div>
  );
}

/* ─── 4. Instant Sharing (Network Nodes) ────────────────────────── */
export function FeatureShareCard() {
  return (
    <div style={{ position: "relative", width: "100%", height: "100%", background: "linear-gradient(135deg, #ffffff, #f3f4f6)", overflow: "hidden", display: "flex", alignItems: "center", justifyContent: "center" }}>
      
      {/* Orbital Path */}
      <motion.div 
        style={{ position: "absolute", width: 100, height: 100, border: "1.5px dashed rgba(99, 102, 241, 0.3)", borderRadius: "50%", zIndex: 1 }}
        animate={{ rotate: 360 }}
        transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
      />
      
      {/* Central Link Node */}
      <motion.div 
        style={{ position: "relative", width: 50, height: 50, background: "linear-gradient(135deg, #6366f1, #4f46e5)", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 8px 15px rgba(99, 102, 241, 0.3)", zIndex: 10 }}
        animate={{ scale: [1, 1.1, 1] }}
        transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
      >
        <svg width="24" height="24" viewBox="0 0 24 24" fill="white">
          <path d="M18 16.08c-.76 0-1.44.3-1.96.77L8.91 12.7c.05-.23.09-.46.09-.7s-.04-.47-.09-.7l7.05-4.11c.54.5 1.25.81 2.04.81 1.66 0 3-1.34 3-3s-1.34-3-3-3-3 1.34-3 3c0 .24.04.47.09.7L8.04 9.81C7.5 9.31 6.79 9 6 9c-1.66 0-3 1.34-3 3s1.34 3 3 3c.79 0 1.5-.31 2.04-.81l7.12 4.16c-.05.21-.08.43-.08.65 0 1.61 1.31 2.92 2.92 2.92s2.92-1.31 2.92-2.92c0-1.61-1.31-2.92-2.92-2.92z"/>
        </svg>
      </motion.div>
      
      {/* WhatsApp */}
      <motion.div 
        style={{ position: "absolute", width: 36, height: 36, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", color: "white", boxShadow: "0 4px 12px rgba(37, 211, 102, 0.4)", zIndex: 5, background: "#25D366" }}
        animate={{ x: [0, 0, 0], y: [0, -60, -75], scale: [0, 1, 0], opacity: [0, 1, 0] }}
        transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
      >
        <svg viewBox="0 0 24 24" width="20" height="20" fill="white"><path d="M12.01 2.01C6.49 2.01 2 6.5 2 12.02c0 1.83.49 3.55 1.37 5.01L2 22l5.12-1.35c1.42.79 3.05 1.25 4.89 1.25 5.52 0 10.01-4.49 10.01-10.01S17.53 2.01 12.01 2.01zM17.18 15.6c-.22.61-1.25 1.15-1.72 1.19-.4.04-.95.12-2.91-.69-2.35-.97-3.88-3.37-4-3.53-.12-.16-.95-1.27-.95-2.42 0-1.15.6-1.72.82-1.95.21-.21.46-.27.61-.27.16 0 .31 0 .44.01.14.01.32-.05.49.36.18.43.6 1.48.65 1.59.05.11.08.23.01.38-.07.15-.11.23-.21.34-.1.11-.22.25-.3.32-.1.08-.2.18-.08.38.12.2.53.87 1.13 1.41.77.69 1.43.9 1.63 1.01.2.11.31.09.43-.05.12-.14.52-.61.66-.82.14-.21.28-.18.46-.11.18.07 1.16.55 1.36.65.2.11.33.16.38.25.05.09.05.52-.17 1.13z"/></svg>
      </motion.div>
      
      {/* Instagram */}
      <motion.div 
        style={{ position: "absolute", width: 36, height: 36, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", color: "white", boxShadow: "0 4px 12px rgba(220, 39, 67, 0.4)", zIndex: 5, background: "linear-gradient(45deg, #f09433 0%, #e6683c 25%, #dc2743 50%, #cc2366 75%, #bc1888 100%)" }}
        animate={{ x: [0, 50, 65], y: [0, 35, 45], scale: [0, 1, 0], opacity: [0, 1, 0] }}
        transition={{ duration: 4, repeat: Infinity, ease: "easeInOut", delay: 1.3 }}
      >
        <svg viewBox="0 0 24 24" width="20" height="20" fill="white"><path d="M12 2.16c3.2 0 3.58.01 4.85.07 3.25.15 4.77 1.69 4.92 4.92.06 1.27.07 1.65.07 4.85s-.01 3.58-.07 4.85c-.15 3.23-1.67 4.77-4.92 4.92-1.27.06-1.65.07-4.85.07s-3.58-.01-4.85-.07c-3.25-.15-4.77-1.69-4.92-4.92-.06-1.27-.07-1.65-.07-4.85s.01-3.58.07-4.85c.15-3.23 1.67-4.77 4.92-4.92C8.42 2.17 8.8 2.16 12 2.16M12 0C8.74 0 8.33.01 7.05.07c-4.27.19-6.78 2.7-6.97 6.98C.01 8.33 0 8.74 0 12s.01 3.67.07 4.95c.19 4.28 2.7 6.79 6.97 6.98C8.33 23.99 8.74 24 12 24s3.67-.01 4.95-.07c4.27-.19 6.78-2.7 6.97-6.98C23.99 15.67 24 15.26 24 12s-.01-3.67-.07-4.95c-.19-4.28-2.7-6.79-6.97-6.98C15.67.01 15.26 0 12 0zm0 5.84A6.16 6.16 0 1 0 18.16 12 6.16 6.16 0 0 0 12 5.84zm0 10.16A4 4 0 1 1 16 12a4 4 0 0 1-4 4zm5.22-10.43a1.44 1.44 0 1 1-2.88 0 1.44 1.44 0 0 1 2.88 0z"/></svg>
      </motion.div>
      
      {/* Mail */}
      <motion.div 
        style={{ position: "absolute", width: 36, height: 36, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", color: "white", boxShadow: "0 4px 12px rgba(0, 123, 255, 0.4)", zIndex: 5, background: "#007bff" }}
        animate={{ x: [0, -50, -65], y: [0, 35, 45], scale: [0, 1, 0], opacity: [0, 1, 0] }}
        transition={{ duration: 4, repeat: Infinity, ease: "easeInOut", delay: 2.6 }}
      >
        <svg viewBox="0 0 24 24" width="20" height="20" fill="white"><path d="M20 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z"/></svg>
      </motion.div>
      
    </div>
  );
}
