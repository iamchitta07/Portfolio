import {
  FaLinkedin,
  FaGithub,
  FaInstagram,
  FaFacebook,
  FaEnvelope,
  FaGoogleDrive,
} from "react-icons/fa6";
function Resume() {
  return (
    <a className="resume" href={links.Résumé} target="_blank" rel="noreferrer">
      <FaGoogleDrive aria-hidden />
      Resume
    </a>
  );
}
const icons = {
  LinkedIn: FaLinkedin,
  GitHub: FaGithub,
  Instagram: FaInstagram,
  Facebook: FaFacebook,
  Email: FaEnvelope,
};
const skills = [
  ["figma", "Figma"],
  ["blender", "Blender"],
  ["js", "JavaScript"],
  ["vscode", "VS Code"],
  ["nextjs", "Next.js"],
  ["react", "React"],
  ["threejs", "Three.js"],
  ["go", "Golang"],
  ["python", "Python"],
  ["cpp", "C++"],
  ["postgres", "PostgreSQL"],
  ["linux", "Linux"],
  ["photoshop", "Photoshop"],
  ["ollama", "Ollama"],
  ["docker", "Docker"],
  ["git", "Git"],
];
import Image from "next/image";
import { links, type Portfolio } from "./content";
import type { SectionId } from "@/config/project";

export function Socials() {
  return (
    <nav className="socials" aria-label="Social links">
      {Object.entries(links).map(([name, href]) => {
        if (name === "Résumé") return <Resume key={name} />;
        const Icon = icons[name as keyof typeof icons];
        return (
          <a title={name} aria-label={name} key={name} href={href} target="_blank" rel="noreferrer">
            <Icon aria-hidden />
          </a>
        );
      })}
    </nav>
  );
}

export function Article({ id, data }: { id: SectionId; data: Portfolio }) {
  if (id === "CONTACT")
    return (
      <>
        <p className="available">Open to work</p>
        <p>
          I’m looking for software engineering (SWE) and software development engineer (SDE) roles.
          I’m also interested in interactive design, from 2D interfaces to immersive 3D worlds.
        </p>
        <p>
          Have a role in mind or a project you’d like to build together? Send me an email or connect
          with me on LinkedIn.
        </p>
        <Socials />
      </>
    );
  if (id === "PROJECTS")
    return (
      <>
        {data.projects.map((p) => (
          <article key={p.github}>
            <Image unoptimized width={800} height={450} src={encodeURI(p.cover)} alt={p.name} />
            <h3>{p.name}</h3>
            <p>{p.summary}</p>
            <details>
              <summary>Technologies & tags</summary>
              <p>{p.tools}</p>
              <small>{p.tags}</small>
            </details>
            <a
              title="GitHub"
              aria-label={p.name + " on GitHub"}
              href={p.github}
              target="_blank"
              rel="noreferrer"
            >
              <FaGithub aria-hidden />
            </a>
          </article>
        ))}
      </>
    );
  if (id === "TECHNICAL_SKILLS")
    return (
      <ul className="skills">
        {skills.map(([file, label], i) => (
          <li key={file} style={{ animationDelay: i * 35 + "ms" }}>
            <Image unoptimized src={"/logos/" + file + ".svg"} width={44} height={44} alt="" />
            {label}
          </li>
        ))}
      </ul>
    );
  return (
    <>
      <Image
        unoptimized
        className="portrait"
        src={data.picture}
        width={160}
        height={160}
        alt="Chittajit Nath"
      />
      <p>{id === "INTRODUCTION" ? data.intro : data.about}</p>
      <Resume />
    </>
  );
}
