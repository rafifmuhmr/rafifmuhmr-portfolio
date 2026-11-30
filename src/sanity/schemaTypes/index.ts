import type { SchemaTypeDefinition } from "sanity";
import { blogArticle } from "./blog-article";
import { bookmark } from "./bookmark";
import { book } from "./book";
import { education } from "./education";
import { experience } from "./experience";
import { project } from "./project";
import { recognition } from "./recognition";
import { faq, service } from "./service-content";

export const schema: { types: SchemaTypeDefinition[] } = {
  types: [book, project, blogArticle, bookmark, experience, education, recognition, service, faq],
};
