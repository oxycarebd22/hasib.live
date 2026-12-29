export function getReadingTime(content: string): number {
  const wordsPerMinute = 200;
  const words = content.trim().split(/\s+/).length;
  return Math.max(1, Math.ceil(words / wordsPerMinute));
}

export function ReadingTime({ content, className }: { content: string; className?: string }) {
  const minutes = getReadingTime(content);
  return (
    <span className={className} style={{ color: "var(--muted)", fontSize: "0.82rem" }}>
      {minutes} min read
    </span>
  );
}
