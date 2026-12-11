// Text typed in the admin with light formatting: an empty line starts a paragraph, a single line break stays,
// **bold** and *italic* (added by the admin's « Gras » / « Italique » buttons).
const inline = (text, key) => text.split(/(\*\*[^*\n]+?\*\*|\*[^*\n]+?\*)/g).map((part, i) => {
  if (/^\*\*[^*]+\*\*$/.test(part)) return <strong key={`${key}-${i}`} className="font-semibold text-white">{part.slice(2, -2)}</strong>;
  if (/^\*[^*]+\*$/.test(part)) return <em key={`${key}-${i}`}>{part.slice(1, -1)}</em>;
  return part;
});

const lines = (p, key) => p.split("\n").flatMap((l, i) => (i ? [<br key={`${key}-br${i}`} />, ...inline(l, `${key}-${i}`)] : inline(l, `${key}-${i}`)));

export const paragraphsOf = (text) => (typeof text === "string" ? text : "").replace(/\r\n?/g, "\n").split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);

// First paragraph larger (an introduction), the others in body size.
export const RichText = ({ text, className = "", leadClassName = "", bodyClassName = "", ...rest }) => {
  const paras = paragraphsOf(text);
  if (!paras.length) return null;
  return (
    <div className={className} {...rest}>
      {paras.map((p, i) => <p key={i} className={i === 0 && paras.length > 1 ? leadClassName : bodyClassName}>{lines(p, i)}</p>)}
    </div>
  );
};
