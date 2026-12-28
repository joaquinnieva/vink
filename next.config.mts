import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  async redirects() {
    return [
      {
        source: '/user/:username',
        destination: '/:username',
        permanent: true,
      },
      {
        source: '/user/:username/edit',
        destination: '/:username/edit',
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
