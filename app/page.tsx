import { readFileSync } from "node:fs";
import Experience from "@/features/world/Experience";
import { parsePortfolio } from "@/features/portfolio/content";
import { pageMetadata } from "@/lib/site";
import { project } from "@/config/project";
export const metadata = pageMetadata("/", project.title);
export default function Home() {
  const content = parsePortfolio(readFileSync("public/info.txt", "utf8"));
  return (
    <main aria-label="The Land of Sand">
      <a className="skip-3d" href="/portfolio">
        Skip the 3D experience and read the portfolio
      </a>
      <h1 className="sr-only">{project.title}</h1>
      <Experience content={content} />
    </main>
  );
}
