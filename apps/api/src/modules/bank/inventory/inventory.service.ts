import { Inject, Injectable } from '@nestjs/common';
import {
  APP_SETTING_DEFAULTS,
  APP_SETTING_KEYS,
  type InventoryCell,
  type InventoryCellKey,
  type InventoryFilter,
  type InventoryGrid,
  type InventoryQuery,
} from '@educational-arena/shared';
import {
  APP_SETTINGS,
  type AppSettingsPort,
} from '#modules/settings/ports/app-settings.port.js';
import { TaxonomyService } from '#modules/taxonomy/taxonomy.service.js';
import { toFieldValidationError } from '#platform/errors/validation-error.js';
import type { BankActor } from '../bank-actor.js';
import {
  INVENTORY_READER,
  type InventoryEntry,
  type InventoryReader,
} from '../ports/inventory.reader.js';
import { inventoryScope } from '../questions/question-scope.js';

function toCellKey(cell: InventoryCellKey): string {
  return `${cell.topicId}|${cell.itemFormat}|${cell.cognitiveLevel}`;
}

/**
 * Count per cell, where a topic's cell also holds the questions of its descendants.
 * A question tagged with several topics under one parent counts once in the parent's cell.
 */
function countCells(
  entries: readonly InventoryEntry[],
  parentById: ReadonlyMap<string, string | null>,
): Map<string, InventoryCell> {
  const withAncestors = (topicId: string) => {
    const topicIds: string[] = [];
    for (
      let current: string | null = topicId;
      current;
      current = parentById.get(current) ?? null
    ) {
      topicIds.push(current);
    }
    return topicIds;
  };
  const cells = new Map<string, InventoryCell>();
  for (const entry of entries) {
    for (const topicId of new Set(entry.topicIds.flatMap(withAncestors))) {
      const key = {
        topicId,
        itemFormat: entry.itemFormat,
        cognitiveLevel: entry.cognitiveLevel,
      };
      const cell = cells.get(toCellKey(key)) ?? { ...key, count: 0 };
      cell.count += 1;
      cells.set(toCellKey(key), cell);
    }
  }
  return cells;
}

/** Usable-question counts per topic × format × level; read by the bank UI and by exam matrices (M4). */
@Injectable()
export class InventoryService {
  constructor(
    @Inject(INVENTORY_READER) private readonly reader: InventoryReader,
    @Inject(APP_SETTINGS) private readonly settings: AppSettingsPort,
    private readonly taxonomy: TaxonomyService,
  ) {}

  async getGrid(
    query: InventoryQuery,
    actor: BankActor,
  ): Promise<InventoryGrid> {
    const { subjectId, ...filter } = query;
    const [entries, parentById, minPerCell] = await Promise.all([
      this.reader.listUsable(subjectId, filter, inventoryScope(actor)),
      this.loadTopicParents(subjectId),
      this.settings.getOrDefault(
        APP_SETTING_KEYS.BANK_INVENTORY_MIN_PER_CELL,
        APP_SETTING_DEFAULTS[APP_SETTING_KEYS.BANK_INVENTORY_MIN_PER_CELL],
      ),
    ]);
    return {
      subjectId,
      minPerCell,
      cells: [...countCells(entries, parentById).values()],
      totalQuestions: entries.length,
    };
  }

  /** Counts in the order of `cells`; for exam matrices, which call it in-process. */
  async countByCells(
    subjectId: string,
    cells: readonly InventoryCellKey[],
    actor: BankActor,
    filter: InventoryFilter = {},
  ): Promise<number[]> {
    const [entries, parentById] = await Promise.all([
      this.reader.listUsable(subjectId, filter, inventoryScope(actor)),
      this.loadTopicParents(subjectId),
    ]);
    const counted = countCells(entries, parentById);
    return cells.map((cell) => counted.get(toCellKey(cell))?.count ?? 0);
  }

  private async loadTopicParents(
    subjectId: string,
  ): Promise<Map<string, string | null>> {
    const subject = (await this.taxonomy.listSubjects()).find(
      (candidate) => candidate.id === subjectId,
    );
    if (!subject)
      throw toFieldValidationError({ subjectId: 'Môn không hợp lệ' });
    return new Map(subject.topics.map((topic) => [topic.id, topic.parentId]));
  }
}
