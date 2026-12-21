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
          backgroundColor: "#0B0C0E",
          color: "#F4F3EF",
          padding: "56px 64px",
          fontFamily: "sans-serif",
          border: "1px solid #272B33",
        }}
      >
        {/* Top bar */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            width: "100%",
            borderBottom: "1px solid #272B33",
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
              backgroundColor: "rgba(110, 168, 255, 0.12)",
              border: "1px solid rgba(110, 168, 255, 0.35)",
              color: "#6EA8FF",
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
              color: "#C4C1B9",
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
              color: "#F4F3EF",
            }}
          >
            Niloy Kumar Mohonta
          </div>
          <div
            style={{
              fontSize: "28px",
              lineHeight: 1.4,
              color: "#C4C1B9",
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
            borderTop: "1px solid #272B33",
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
                  backgroundColor: "#13161B",
                  border: "1px solid #272B33",
                  color: "#F4F3EF",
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
              color: "#6EA8FF",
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
