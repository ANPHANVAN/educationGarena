import { Inject, Injectable } from '@nestjs/common';
import {
  CLASSIFICATION_REPOSITORY,
  type ClassificationLookups,
  type ClassificationRepository,
} from './ports/classification.repository.js';
import {
  TOPIC_REPOSITORY,
  type TopicNode,
  type TopicRepository,
} from './ports/topic.repository.js';

@Injectable()
export class TaxonomyService {
  constructor(
    @Inject(TOPIC_REPOSITORY) private readonly topics: TopicRepository,
    @Inject(CLASSIFICATION_REPOSITORY)
    private readonly classification: ClassificationRepository,
  ) {}

  listSubjects() {
    return this.topics.listSubjectsWithTopics();
  }

  listTopicsByIds(topicIds: readonly string[]): Promise<TopicNode[]> {
    return this.topics.listTopicsByIds(topicIds);
  }

  listClassificationLookups(): Promise<ClassificationLookups> {
    return this.classification.listClassificationLookups();
  }
}
