import type { NextConfig } from "next";

const pagesBasePath = process.env.PAGES_BASE_PATH;

const config: NextConfig = {
  devIndicators: false,
  env: { NEXT_PUBLIC_BASE_PATH: pagesBasePath ?? "" },
  ...(pagesBasePath !== undefined && {
    output: "export",
    basePath: pagesBasePath,
    trailingSlash: true,
    images: { unoptimized: true },
  }),
};

export default config;
