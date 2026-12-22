/** Text whose words light up one by one; needs a pinned data-motion ancestor. */
export function LitText({ text, className = "" }: { text: string; className?: string }) {
  const words = text.trim().split(/\s+/);
  return (
    <p className={`lit ${className}`} style={{ "--words": words.length } as React.CSSProperties}>
      {words.map((word, index) => (
        <span key={index} style={{ "--word": index } as React.CSSProperties}>
          {word}{" "}
        </span>
      ))}
    </p>
  );
}
