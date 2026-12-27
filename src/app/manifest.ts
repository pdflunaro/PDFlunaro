
import type { MetadataRoute } from "next";

export const dynamic = "force-static";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "PDFLunaro - Free PDF Tools",
    short_name: "PDFLunaro",
    description:
      "Free online PDF tools to convert, merge, split and manage PDF files.",
    start_url: "/",
    display: "standalone",
    background_color: "#090817",
    theme_color: "#090817",
    orientation: "portrait",
    icons: [
      {
        src: "/icon-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
    ],
  };
}
