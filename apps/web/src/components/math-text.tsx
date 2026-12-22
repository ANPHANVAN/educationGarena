import katex from 'katex';

type MathSegment =
  | { kind: 'text'; text: string }
  | { kind: 'math'; tex: string; isDisplay: boolean };

const MATH_DELIMITERS = /\$\$([\s\S]+?)\$\$|\$([^$\n]+?)\$/g;

/** Splits plain text into text runs and `$…$` (inline) / `$$…$$` (display) formulas. */
function splitMathSegments(source: string): MathSegment[] {
  const segments: MathSegment[] = [];
  let cursor = 0;
  for (const match of source.matchAll(MATH_DELIMITERS)) {
    if (match.index > cursor) segments.push({ kind: 'text', text: source.slice(cursor, match.index) });
    const displayTex = match[1];
    segments.push(
      displayTex === undefined
        ? { kind: 'math', tex: match[2] ?? '', isDisplay: false }
        : { kind: 'math', tex: displayTex, isDisplay: true },
    );
    cursor = match.index + match[0].length;
  }
  if (cursor < source.length) segments.push({ kind: 'text', text: source.slice(cursor) });
  return segments;
}

function renderTex(tex: string, isDisplay: boolean): string {
  return katex.renderToString(tex, {
    displayMode: isDisplay,
    throwOnError: false,
    trust: false,
    strict: 'ignore',
  });
}

type MathTextProps = { text: string; className?: string };

/** Text + LaTeX (no markdown/HTML). KaTeX output is generated with `trust: false`. */
export function MathText({ text, className = '' }: MathTextProps) {
  return (
    <span className={`whitespace-pre-wrap break-words ${className}`}>
      {splitMathSegments(text).map((segment, index) =>
        segment.kind === 'text' ? (
          <span key={index}>{segment.text}</span>
        ) : (
          <span
            key={index}
            className={segment.isDisplay ? 'my-2 block overflow-x-auto' : undefined}
            dangerouslySetInnerHTML={{ __html: renderTex(segment.tex, segment.isDisplay) }}
          />
        ),
      )}
    </span>
  );
}
