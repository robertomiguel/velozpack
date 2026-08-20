import path from "node:path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Fija la raíz del proyecto: evita que Turbopack tome lockfiles de carpetas superiores.
  turbopack: {
    root: path.resolve(__dirname),
  },
  images: {
    // Fotografías de la home pública (Unsplash). Es lo único remoto del proyecto.
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
        pathname: "/photo-**",
      },
    ],
  },
};

export default nextConfig;
