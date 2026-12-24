import Link from 'next/link';
import {
  PAGE_SIZE_DEFAULT,
  type BankLookups,
  type QuestionListQuery,
} from '@educational-arena/shared';
import { Button } from '@/components/ui/button';
import { SelectField } from '@/components/ui/select-field';
import { QUESTION_STATUS_LABELS } from '../labels';
import { listTopicOptions } from '../topics';

type QuestionFiltersProps = { lookups: BankLookups; query: QuestionListQuery };

/** Plain GET form: filtering works without client JavaScript and keeps the URL shareable. */
export function QuestionFilters({ lookups, query }: QuestionFiltersProps) {
  const subject = lookups.subjects.find((candidate) => candidate.id === query.subjectId);
  const topicSubjects = subject ? [subject] : lookups.subjects;

  return (
    <form
      method="get"
      action="/app/bank"
      className="grid gap-3 rounded-lg border border-line bg-surface p-4 sm:grid-cols-2 lg:grid-cols-4"
    >
      <SelectField label="Môn" name="subjectId" defaultValue={query.subjectId ?? ''}>
        <option value="">Tất cả</option>
        {lookups.subjects.map((option) => (
          <option key={option.id} value={option.id}>
            {option.name}
          </option>
        ))}
      </SelectField>
      <SelectField label="Chủ đề" name="topicId" defaultValue={query.topicId ?? ''}>
        <option value="">Tất cả</option>
        {topicSubjects.map((topicSubject) => (
          <optgroup key={topicSubject.id} label={topicSubject.name}>
            {listTopicOptions(topicSubject).map((topic) => (
              <option key={topic.id} value={topic.id}>
                {topic.label}
              </option>
            ))}
          </optgroup>
        ))}
      </SelectField>
      <SelectField label="Mức độ" name="cognitiveLevel" defaultValue={query.cognitiveLevel ?? ''}>
        <option value="">Tất cả</option>
        {lookups.cognitiveLevels.map((option) => (
          <option key={option.code} value={option.code}>
            {option.name}
          </option>
        ))}
      </SelectField>
      <SelectField label="Dạng thức" name="itemFormat" defaultValue={query.itemFormat ?? ''}>
        <option value="">Tất cả</option>
        {lookups.itemFormats.map((option) => (
          <option key={option.code} value={option.code}>
            {option.name}
          </option>
        ))}
      </SelectField>
      <SelectField label="Lớp sở hữu" name="ownershipLayer" defaultValue={query.ownershipLayer ?? ''}>
        <option value="">Tất cả</option>
        {lookups.ownershipLayers.map((option) => (
          <option key={option.code} value={option.code}>
            {option.name}
          </option>
        ))}
      </SelectField>
      <SelectField label="Trạng thái" name="status" defaultValue={query.status ?? ''}>
        <option value="">Tất cả</option>
        {Object.entries(QUESTION_STATUS_LABELS).map(([status, label]) => (
          <option key={status} value={status}>
            {label}
          </option>
        ))}
      </SelectField>
      {query.stimulusId ? (
        <input type="hidden" name="stimulusId" value={query.stimulusId} />
      ) : null}
      {query.pageSize !== PAGE_SIZE_DEFAULT ? (
        <input type="hidden" name="pageSize" value={query.pageSize} />
      ) : null}
      <div className="flex items-end gap-2 sm:col-span-2">
        <Button type="submit" variant="secondary">
          Lọc câu hỏi
        </Button>
        <Link
          href="/app/bank"
          className="inline-flex min-h-11 items-center px-2 text-sm font-medium text-primary underline-offset-2 hover:underline"
        >
          Bỏ lọc
        </Link>
      </div>
    </form>
  );
}
