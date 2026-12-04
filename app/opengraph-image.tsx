import { ImageResponse } from "next/og";
import { projects } from "@/data/projects";

export const alt = "Niloy Kumar Mohonta — Full-Stack Software Engineer";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

const CORE_STACK = [
  "TypeScript",
  "Next.js",
  "NestJS",
  "PostgreSQL",
  "MongoDB",
  "Docker",
];

export default function OpenGraphImage() {
  const projectCount = projects.length;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#09090B",
          color: "#FAFAFA",
          padding: "56px 64px",
          fontFamily: "sans-serif",
          border: "1px solid #27272A",
        }}
      >
        {/* Top bar */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            width: "100%",
            borderBottom: "1px solid #27272A",
            paddingBottom: "24px",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "12px",
              padding: "8px 16px",
              borderRadius: "6px",
              backgroundColor: "rgba(16, 185, 129, 0.12)",
              border: "1px solid rgba(52, 211, 153, 0.35)",
              color: "#34D399",
              fontSize: "18px",
              fontWeight: 700,
              letterSpacing: "0.08em",
            }}
          >
            FULL-STACK SOFTWARE ENGINEER
          </div>
          <div
            style={{
              fontSize: "20px",
              color: "#A1A1AA",
              fontWeight: 600,
            }}
          >
            niloykm.vercel.app
          </div>
        </div>

        {/* Main Identity */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "18px",
          }}
        >
          <div
            style={{
              fontSize: "66px",
              fontWeight: 800,
              letterSpacing: "-0.03em",
              lineHeight: 1.08,
              color: "#FAFAFA",
            }}
          >
            Niloy Kumar Mohonta
          </div>
          <div
            style={{
              fontSize: "28px",
              lineHeight: 1.4,
              color: "#A1A1AA",
              maxWidth: "960px",
            }}
          >
            {`ScholarPASS • TripBooking.ai • ${projectCount} Live Production Systems`}
          </div>
        </div>

        {/* Bottom Stack Strip */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderTop: "1px solid #27272A",
            paddingTop: "24px",
            width: "100%",
          }}
        >
          <div style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}>
            {CORE_STACK.map((tech) => (
              <div
                key={tech}
                style={{
                  padding: "8px 16px",
                  borderRadius: "6px",
                  backgroundColor: "#111114",
                  border: "1px solid #27272A",
                  color: "#E4E4E7",
                  fontSize: "18px",
                  fontWeight: 600,
                }}
              >
                {tech}
              </div>
            ))}
          </div>
          <div
            style={{
              fontSize: "18px",
              color: "#34D399",
              fontWeight: 600,
            }}
          >
            @niloykm
          </div>
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
