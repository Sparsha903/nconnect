/** @type {import('next').NextConfig} */
module.exports = {
  // Browser calls /api/* on the Next.js origin; Next forwards it to the Express backend.
  async rewrites() {
    return [{ source: '/api/:path*', destination: `${process.env.API_ORIGIN || 'http://localhost:5000'}/api/:path*` }];
  },
};
