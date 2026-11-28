import type { NextConfig } from "next";

// STATIC_EXPORT=1 builds a static site (GitHub Pages). NEXT_PUBLIC_BASE_PATH sets
// the sub-path it is served from ("/tokeweb" for the project site, "" on a custom domain).
const staticExport = process.env.STATIC_EXPORT === "1";
const basePath = process.env.NEXT_PUBLIC_BASE_PATH || undefined;

const nextConfig: NextConfig = {
  output: staticExport ? "export" : "standalone",
  basePath,
  // Match the WordPress source, whose pages all live at "/slug/".
  trailingSlash: true,
  images: {
    loader: "custom",
    loaderFile: "./src/lib/image-loader.ts",
  },
};

export default nextConfig;
