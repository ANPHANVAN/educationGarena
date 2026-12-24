import type { LookupOption } from '@educational-arena/shared';

export const CLASSIFICATION_REPOSITORY = Symbol('CLASSIFICATION_REPOSITORY');

/** Code lookup tables that classify a question (schema v2: owned by taxonomy). */
export type ClassificationLookups = {
  itemFormats: LookupOption[];
  cognitiveLevels: LookupOption[];
  gradeLevels: LookupOption[];
  ownershipLayers: LookupOption[];
  competencies: LookupOption[];
};

export interface ClassificationRepository {
  listClassificationLookups(): Promise<ClassificationLookups>;
}
