import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/quiz/",
        disallow: ["/api/", "/_next/"],
      },
    ],
  };
}
