import type { InventoryFilter, ItemFormat } from '@educational-arena/shared';
import type { QuestionScope } from '../questions/question-scope.js';

export const INVENTORY_READER = Symbol('INVENTORY_READER');

/** What the inventory needs of one usable question; `topicIds` holds primary and secondary topics. */
export type InventoryEntry = {
  itemFormat: ItemFormat;
  cognitiveLevel: string;
  topicIds: string[];
};

export interface InventoryReader {
  /** Live questions of the subject in scope, outside the `secret` layer, matching the filter. */
  listUsable(
    subjectId: string,
    filter: InventoryFilter,
    scope: QuestionScope,
  ): Promise<InventoryEntry[]>;
}
