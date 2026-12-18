import { projects as staticProjects } from "@/data/projects";

export function isPublicProject(project) {
  if (!project) return false;
  const id = (project.id || "").toLowerCase();
  const slug = (project.slug || "").toLowerCase();
  const url = (project.url || "").toLowerCase();
  const liveUrl = (project.liveUrl || "").toLowerCase();
  const textBlob = [
    project.title,
    project.description,
    project.tagline,
    project.longDescription,
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();

  return (
    id !== "tithyniloy" &&
    slug !== "tithyniloy" &&
    id !== "vt" &&
    slug !== "vt" &&
    id !== "portfolio" &&
    slug !== "portfolio" &&
    !url.includes("tithyniloy") &&
    !liveUrl.includes("tithyniloy") &&
    !url.includes("/vt") &&
    !liveUrl.includes("/vt") &&
    !url.includes("niloykm.vercel.app") &&
    !liveUrl.includes("niloykm.vercel.app") &&
    !/gen\s*stella|co-?founder/i.test(textBlob)
  );
}

export function getPublicProjects(source = staticProjects) {
  return Array.isArray(source) ? source.filter(isPublicProject) : [];
}
