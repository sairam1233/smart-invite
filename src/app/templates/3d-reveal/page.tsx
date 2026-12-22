import EnvelopeReveal from "@/components/3d-reveal/EnvelopeReveal";
import ScrollVideoBackground from "@/components/3d-reveal/ScrollVideoBackground";

export const metadata = {
  title: "3D Reveal Invitation",
  description: "An interactive 3D reveal envelope invitation.",
  robots: { index: false, follow: false }, // a technical demo, not a page for customers
};

export default function ThreeDRevealTemplate() {
  return (
    <div style={{ minHeight: "100vh", color: "white", fontFamily: "sans-serif" }}>
      {/* 1. The Scroll Background that sits behind everything */}
      <ScrollVideoBackground />

      {/* 2. The Interactive Envelope overlay and transition */}
      <EnvelopeReveal>
        
        {/* 3. The Hero Content (Revealed after envelope opens) */}
        <main 
          style={{ 
            position: "relative",
            zIndex: 10,
            padding: "80px 20px",
            maxWidth: "800px",
            margin: "0 auto",
            textAlign: "center"
          }}
        >
          <div 
            style={{
              background: "rgba(0,0,0,0.4)",
              backdropFilter: "blur(12px)",
              padding: "60px 40px",
              borderRadius: "24px",
              border: "1px solid rgba(255,255,255,0.1)",
              marginTop: "10vh"
            }}
          >
            <h1 style={{ fontSize: "3rem", margin: "0 0 10px", fontWeight: "300", letterSpacing: "2px" }}>
              Rohan & Priya
            </h1>
            <p style={{ fontSize: "1.2rem", color: "#ddd", marginBottom: "40px", fontStyle: "italic" }}>
              Are getting married
            </p>

            <div style={{ display: "flex", justifyContent: "space-around", margin: "40px 0" }}>
              <div>
                <h3 style={{ margin: "0 0 5px", color: "#d4af37" }}>Date</h3>
                <p style={{ margin: 0 }}>December 15, 2026</p>
              </div>
              <div>
                <h3 style={{ margin: "0 0 5px", color: "#d4af37" }}>Time</h3>
                <p style={{ margin: 0 }}>6:00 PM Onwards</p>
              </div>
            </div>

            <div style={{ marginTop: "60px" }}>
              <h3 style={{ margin: "0 0 10px", color: "#d4af37" }}>Venue</h3>
              <p style={{ margin: 0, lineHeight: "1.6" }}>
                The Grand Taj Palace<br/>
                New Delhi, India
              </p>
            </div>
            
            {/* Scroll Indicator */}
            <div style={{ marginTop: "80px", opacity: 0.7, animation: "bounce 2s infinite" }}>
              <p style={{ fontSize: "0.9rem", textTransform: "uppercase", letterSpacing: "1px" }}>Scroll to explore</p>
              <div style={{ width: "1px", height: "40px", background: "white", margin: "10px auto" }} />
            </div>
          </div>
          
          {/* Extra content to enable scrolling and test the background */}
          <div style={{ height: "100vh", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <h2 style={{ fontSize: "2rem", fontWeight: "300" }}>Our Story</h2>
          </div>
          
        </main>
      </EnvelopeReveal>

      {/* Basic CSS for the bounce animation */}
      <style>{`
        @keyframes bounce {
          0%, 20%, 50%, 80%, 100% { transform: translateY(0); }
          40% { transform: translateY(-15px); }
          60% { transform: translateY(-7px); }
        }
      `}</style>
    </div>
  );
}
