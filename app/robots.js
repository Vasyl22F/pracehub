export default function robots() {
  return {
    rules: { userAgent: '*', allow: '/', disallow: ['/admin', '/api/', '/reset'] },
    sitemap: 'https://www.ukolhub.cz/sitemap.xml',
    host: 'https://www.ukolhub.cz',
  };
}
