import ReactMarkdown from "react-markdown";
import math from "remark-math";
import katex from "rehype-katex";
export default function Markdown({ text }: { text: string }) {
  return (
    <div className="flow">
      <ReactMarkdown
        remarkPlugins={[math]}
        rehypePlugins={[katex]}
        disallowedElements={["img"]}
      >
        {text}
      </ReactMarkdown>
    </div>
  );
}
