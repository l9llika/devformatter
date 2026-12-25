import type { MetadataRoute } from "next";
import { siteConfig } from "@/lib/site";
import { tools } from "@/lib/tools";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const availableTools = tools.filter((tool) => tool.available);
  return [
    {
      url: siteConfig.url,
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: `${siteConfig.url}/faq/`,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    ...availableTools.map((tool) => ({
      url: `${siteConfig.url}/${tool.slug}/`,
      changeFrequency: "monthly" as const,
      priority: 0.9,
    })),
  ];
}
