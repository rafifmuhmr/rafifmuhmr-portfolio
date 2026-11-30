import type { SchemaTypeDefinition } from "sanity";
import { blogArticle } from "./blog-article";
import { bookmark } from "./bookmark";
import { book } from "./book";
import { experience } from "./experience";
import { project } from "./project";

export const schema: { types: SchemaTypeDefinition[] } = {
  types: [book, project, blogArticle, bookmark, experience],
};
