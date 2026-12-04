import { cache } from "react";
import { projects, type PortfolioProject } from "@/config/projects";
import { client } from "@/sanity/lib/client";

type WorkProject = PortfolioProject & { featured: boolean };
type PublishedProject = Omit<WorkProject, "href" | "featured" | "format" | "tool" | "tags" | "gallery"> & {
  featured: boolean | null;
  format: WorkProject["format"] | null;
  tool: string | null;
  tags: Partial<WorkProject["tags"]> | null;
  gallery: string[] | null;
};

const localProjects: WorkProject[] = projects.map((project) => ({
  ...project,
  featured: project.slug === "pulseco" || project.slug === "payra",
}));

export const workProjectsTag = "work-projects";

export const getWorkProjects = cache(async (): Promise<WorkProject[]> => {
  try {
    const published = await client
      .withConfig({ useCdn: false, perspective: "published" })
      .fetch<PublishedProject[]>(
        `*[_type == "project" && defined(slug.current) && defined(cover.asset->url)]
          | order(year desc, slug.current asc) {
          "slug": slug.current,
          title, category, platform, format, year, timeline, role, scope, tool,
          featured, sourceUrl, subtitle, description, tags,
          overview, challenge, process, solution, deliverables, reflection, narrative,
          "cover": cover.asset->url,
          "gallery": gallery[defined(asset->url)].asset->url
        }`,
        {},
        { next: { revalidate: 60, tags: [workProjectsTag] } },
      );

    const ordered = published.map(({ featured, format, tool, tags, gallery, ...project }) => ({
      ...project,
      href: `/work/${project.slug}`,
      featured: featured ?? false,
      format: format ?? undefined,
      tool: tool ?? undefined,
      tags: { en: tags?.en ?? [], id: tags?.id ?? [] },
      gallery: gallery ?? [],
    } satisfies WorkProject));

    // Keep the established display order for the original projects.
    const ranks = new Map(localProjects.map(({ slug }, index) => [slug, index]));
    return ordered
      .sort((a, b) => (ranks.get(a.slug) ?? ranks.size) - (ranks.get(b.slug) ?? ranks.size));
  } catch (error) {
    console.error("Could not load published projects from Sanity", error);
    return localProjects;
  }
});
