import { z } from 'zod';
import { ITEM_FORMATS, OWNERSHIP_LAYERS, type ItemFormat } from './constants.js';

function optionalParam<T extends z.ZodType>(schema: T) {
  return z.preprocess((raw) => (raw === '' ? undefined : raw), schema.optional());
}

/** Layers counted by the inventory; `secret` questions never enter generated exams. */
export const INVENTORY_OWNERSHIP_LAYERS = [
  OWNERSHIP_LAYERS.PERSONAL,
  OWNERSHIP_LAYERS.CENTER,
  OWNERSHIP_LAYERS.SYSTEM,
] as const;

export const inventoryQuerySchema = z.object({
  subjectId: z.uuid({ error: 'Chọn môn' }),
  gradeCode: optionalParam(z.string().trim().min(1)),
  ownershipLayer: optionalParam(z.enum(INVENTORY_OWNERSHIP_LAYERS)),
});

export type InventoryQuery = z.output<typeof inventoryQuerySchema>;
export type InventoryFilter = Omit<InventoryQuery, 'subjectId'>;

/** One matrix cell; `topicId` may be a parent topic, whose count includes its children. */
export type InventoryCellKey = {
  topicId: string;
  itemFormat: ItemFormat;
  cognitiveLevel: string;
};

export type InventoryCell = InventoryCellKey & { count: number };

export type InventoryGrid = {
  subjectId: string;
  /** Cells below this count are shown as short of questions. */
  minPerCell: number;
  /** Only non-empty cells; a missing cell means zero usable questions. */
  cells: InventoryCell[];
  /** Distinct usable questions in the subject under the filters. */
  totalQuestions: number;
};

export const INVENTORY_FORMAT_ORDER: readonly ItemFormat[] = [
  ITEM_FORMATS.MCQ_SINGLE,
  ITEM_FORMATS.TRUE_FALSE_GROUP,
  ITEM_FORMATS.SHORT_ANSWER,
];
