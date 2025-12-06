/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'standalone', // <--- এই লাইন যোগ করুন
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "i.ibb.co",
      }
    ]
  }
};

export default nextConfig;
