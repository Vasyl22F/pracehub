/** @type {import('next').NextConfig} */
export default {
  async redirects() {
    return [
      { source: '/uk', destination: '/', permanent: false },
      { source: '/cs/rekonstrukce', destination: '/rekonstrukce', permanent: true },
    ];
  },
};
