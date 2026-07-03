import type { MetadataRoute } from "next";
import { site } from "@/lib/content";

/** robots.txt — allow all, reference the sitemap. */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: `${site.url}/sitemap.xml`,
    host: site.url,
  };
}
