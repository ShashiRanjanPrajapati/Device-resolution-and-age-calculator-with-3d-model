import type { MetadataRoute } from "next";
import { getSiteUrl } from "@/lib/site-url";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = getSiteUrl().origin;

  return [
    {
      url: `${baseUrl}/`,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/age-calculator`,
      changeFrequency: "weekly",
      priority: 1.0,
    },
  ];
}
