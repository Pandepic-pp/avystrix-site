import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "export",
  // Writes about/index.html and so on, which any static file server can open.
  trailingSlash: true,
};

export default nextConfig;
