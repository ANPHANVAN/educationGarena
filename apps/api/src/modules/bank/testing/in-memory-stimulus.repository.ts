import { OWNERSHIP_LAYERS, QUESTION_STATUSES } from '@educational-arena/shared';
import type { PageRequest } from '../ports/question.repository.js';
import type {
  StimulusDraft,
  StimulusListFilter,
  StimulusRecord,
  StimulusRepository,
} from '../ports/stimulus.repository.js';
import type { InMemoryQuestionRepository } from './in-memory-question.repository.js';

type StoredStimulus = StimulusDraft & {
  id: string;
  createdById: string;
  organizationId: string | null;
  updatedAt: Date;
  deletedAt: Date | null;
};

/** Test helper: StimulusRepository kept in a Map; usage is derived from the question repository. */
export class InMemoryStimulusRepository implements StimulusRepository {
  readonly rows = new Map<string, StoredStimulus>();
  private nextId = 1;

  constructor(private readonly questions: InMemoryQuestionRepository) {}

  async create(
    stimulus: StimulusDraft & {
      createdById: string;
      organizationId: string | null;
    },
  ): Promise<string> {
    const id = `00000000-0000-4000-9000-${String(this.nextId++).padStart(12, '0')}`;
    this.rows.set(id, {
      id,
      subjectId: stimulus.subjectId,
      content: stimulus.content,
      bundlePolicy: stimulus.bundlePolicy,
      createdById: stimulus.createdById,
      organizationId: stimulus.organizationId,
      updatedAt: new Date('2026-12-22T00:00:00.000Z'),
      deletedAt: null,
    });
    return id;
  }

  async update(stimulusId: string, stimulus: StimulusDraft): Promise<void> {
    const existing = this.rows.get(stimulusId);
    if (!existing) throw new Error(`Missing stimulus ${stimulusId}`);
    this.rows.set(stimulusId, {
      ...existing,
      subjectId: stimulus.subjectId,
      content: stimulus.content,
      bundlePolicy: stimulus.bundlePolicy,
    });
  }

  async findById(stimulusId: string): Promise<StimulusRecord | null> {
    const row = this.rows.get(stimulusId);
    return row && !row.deletedAt ? this.toRecord(row) : null;
  }

  async listReadable(
    filter: StimulusListFilter,
    readerId: string,
    page: PageRequest,
  ): Promise<{ items: StimulusRecord[]; total: number }> {
    const matching = [...this.rows.values()]
      .filter(
        (row) =>
          !row.deletedAt &&
          (!filter.subjectId || row.subjectId === filter.subjectId),
      )
      .map((row) => this.toRecord(row))
      .filter(
        (record) =>
          record.createdById === readerId || record.usedBySystemApproved,
      );
    const start = (page.page - 1) * page.pageSize;
    return {
      items: matching.slice(start, start + page.pageSize),
      total: matching.length,
    };
  }

  async softDelete(
    stimulusId: string,
    deletion: { deletedAt: Date },
  ): Promise<void> {
    const row = this.rows.get(stimulusId);
    if (row) row.deletedAt = deletion.deletedAt;
  }

  private toRecord(row: StoredStimulus): StimulusRecord {
    const users = [...this.questions.rows.values()].filter(
      (question) => !question.deletedAt && question.stimulusId === row.id,
    );
    return {
      id: row.id,
      subjectId: row.subjectId,
      content: row.content,
      bundlePolicy: row.bundlePolicy,
      createdById: row.createdById,
      organizationId: row.organizationId,
      authorName: `Author ${row.createdById}`,
      questionCount: users.length,
      usedBySystemApproved: users.some(
        (question) =>
          question.ownershipLayer === OWNERSHIP_LAYERS.SYSTEM &&
          question.status === QUESTION_STATUSES.APPROVED,
      ),
      updatedAt: row.updatedAt,
    };
  }
}
