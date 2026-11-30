import type { SchemaTypeDefinition } from "sanity";
import { blogArticle } from "./blog-article";
import { book } from "./book";
import { project } from "./project";

export const schema: { types: SchemaTypeDefinition[] } = {
  types: [book, project, blogArticle],
};
