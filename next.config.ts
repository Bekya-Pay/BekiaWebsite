import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
  // Static export has no server, so in production "/" is served by public/index.html (it sends visitors to
  // /ar/, or /en/ if they picked English before). `next dev` ignores that file, so mirror it here.
  ...(process.env.NODE_ENV === "development" && {
    async redirects() {
      return [{ source: "/", destination: "/ar/", permanent: false }];
    },
  }),
};

export default nextConfig;
