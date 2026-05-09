import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Lumen Analytics",
    short_name: "Lumen",
    description:
      "A calm control room for SaaS metrics — MRR, NRR, churn, customers, AI-grounded summaries.",
    start_url: "/dashboard",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#0b0b13",
    theme_color: "#5159ff",
    categories: ["business", "productivity", "finance"],
    icons: [
      {
        src: "/icon",
        sizes: "32x32",
        type: "image/png",
      },
      {
        src: "/apple-icon",
        sizes: "180x180",
        type: "image/png",
      },
    ],
  };
}
