import type { Element, Root } from "hast"
import { MarkdownAsync } from "react-markdown"
import rehypeExternalLinks from "rehype-external-links"
import rehypeRaw from "rehype-raw"
import remarkGfm from "remark-gfm"


function keepOnlyUnderlineHtml() {
  return function transform(tree: Root) {
    function visit(parent: Root | Element) {
      parent.children = parent.children.map((child) => {
        if (child.type === "element") visit(child)
        if (child.type === "raw" && !/^<\/?u>$/i.test(child.value)) {
          return { type: "text", value: child.value }
        }
        return child
      }) as typeof parent.children
    }

    visit(tree)
  }
}

export function Markdown({ allowRawHtml = true, ...props }: React.ComponentProps<typeof MarkdownAsync> & { allowRawHtml?: boolean }) {
  return (
    <MarkdownAsync
      remarkPlugins={[remarkGfm]}
      rehypePlugins={[
        ...(allowRawHtml ? [rehypeRaw] : [keepOnlyUnderlineHtml, rehypeRaw]),
        [rehypeExternalLinks, { target: "_blank", rel: "nofollow noopener" }],
      ]}
      {...props}
    />
  )
}
