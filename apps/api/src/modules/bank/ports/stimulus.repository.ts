import type { BundlePolicy } from '@educational-arena/shared';
import type { PageRequest } from './question.repository.js';

export const STIMULUS_REPOSITORY = Symbol('STIMULUS_REPOSITORY');

export type StimulusDraft = {
  subjectId: string;
  content: string;
  bundlePolicy: BundlePolicy;
};

export type StimulusRecord = StimulusDraft & {
  id: string;
  createdById: string;
  organizationId: string | null;
  authorName: string;
  /** Live questions pointing at the stimulus. */
  questionCount: number;
  /** True when a live, approved system question uses it, which makes it readable by everyone. */
  usedBySystemApproved: boolean;
  updatedAt: Date;
};

export type StimulusListFilter = { subjectId?: string };

export interface StimulusRepository {
  create(
    stimulus: StimulusDraft & {
      createdById: string;
      organizationId: string | null;
    },
  ): Promise<string>;
  update(
    stimulusId: string,
    stimulus: StimulusDraft & { updatedById: string },
  ): Promise<void>;
  /** Live (not soft-deleted) stimulus, or null. */
  findById(stimulusId: string): Promise<StimulusRecord | null>;
  /** Live stimuli the reader wrote or that an approved system question uses. */
  listReadable(
    filter: StimulusListFilter,
    readerId: string,
    page: PageRequest,
  ): Promise<{ items: StimulusRecord[]; total: number }>;
  softDelete(
    stimulusId: string,
    deletion: { deletedById: string; deletedAt: Date },
  ): Promise<void>;
}
