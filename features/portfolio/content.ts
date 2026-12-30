import type { SectionId } from "@/config/project";

export const labels: Record<SectionId, string> = {
  INTRODUCTION: "Introduction",
  PROJECTS: "Projects",
  TECHNICAL_SKILLS: "Skills",
  ABOUT_ME: "About Me",
  CONTACT: "Contact Me",
};
export const links = {
  LinkedIn: "https://www.linkedin.com/in/chittajit-nath/",
  GitHub: "https://github.com/iamchitta07",
  Instagram: "https://www.instagram.com/imchitta07",
  Facebook: "https://www.facebook.com/chittajit.nath.7",
  Email: "mailto:nathchittajit8@gmail.com",
  Résumé: "https://drive.google.com/file/d/1oRf5WMkD0HiO9zrBfDQE09-6zLSUNnHA/view?usp=sharing",
};

export function parsePortfolio(raw: string) {
  const [bio, list] = raw.replaceAll("\r", "").split("\nProjects:");
  const [intro, picture] = bio.split("ProfileImage:");
  const [description, about] = intro.replace("Introduction:", "").split("About Me:");
  const image = (path: string) => path.trim().replace(/^public/, "");
  const projects = list
    .trim()
    .split(/^\d+\. /m)
    .filter(Boolean)
    .map((block) => {
      const [name, details] = block.split(/Description:\s*/i);
      const [summary, stack] = details.split(/Technologies used:\s*/i);
      const [tools, source] = stack.split(/GitHub:\s*/i);
      const [github, rest] = source.split(/CoverImage:\s*/i);
      const [cover, tags] = rest.split(/(?:Portfolio|Profile) tags:\s*/i);
      return {
        name: name.trim().replace(/:$/, ""),
        summary: summary.trim().replaceAll(String.fromCharCode(96), ""),
        tools: tools.trim(),
        github: github.trim(),
        cover: image(cover),
        tags: tags.trim(),
      };
    });
  return {
    intro: description.trim(),
    about: about.trim(),
    picture: image(picture),
    projects,
  };
}
export type Portfolio = ReturnType<typeof parsePortfolio>;
