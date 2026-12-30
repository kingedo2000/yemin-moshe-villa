import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [
    "",
    "/villa",
    "/gallery",
    "/neighborhood",
    "/house-rules",
    "/book",
    "/cancellation",
    "/privacy",
    "/terms",
  ];
  return paths.map((path) => ({
    url: `${SITE_URL}${path || "/"}`,
    lastModified: new Date(),
    changeFrequency: path === "" || path === "/book" ? "weekly" : "monthly",
    priority: path === "" ? 1 : 0.7,
  }));
}
