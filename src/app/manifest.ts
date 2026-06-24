import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Lustre — Premium Mobile Car Wash & Detailing Dubai",
    short_name: "Lustre",
    description: "Professional mobile car wash and detailing at your doorstep across Dubai. Book in 60 seconds.",
    start_url: "/",
    display: "standalone",
    background_color: "#07111F",
    theme_color: "#07111F",
    orientation: "portrait-primary",
    categories: ["business", "lifestyle", "auto"],
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
    ],
    shortcuts: [
      { name: "Book Service", url: "/?action=book", description: "Book a car wash" },
      { name: "My Portal", url: "/portal", description: "Customer dashboard" },
    ],
  };
}
