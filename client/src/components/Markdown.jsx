import RunnableCode from "./RunnableCode.jsx";

// `kod` va **qalin** bo'laklari
export function Inline({ text }) {
  return text.split(/(`[^`]+`|\*\*[^*]+\*\*)/g).map((p, i) =>
    p.startsWith("`") ? <code key={i}>{p.slice(1, -1)}</code> : p.startsWith("**") ? <b key={i}>{p.slice(2, -2)}</b> : p);
}

// Kichik markdown: sarlavha, abzats, ro'yxat va ishga tushiriladigan kod bloklari
export default function Markdown({ source }) {
  const lines = source.replace(/\r/g, "").split("\n");
  const out = [];
  let i = 0, key = 0;
  while (i < lines.length) {
    const line = lines[i];
    const fence = /^```(\w+)\s*$/.exec(line);
    if (fence) {
      const buf = []; i++;
      while (i < lines.length && !lines[i].startsWith("```")) buf.push(lines[i++]);
      i++;
      out.push(<RunnableCode key={key++} language={fence[1]} code={buf.join("\n")} />);
      continue;
    }
    const h = /^(#{1,3})\s+(.*)$/.exec(line);
    if (h) { out.push(h[1].length === 1 ? <h1 key={key++} className="mb-3">{h[2]}</h1> : <h2 key={key++} className="mt-7 mb-2">{h[2]}</h2>); i++; continue; }
    if (/^[-*]\s+/.test(line)) {
      const items = [];
      while (i < lines.length && /^[-*]\s+/.test(lines[i])) items.push(lines[i++].replace(/^[-*]\s+/, ""));
      out.push(<ul key={key++} className="my-3 list-disc pl-6">{items.map((t, n) => <li key={n}><Inline text={t} /></li>)}</ul>);
      continue;
    }
    if (!line.trim()) { i++; continue; }
    const para = [];
    while (i < lines.length && lines[i].trim() && !/^(#{1,3}\s|```|[-*]\s)/.test(lines[i])) para.push(lines[i++]);
    out.push(<p key={key++} className="my-3 text-[16px] leading-7"><Inline text={para.join(" ")} /></p>);
  }
  return <article className="max-w-3xl">{out}</article>;
}
