import { Injectable } from '@nestjs/common';
import {
  OWNERSHIP_LAYERS,
  type BankLookups,
  type LookupOption,
  type OwnershipLayer,
} from '@educational-arena/shared';
import { TaxonomyService } from '#modules/taxonomy/taxonomy.service.js';
import type { BankActor } from '../bank-actor.js';

const OWNERSHIP_LAYER_ORDER: readonly OwnershipLayer[] = [
  OWNERSHIP_LAYERS.PERSONAL,
  OWNERSHIP_LAYERS.CENTER,
  OWNERSHIP_LAYERS.SYSTEM,
  OWNERSHIP_LAYERS.SECRET,
];

function sortOwnershipLayers(layers: LookupOption[]): LookupOption[] {
  const rank = (layer: LookupOption) =>
    OWNERSHIP_LAYER_ORDER.indexOf(layer.code as OwnershipLayer);
  return [...layers].sort((left, right) => rank(left) - rank(right));
}

/** `personal` for everyone; `center` only for a user who belongs to a center. */
function listSelectableOwnershipLayers(actor: BankActor): OwnershipLayer[] {
  return actor.organizationId
    ? [OWNERSHIP_LAYERS.PERSONAL, OWNERSHIP_LAYERS.CENTER]
    : [OWNERSHIP_LAYERS.PERSONAL];
}

@Injectable()
export class BankLookupService {
  constructor(private readonly taxonomy: TaxonomyService) {}

  async getLookups(actor: BankActor): Promise<BankLookups> {
    const subjects = await this.taxonomy.listSubjects();
    const classification = await this.taxonomy.listClassificationLookups();
    const ownershipLayers = sortOwnershipLayers(classification.ownershipLayers);
    const selectableCodes: readonly string[] = listSelectableOwnershipLayers(actor);
    return {
      ...classification,
      subjects,
      ownershipLayers,
      selectableOwnershipLayers: ownershipLayers.filter((layer) =>
        selectableCodes.includes(layer.code),
      ),
    };
  }
}
