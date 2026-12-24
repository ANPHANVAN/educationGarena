import Link from 'next/link';
import type {
  BankLookups,
  BankSubject,
  InventoryGrid as InventoryGridData,
  InventoryQuery,
  ItemFormat,
} from '@educational-arena/shared';
import { toQuestionSearch } from '../question-query';

type InventoryGridProps = {
  grid: InventoryGridData;
  subject: BankSubject;
  itemFormat: ItemFormat;
  query: InventoryQuery;
  lookups: BankLookups;
};

/** Topic × level table for one format; every cell links to the matching approved questions. */
export function InventoryGrid({ grid, subject, itemFormat, query, lookups }: InventoryGridProps) {
  const countOf = (topicId: string, cognitiveLevel: string) =>
    grid.cells.find(
      (cell) =>
        cell.topicId === topicId &&
        cell.itemFormat === itemFormat &&
        cell.cognitiveLevel === cognitiveLevel,
    )?.count ?? 0;
  const roots = subject.topics.filter((topic) => topic.parentId === null);
  const rows = roots.flatMap((root) => [
    { topic: root, isChild: false },
    ...subject.topics
      .filter((topic) => topic.parentId === root.id)
      .map((topic) => ({ topic, isChild: true })),
  ]);

  return (
    <div className="overflow-x-auto rounded-lg border border-line bg-surface">
      <table className="w-full min-w-xl border-collapse text-sm">
        <thead>
          <tr className="border-b border-line bg-sunken text-left">
            <th scope="col" className="px-4 py-3 font-medium text-ink-muted">
              Chủ đề
            </th>
            {lookups.cognitiveLevels.map((level) => (
              <th
                key={level.code}
                scope="col"
                className="px-2 py-3 text-center font-medium text-ink-muted"
              >
                {level.name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {rows.map(({ topic, isChild }) => (
            <tr key={topic.id}>
              <th
                scope="row"
                className={`px-4 py-2 text-left font-normal ${isChild ? 'pl-8 text-ink-muted' : 'font-medium text-ink'}`}
              >
                {topic.name}
              </th>
              {lookups.cognitiveLevels.map((level) => {
                const count = countOf(topic.id, level.code);
                const isEnough = count >= grid.minPerCell;
                const href = `/app/bank${toQuestionSearch({
                  subjectId: subject.id,
                  topicId: topic.id,
                  itemFormat,
                  cognitiveLevel: level.code,
                  ownershipLayer: query.ownershipLayer,
                  status: 'approved',
                })}`;
                return (
                  <td key={level.code} className="p-1 text-center">
                    <Link
                      href={href}
                      aria-label={`${topic.name}, ${level.name}: ${count} câu, ${isEnough ? 'đủ' : 'thiếu'}`}
                      className={`flex min-h-11 flex-col items-center justify-center rounded-md px-2 py-1 tabular-nums hover:ring-1 hover:ring-line-strong ${
                        isEnough ? 'bg-correct-subtle text-correct' : 'bg-pen-subtle text-pen'
                      }`}
                    >
                      <span className="text-base font-semibold">{count}</span>
                      <span className="text-xs">
                        {isEnough ? 'đủ' : `thiếu ${grid.minPerCell - count}`}
                      </span>
                    </Link>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
