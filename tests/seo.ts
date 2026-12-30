import assert from "node:assert/strict";
import { pageMetadata, origin } from "@/lib/site";
import sitemap from "@/app/sitemap";
import robots from "@/app/robots";
const pages = ["/", "/portfolio"];
assert.deepEqual(
  sitemap().map((entry) => entry.url),
  origin ? pages.map((path) => origin + path) : [],
);
assert.equal(robots().sitemap, origin ? origin + "/sitemap.xml" : undefined);
for (const path of pages) {
  const metadata = pageMetadata(path, "Test");
  assert.equal(metadata.alternates?.canonical, origin ? origin + path : undefined);
  assert.equal(metadata.openGraph?.url, origin ? origin + path : undefined);
  const previews = JSON.stringify([metadata.openGraph, metadata.twitter]);
  assert.equal(previews.includes("social_sharing.jpg"), !!origin);
}
