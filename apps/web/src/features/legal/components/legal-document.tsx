import type { LegalDocumentContent } from '../content';

export function LegalDocument({ document }: { document: LegalDocumentContent }) {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-6 py-12">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl">{document.title}</h1>
        <p className="text-sm text-ink-muted">
          Phiên bản <span className="font-mono tabular-nums">{document.version}</span>
        </p>
      </div>
      <p className="font-serif text-base text-ink">{document.summary}</p>
      {document.sections.map((section) => (
        <section key={section.heading} className="flex flex-col gap-2">
          <h2 className="text-xl">{section.heading}</h2>
          <ul className="flex list-disc flex-col gap-2 pl-6 font-serif text-base text-ink">
            {section.points.map((point) => (
              <li key={point}>{point}</li>
            ))}
          </ul>
        </section>
      ))}
    </main>
  );
}
