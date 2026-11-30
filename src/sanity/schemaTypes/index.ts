import type { SchemaTypeDefinition } from "sanity";
import { blogArticle } from "./blog-article";
import { bookmark } from "./bookmark";
import { book } from "./book";
import { education } from "./education";
import { experience } from "./experience";
import { project } from "./project";
import { recognition } from "./recognition";

export const schema: { types: SchemaTypeDefinition[] } = {
  types: [book, project, blogArticle, bookmark, experience, education, recognition],
};
