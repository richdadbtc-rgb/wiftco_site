/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  async headers() {
    return ['/admin/:path*', '/api/:path*', '/unsubscribe'].map(source => ({
      source, headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow, nosnippet' }],
    }));
  },
  async redirects() {
    return [
      {
        source: '/terms',
        destination: '/terms-of-service',
        permanent: true,
      },
    ];
  },
};

module.exports = nextConfig;
