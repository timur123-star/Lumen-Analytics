import { ImageResponse } from "next/og";

export const runtime = "edge";

export const alt =
  "Lumen Analytics — the calm control room for SaaS metrics";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OgImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          padding: "64px",
          backgroundColor: "#08070d",
          backgroundImage:
            "radial-gradient(circle at 18% -10%, rgba(99,102,241,0.55) 0%, rgba(99,102,241,0) 55%), radial-gradient(circle at 85% 110%, rgba(217,70,239,0.45) 0%, rgba(217,70,239,0) 60%)",
          color: "#ffffff",
          fontFamily: "system-ui, -apple-system, Segoe UI, Roboto",
        }}
      >
        {/* Brand row */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 18,
              color: "rgba(255,255,255,0.78)",
              fontSize: 22,
              letterSpacing: 6,
              textTransform: "uppercase",
            }}
          >
            <div
              style={{
                width: 44,
                height: 44,
                borderRadius: 14,
                backgroundImage:
                  "linear-gradient(135deg, #8b5cf6 0%, #5159ff 60%, #d946ef 100%)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontWeight: 700,
                fontSize: 22,
                letterSpacing: 0,
                boxShadow: "0 12px 40px -12px rgba(139,92,246,0.6)",
              }}
            >
              L
            </div>
            <span>Lumen Analytics</span>
          </div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              padding: "8px 16px",
              borderRadius: 999,
              border: "1px solid rgba(255,255,255,0.14)",
              backgroundColor: "rgba(255,255,255,0.04)",
              color: "rgba(255,255,255,0.78)",
              fontSize: 16,
              letterSpacing: 4,
              textTransform: "uppercase",
            }}
          >
            <span
              style={{
                width: 8,
                height: 8,
                borderRadius: 999,
                backgroundColor: "#34d399",
                boxShadow: "0 0 12px rgba(52,211,153,0.8)",
              }}
            />
            <span>Live demo</span>
          </div>
        </div>

        {/* Headline */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 14,
            maxWidth: 980,
            marginTop: 36,
          }}
        >
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              fontSize: 68,
              fontWeight: 700,
              lineHeight: 1.04,
              letterSpacing: -2,
            }}
          >
            <span>The calm </span>
            <span
              style={{
                marginLeft: 16,
                backgroundImage:
                  "linear-gradient(120deg, #818cf8 0%, #c4b5fd 40%, #f0abfc 100%)",
                backgroundClip: "text",
                color: "transparent",
              }}
            >
              control room
            </span>
            <span style={{ marginLeft: 16 }}>for your SaaS metrics.</span>
          </div>
          <div
            style={{
              display: "flex",
              fontSize: 22,
              color: "rgba(255,255,255,0.72)",
              lineHeight: 1.35,
              maxWidth: 820,
            }}
          >
            MRR, churn, NRR and the customer lifecycle in one operating picture, with Lumen AI grounded in the same dataset.
          </div>
        </div>

        {/* KPI tiles */}
        <div
          style={{
            display: "flex",
            gap: 16,
            marginTop: "auto",
          }}
        >
          {[
            { label: "MRR", value: "$757K", trend: "+8.2%" },
            { label: "ARR", value: "$9.1M", trend: "+11.4%" },
            { label: "NRR", value: "112%", trend: "+1.8pp" },
            { label: "Active", value: "12,043", trend: "+3.1%" },
          ].map((kpi) => (
            <div
              key={kpi.label}
              style={{
                display: "flex",
                flexDirection: "column",
                gap: 6,
                flex: 1,
                padding: "16px 20px",
                borderRadius: 18,
                border: "1px solid rgba(255,255,255,0.10)",
                backgroundColor: "rgba(255,255,255,0.04)",
              }}
            >
              <div
                style={{
                  fontSize: 13,
                  letterSpacing: 4,
                  textTransform: "uppercase",
                  color: "rgba(255,255,255,0.55)",
                }}
              >
                {kpi.label}
              </div>
              <div
                style={{
                  fontSize: 38,
                  fontWeight: 700,
                  letterSpacing: -1,
                }}
              >
                {kpi.value}
              </div>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 6,
                  color: "#34d399",
                  fontSize: 16,
                }}
              >
                <svg
                  width="14"
                  height="12"
                  viewBox="0 0 14 12"
                  style={{ display: "block" }}
                >
                  <polygon points="7,1 13,11 1,11" fill="#34d399" />
                </svg>
                <span>{kpi.trend}</span>
              </div>
            </div>
          ))}
        </div>

        {/* Footer row */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginTop: 28,
            color: "rgba(255,255,255,0.55)",
            fontSize: 18,
            letterSpacing: 3,
            textTransform: "uppercase",
          }}
        >
          <span style={{ display: "flex" }}>
            Next.js · NextAuth · Recharts · Groq
          </span>
          <span style={{ display: "flex" }}>lumen-analytics.app</span>
        </div>
      </div>
    ),
    { ...size },
  );
}
