/** @type {import('next').NextConfig} */
const nextConfig = {
  // Static export: hasil build di folder out/ bisa dipasang di Cloudflare Workers Static Assets.
  // Semua data dibaca langsung dari Supabase oleh browser.
  output: 'export',
  trailingSlash: true,
};

export default nextConfig;
