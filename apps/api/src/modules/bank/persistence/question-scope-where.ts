import type { Prisma } from '@prisma/client';
import type {
  QuestionScope,
  QuestionScopeClause,
} from '../questions/question-scope.js';

/** QuestionScope → Prisma `where`: a question matches when it satisfies at least one clause. */
export function toScopeWhere(scope: QuestionScope): Prisma.QuestionWhereInput {
  return {
    OR: scope.map((clause: QuestionScopeClause) => ({
      createdById: clause.createdById,
      ownershipLayerCode: clause.ownershipLayer,
      status: clause.status,
      organizationId: clause.organizationId,
    })),
  };
}
