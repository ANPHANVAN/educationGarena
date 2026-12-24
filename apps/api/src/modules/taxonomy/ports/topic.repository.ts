export const TOPIC_REPOSITORY = Symbol('TOPIC_REPOSITORY');

export type TopicNode = {
  id: string;
  subjectId: string;
  parentId: string | null;
  code: string;
  name: string;
  depth: number;
};

export type SubjectWithTopics = {
  id: string;
  code: string;
  name: string;
  topics: TopicNode[];
};

export interface TopicRepository {
  listSubjectsWithTopics(): Promise<SubjectWithTopics[]>;
  /** Unknown ids are simply missing from the result. */
  listTopicsByIds(topicIds: readonly string[]): Promise<TopicNode[]>;
}
