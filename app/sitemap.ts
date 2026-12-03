import type { MetadataRoute } from "next";
import { publicRoutes } from "@/lib/site/navigation.config";
import { absoluteUrl } from "@/lib/site/seo";

/** sitemap.xml: auto-generated from the public routes list. */
export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();
  return publicRoutes.map((route) => ({
    url: absoluteUrl(route),
    lastModified,
    changeFrequency: route === "/" ? "weekly" : "monthly",
    priority: route === "/" ? 1 : route.startsWith("/features") ? 0.8 : 0.6,
  }));
}
