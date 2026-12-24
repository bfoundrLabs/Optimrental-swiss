import type { NextConfig } from "next";
import createNextIntlPlugin from 'next-intl/plugin';

const withNextIntl = createNextIntlPlugin();

const nextConfig: NextConfig = {
  images: {
    // Vehicle photos are uploaded to ImgBB from the admin area.
    remotePatterns: [{ protocol: 'https', hostname: 'i.ibb.co' }],
    minimumCacheTTL: 60 * 60 * 24 * 30,
  },
};

export default withNextIntl(nextConfig);
