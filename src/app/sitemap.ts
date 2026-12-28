import type { MetadataRoute } from "next";
import { blogPosts, industries } from "@/lib/site-data";
import { execSync } from "node:child_process";

const base = "https://www.nexcore-app.com";
const repoRoot = process.cwd();

export const dynamic = "force-static";

// Last-modified date from git, so lastmod does not reset to "today" on every build.
// A fake-fresh lastmod on every URL is ignored by search engines; a real commit date is honest.
function gitDate(relativeFile: string): string {
  try {
    const raw = execSync(`git log -1 --format=%ci -- "${relativeFile}"`, {
      cwd: repoRoot,
      encoding: "utf8",
      stdio: ["pipe", "pipe", "ignore"],
    }).trim();
    if (!raw) throw new Error("empty git date");
    // "2026-12-28 13:56:28 +0100" -> "2026-12-28T13:56:28+01:00"
    const [datePart, timePart, tz] = raw.split(" ");
    const [hh, mm, ss] = timePart.split(":");
    const tzSign = tz[0];
    const tzHh = tz.slice(1, 3);
    const tzMm = tz.slice(3, 5);
    return `${datePart}T${hh}:${mm}:${ss}${tzSign}${tzHh}:${tzMm}`;
  } catch {
    return new Date().toISOString();
  }
}

const pageSource: Record<string, string> = {
  "/": "src/app/page.tsx",
  "/product/": "src/app/product/page.tsx",
  "/about/": "src/app/about/page.tsx",
  "/contact/": "src/app/contact/page.tsx",
  "/book-demo/": "src/app/book-demo/page.tsx",
  "/resources/blog/": "src/app/resources/blog/page.tsx",
  "/resources/guides/": "src/app/resources/guides/page.tsx",
  "/privacy/": "src/app/privacy/page.tsx",
  "/terms/": "src/app/terms/page.tsx",
};

function lastModified(urlPath: string): string {
  const source = pageSource[urlPath];
  if (source) return gitDate(source);
  if (urlPath.startsWith("/solutions/")) return gitDate("src/app/solutions/[slug]/page.tsx");
  if (urlPath.startsWith("/who-we-serve/")) return gitDate("src/app/who-we-serve/[slug]/page.tsx");
  if (urlPath.startsWith("/resources/blog/")) return gitDate("src/app/resources/blog/[slug]/page.tsx");
  return gitDate("src/app/page.tsx");
}

export default function sitemap(): MetadataRoute.Sitemap {
  const staticPages: MetadataRoute.Sitemap = [
    { url: `${base}/`, lastModified: lastModified("/"), changeFrequency: "weekly", priority: 1 },
    { url: `${base}/product/`, lastModified: lastModified("/product/"), changeFrequency: "weekly", priority: 0.9 },
    { url: `${base}/about/`, lastModified: lastModified("/about/"), changeFrequency: "monthly", priority: 0.6 },
    { url: `${base}/contact/`, lastModified: lastModified("/contact/"), changeFrequency: "monthly", priority: 0.7 },
    { url: `${base}/book-demo/`, lastModified: lastModified("/book-demo/"), changeFrequency: "monthly", priority: 0.9 },
    { url: `${base}/resources/blog/`, lastModified: lastModified("/resources/blog/"), changeFrequency: "weekly", priority: 0.8 },
    { url: `${base}/resources/guides/`, lastModified: lastModified("/resources/guides/"), changeFrequency: "monthly", priority: 0.7 },
    { url: `${base}/privacy/`, lastModified: lastModified("/privacy/"), changeFrequency: "yearly", priority: 0.3 },
    { url: `${base}/terms/`, lastModified: lastModified("/terms/"), changeFrequency: "yearly", priority: 0.3 },
  ];

  const solutionSlugs = ["ecommerce", "mobile-rewards", "memberships", "patient-engagement", "patient-financing", "business-intelligence"];
  const solutionPages: MetadataRoute.Sitemap = solutionSlugs.map((slug) => ({
    url: `${base}/solutions/${slug}/`,
    lastModified: lastModified(`/solutions/${slug}/`),
    changeFrequency: "weekly" as const,
    priority: 0.85,
  }));

  const industryPages: MetadataRoute.Sitemap = Object.keys(industries).map((slug) => ({
    url: `${base}/who-we-serve/${slug}/`,
    lastModified: lastModified(`/who-we-serve/${slug}/`),
    changeFrequency: "weekly" as const,
    priority: 0.85,
  }));

  const blogPages: MetadataRoute.Sitemap = blogPosts.map((post) => ({
    url: `${base}/resources/blog/${post.slug}/`,
    lastModified: lastModified(`/resources/blog/${post.slug}/`),
    changeFrequency: "monthly" as const,
    priority: 0.7,
  }));

  return [...staticPages, ...solutionPages, ...industryPages, ...blogPages];
}
