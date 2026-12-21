/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "images.unsplash.com" },
      { protocol: "https", hostname: "**.unsplash.com" },
      { protocol: "https", hostname: "res.cloudinary.com" },
    ],
  },
  reactStrictMode: true,
  transpilePackages: ["db", "shared-types", "@coursex/contracts"],
  async redirects() {
    return [
      { source: "/user/home", destination: "/my-courses", permanent: true },
      { source: "/admin/dashboard", destination: "/admin", permanent: true },
      { source: "/admin/addCourse", destination: "/admin/courses/new", permanent: true },
      {
        source: "/admin/:courseId((?!courses|dashboard).*)",
        destination: "/admin/courses/:courseId",
        permanent: false,
      },
      { source: "/shared/unauthorize", destination: "/unauthorized", permanent: true },
    ];
  },
  env: {
    BETTER_AUTH_URL: process.env.VERCEL_URL
      ? `https://${process.env.VERCEL_URL}`
      : process.env.BETTER_AUTH_URL || "http://localhost:3000",
  },
};

module.exports = nextConfig;
