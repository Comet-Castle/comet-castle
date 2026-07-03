import type { MetadataRoute } from "next";
import { site } from "@/lib/content";

/** Static sitemap (single-page site). */
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: site.url,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 1,
    },
  ];
}
