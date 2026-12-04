import { strict as assert } from "node:assert";
import { test } from "node:test";
import { parseProjectInput } from "@/app/desk/projects/project-input";
import {
  matchedProjectNarrative, projectNarrativeFields, projectNarrativeFromText,
  projectNarrativeText, readProjectNarrative,
} from "./project-narrative";

test("rich project copy and reordered lists survive submission in both languages", () => {
  const data = new FormData();
  data.set("title", "Project");
  const legacy = "Existing paragraph\nSecond paragraph";
  for (const field of projectNarrativeFields) {
    for (const locale of ["en", "id"]) {
      data.set(`narrative.${field}.${locale}`, JSON.stringify(projectNarrativeFromText(legacy)));
    }
  }
  const overview = {
    type: "doc",
    content: [{
      type: "bulletList",
      content: [{
        type: "listItem",
        content: [{
          type: "paragraph",
          content: [{ type: "text", text: "Result", marks: [{ type: "bold" }, { type: "link", attrs: { href: "https://example.com" } }] }],
        }],
      }],
    }],
  };
  data.set("narrative.overview.en", JSON.stringify(overview));
  data.append("tags.en", " Second ");
  data.append("tags.en", "First");
  data.append("deliverables.id", "Prototipe");

  const { changes } = parseProjectInput(data, "12345678");
  assert.deepEqual(changes.overview, { en: "Result", id: legacy });
  assert.deepEqual(changes.tags, { en: ["Second", "First"], id: [] });
  assert.deepEqual(changes.deliverables, { en: [], id: ["Prototipe"] });
  const rich = (changes.narrative as { overview: { en: string } }).overview.en;
  assert.deepEqual(matchedProjectNarrative(rich, "Result"), overview);
  assert.equal(matchedProjectNarrative(rich, "Changed in Studio"), undefined);
});

test("existing project copy converts without losing paragraph breaks", () => {
  const legacy = "First paragraph\n\nSecond paragraph";
  const parsed = readProjectNarrative(JSON.stringify(projectNarrativeFromText(legacy)));
  assert.equal(parsed && projectNarrativeText(parsed), legacy);
});

test("project narrative rejects unsafe links and unsupported nodes", () => {
  const raw = (child: object) => JSON.stringify({ type: "doc", content: [{ type: "paragraph", content: [child] }] });
  assert.equal(readProjectNarrative(raw({ type: "text", text: "Link", marks: [{ type: "link", attrs: { href: "javascript:alert(1)" } }] })), undefined);
  assert.equal(readProjectNarrative(raw({ type: "image", attrs: { src: "https://example.com/file.png" } })), undefined);
});
