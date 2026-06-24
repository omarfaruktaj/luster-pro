import { ImageResponse } from "next/og";

export const alt = "Lustre — Premium Mobile Car Wash & Detailing Dubai";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background: "linear-gradient(180deg, #07111F 0%, #0E1B2D 100%)",
          position: "relative",
        }}
      >
        {/* Gold glow */}
        <div style={{ position: "absolute", top: "-100px", left: "50%", transform: "translateX(-50%)", width: "600px", height: "300px", background: "radial-gradient(ellipse, rgba(212,175,55,0.2), transparent 70%)", filter: "blur(40px)" }} />

        {/* Logo */}
        <div style={{ display: "flex", alignItems: "center", gap: "16px", marginBottom: "32px" }}>
          <div style={{ width: "56px", height: "56px", borderRadius: "14px", background: "linear-gradient(135deg, #E6C869, #D4AF37, #B8902A)", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <svg width="32" height="32" viewBox="0 0 24 24" fill="#07111F" xmlns="http://www.w3.org/2000/svg">
              <path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z" />
            </svg>
          </div>
          <span style={{ fontSize: "36px", fontWeight: 600, color: "#F7F8FA", fontFamily: "serif" }}>Lustre</span>
        </div>

        {/* Headline */}
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "8px" }}>
          <span style={{ fontSize: "56px", fontWeight: 600, color: "#F7F8FA", fontFamily: "serif", letterSpacing: "-0.02em", textAlign: "center" }}>
            Premium Mobile Car Wash
          </span>
          <span style={{ fontSize: "56px", fontWeight: 600, background: "linear-gradient(135deg, #E6C869, #D4AF37, #B8902A)", backgroundClip: "text", color: "transparent", fontFamily: "serif", letterSpacing: "-0.02em" }}>
            & Detailing in Dubai
          </span>
        </div>

        {/* Subtitle */}
        <span style={{ fontSize: "24px", color: "rgba(248,249,250,0.6)", marginTop: "24px" }}>
          Professional car cleaning at your doorstep — Book in 60 seconds
        </span>

        {/* Stats */}
        <div style={{ display: "flex", gap: "48px", marginTop: "40px" }}>
          {[
            { 
              value: (
                <div style={{ display: "flex", alignItems: "center", gap: "4px" }}>
                  4.9
                  <svg width="28" height="28" viewBox="0 0 24 24" fill="#D4AF37" xmlns="http://www.w3.org/2000/svg">
                    <path d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z" />
                  </svg>
                </div>
              ), 
              label: "2,147 reviews" 
            },
            { value: "127,840+", label: "cars serviced" },
            { value: "38 min", label: "avg response" },
          ].map((s, i) => (
            <div key={i} style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
              <span style={{ fontSize: "32px", fontWeight: 600, color: "#D4AF37", fontFamily: "serif" }}>{s.value}</span>
              <span style={{ fontSize: "14px", color: "rgba(248,249,250,0.4)" }}>{s.label}</span>
            </div>
          ))}
        </div>
      </div>
    ),
    { ...size }
  );
}
