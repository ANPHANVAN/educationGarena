import {
  INVENTORY_OWNERSHIP_LAYERS,
  type InventoryFilter,
} from '@educational-arena/shared';
import type {
  InventoryEntry,
  InventoryReader,
} from '../ports/inventory.reader.js';
import { isInScope, type QuestionScope } from '../questions/question-scope.js';
import type { InMemoryQuestionRepository } from './in-memory-question.repository.js';

const COUNTED_LAYERS: readonly string[] = INVENTORY_OWNERSHIP_LAYERS;

/** Test helper: InventoryReader over the in-memory question rows. */
export class InMemoryInventoryReader implements InventoryReader {
  constructor(private readonly questions: InMemoryQuestionRepository) {}

  async listUsable(
    subjectId: string,
    filter: InventoryFilter,
    scope: QuestionScope,
  ): Promise<InventoryEntry[]> {
    return [...this.questions.rows.values()]
      .filter(
        (row) =>
          !row.deletedAt &&
          row.subjectId === subjectId &&
          (filter.ownershipLayer
            ? row.ownershipLayer === filter.ownershipLayer
            : COUNTED_LAYERS.includes(row.ownershipLayer)) &&
          (!filter.gradeCode || row.gradeCodes.includes(filter.gradeCode)) &&
          isInScope(row, scope),
      )
      .map((row) => ({
        itemFormat: row.itemFormat,
        cognitiveLevel: row.cognitiveLevel,
        topicIds: row.topicIds,
      }));
  }
}
