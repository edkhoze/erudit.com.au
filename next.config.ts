import type { NextConfig } from "next";
import { SECURITY_HEADERS, WWW_REDIRECT } from "./src/lib/http-config";

const nextConfig: NextConfig = {
  reactCompiler: true,
  async headers() {
    return [{ source: "/:path*", headers: SECURITY_HEADERS }];
  },
  async redirects() {
    return [WWW_REDIRECT];
  },
};

export default nextConfig;
