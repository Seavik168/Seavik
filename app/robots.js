const SITE_URL = "https://www.seavik.site";

export default function robots() {
  return {
    rules: [
      {
        userAgent: "*",
        // Permit only the default public calendar used to render the homepage.
        allow: ["/", "/api/github-contributions?year=last$"],
        disallow: ["/api/"],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
