
import type { MetadataRoute } from "next";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = "https://pdflunaro.pages.dev";

  const routes = [
    "",
    "/merge",
    "/split",
    "/compress",
    "/increase",
    "/pdf-to-jpg",
    "/jpg-to-pdf",
    "/rotate",
    "/privacy",
    "/terms",
  ];

  return routes.map((route) => ({
    url: `${baseUrl}${route}`,
    changeFrequency: "monthly",
    priority: route === "" ? 1 : 0.7,
  }));
}
