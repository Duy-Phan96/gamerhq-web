import { Fragment } from "react";
import { parseNewsText, type Inline } from "../lib/news-text";

function Text({ parts }: { parts: Inline[] }) {
  return parts.map((part, index) => {
    if (part.kind === "bold") return <strong key={index}><Text parts={part.parts} /></strong>;
    if (part.kind === "italic") return <em key={index}><Text parts={part.parts} /></em>;
    if (part.kind === "code") return <strong key={index}>{part.text}</strong>;
    if (part.kind === "link") return <a key={index} className="textlink" href={part.href} target="_blank" rel="noopener noreferrer">{part.text}</a>;
    return <Fragment key={index}>{part.text}</Fragment>;
  });
}

export function NewsText({ text }: { text: string }) {
  return parseNewsText(text).map((block, index) => {
    if (block.kind === "heading") return <h3 key={index}><Text parts={block.parts} /></h3>;
    if (block.kind === "list") return <ul key={index}>{block.lines.map((parts, i) => <li key={i}><Text parts={parts} /></li>)}</ul>;
    return <p key={index}>{block.lines.map((parts, i) => <Fragment key={i}>{i > 0 && <br />}<Text parts={parts} /></Fragment>)}</p>;
  });
}
