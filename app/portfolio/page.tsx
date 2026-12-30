import { readFileSync } from "node:fs";
import { sections } from "@/config/project";
import { labels, links, parsePortfolio } from "@/features/portfolio/content";
import { Article } from "@/features/portfolio/Article";
import { origin, pageMetadata } from "@/lib/site";
export const metadata = pageMetadata(
  "/portfolio",
  "Chittajit Nath | Software Engineering & Interactive Design",
);
export default function PortfolioPage() {
  const data = parsePortfolio(readFileSync("public/info.txt", "utf8"));
  const schema = {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    url: origin ? origin + "/portfolio" : undefined,
    mainEntity: {
      "@type": "Person",
      name: "Chittajit Nath",
      description: data.intro,
      image: origin ? origin + data.picture : undefined,
      sameAs: [links.LinkedIn, links.GitHub, links.Instagram, links.Facebook],
    },
  };
  return (
    <main className="reader" id="top">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }}
      />
      <header>
        <a href="/">Explore The Land of Sand in 3D</a>
        <h1>Chittajit Nath</h1>
        <nav aria-label="Portfolio sections">
          {sections.map((id) => (
            <a key={id} href={"#" + id}>
              {labels[id]}
            </a>
          ))}
        </nav>
      </header>
      {sections.map((id) => (
        <section className="folio" id={id} key={id} tabIndex={-1} aria-labelledby={id + "-title"}>
          <h2 id={id + "-title"}>{labels[id]}</h2>
          <Article id={id} data={data} />
        </section>
      ))}
      <a href="#top">Back to top ↑</a>
    </main>
  );
}
