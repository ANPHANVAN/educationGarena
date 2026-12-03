import { Inject, Injectable } from '@nestjs/common';
import {
  TOPIC_REPOSITORY,
  type TopicRepository,
} from './ports/topic.repository.js';

@Injectable()
export class TaxonomyService {
  constructor(
    @Inject(TOPIC_REPOSITORY) private readonly topics: TopicRepository,
  ) {}

  listSubjects() {
    return this.topics.listSubjectsWithTopics();
  }
}
