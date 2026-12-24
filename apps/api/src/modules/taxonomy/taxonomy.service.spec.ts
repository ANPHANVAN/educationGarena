import { describe, expect, it } from 'vitest';
import type { ClassificationRepository } from './ports/classification.repository.js';
import type {
  SubjectWithTopics,
  TopicRepository,
} from './ports/topic.repository.js';
import { TaxonomyService } from './taxonomy.service.js';

const math: SubjectWithTopics = {
  id: 'sub-math',
  code: 'MATH',
  name: 'Toán',
  topics: [
    {
      id: 'top-alg',
      subjectId: 'sub-math',
      parentId: null,
      code: 'ALG',
      name: 'Đại số',
      depth: 1,
    },
    {
      id: 'top-eq',
      subjectId: 'sub-math',
      parentId: 'top-alg',
      code: 'ALG_EQ',
      name: 'Phương trình',
      depth: 2,
    },
  ],
};

const classification: ClassificationRepository = {
  async listClassificationLookups() {
    return {
      itemFormats: [],
      cognitiveLevels: [],
      gradeLevels: [],
      ownershipLayers: [],
      competencies: [],
    };
  },
};

describe('TaxonomyService', () => {
  it('returns subjects from the topic repository without touching persistence', async () => {
    let calls = 0;
    const topics: TopicRepository = {
      async listSubjectsWithTopics() {
        calls += 1;
        return [math];
      },
      async listTopicsByIds() {
        return [];
      },
    };

    const service = new TaxonomyService(topics, classification);

    await expect(service.listSubjects()).resolves.toEqual([math]);
    expect(calls).toBe(1);
  });
});
