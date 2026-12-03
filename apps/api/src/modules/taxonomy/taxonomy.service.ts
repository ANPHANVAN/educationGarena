import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../platform/database/prisma.service.js';

@Injectable()
export class TaxonomyService {
  constructor(private readonly prisma: PrismaService) {}

  listSubjects() {
    return this.prisma.subject.findMany({
      orderBy: { code: 'asc' },
      include: {
        topics: {
          orderBy: [{ depth: 'asc' }, { code: 'asc' }],
        },
      },
    });
  }
}
