const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;

/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    // Avoid Vercel Image Optimization quota (free tier: 5,000 transformations/month).
    // Images still load via next/image (lazy load, sizing) — served as original files.
    unoptimized: true,
    // Only used if optimization is turned back on. Follows the project in the env file.
    remotePatterns: supabaseUrl
      ? [{ protocol: "https", hostname: new URL(supabaseUrl).hostname }]
      : [],
  },
};

export default nextConfig;
