import type {MetadataRoute} from "next";
import {getWorkProjects} from "@/lib/get-work-projects";
import {projectUrl} from "@/lib/project-markdown";
import {site} from "@/config/site";
import {getBlogPosts} from "@/lib/get-blog-posts";
import {routing} from "@/i18n/routing";
import {blogUrl} from "@/lib/blog-markdown";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [projects, posts] = await Promise.all([getWorkProjects(), getBlogPosts()]);
  const published = posts.filter((post) => !post.preview);
  return [
    ...routing.locales.map((locale) => ({
      url: `${site.url}/${locale}`,
      alternates: {languages: {en: `${site.url}/en`, id: `${site.url}/id`, "x-default": `${site.url}/en`}},
    })),
    ...[
      ...["about", "services", "bookmarks", "bookshelf"].map((path) => ({
        en: `${site.url}/en/${path}`,
        id: `${site.url}/id/${path}`,
      })),
      {en: `${site.url}/en/work`, id: `${site.url}/id/karya`},
      ...projects.map((project) => ({en: projectUrl(project, "en"), id: projectUrl(project, "id")})),
    ].flatMap((languages) => routing.locales.map((locale) => ({
      url: languages[locale],
      alternates: {languages},
    }))),
    ...(published.length ? routing.locales.map((locale) => ({
      url: `${site.url}/${locale}/blog`,
      alternates: {languages: {en: `${site.url}/en/blog`, id: `${site.url}/id/blog`}},
    })) : []),
    ...published.flatMap((post) => routing.locales.map((locale) => ({
      url: blogUrl(post, locale),
      alternates: {languages: {en: blogUrl(post, "en"), id: blogUrl(post, "id")}},
    }))),
  ];
}
