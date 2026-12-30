import type { Metadata } from "next";
import { project } from "@/config/project";
export const origin = process.env.SITE_URL ? new URL(process.env.SITE_URL).origin : undefined;
export function pageMetadata(path: string, title: string): Metadata {
  const url = origin ? new URL(path, origin).href : undefined;
  const images = origin
    ? [{ url: origin + "/images/social_sharing.jpg", width: 1731, height: 909, alt: project.title }]
    : undefined;
  const common = { title, description: project.description };
  return {
    ...common,
    alternates: url ? { canonical: url } : undefined,
    openGraph: { ...common, type: "website", siteName: "The Land of Sand", url, images },
    twitter: { ...common, card: "summary_large_image", images },
  };
}
