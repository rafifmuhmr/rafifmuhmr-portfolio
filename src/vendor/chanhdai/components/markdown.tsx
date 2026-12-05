import { MarkdownAsync } from "react-markdown"
import rehypeExternalLinks from "rehype-external-links"
import rehypeRaw from "rehype-raw"
import remarkGfm from "remark-gfm"


export function Markdown({ allowRawHtml = true, ...props }: React.ComponentProps<typeof MarkdownAsync> & { allowRawHtml?: boolean }) {
  return (
    <MarkdownAsync
      remarkPlugins={[remarkGfm]}
      rehypePlugins={[
        ...(allowRawHtml ? [rehypeRaw] : []),
        [rehypeExternalLinks, { target: "_blank", rel: "nofollow noopener" }],
      ]}
      {...props}
    />
  )
}
