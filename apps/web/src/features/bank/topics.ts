import type { BankSubject } from '@educational-arena/shared';

export type TopicOption = { id: string; label: string };

/** Parents first, each followed by its children labelled "Cha › Con". */
export function listTopicOptions(subject: BankSubject | undefined): TopicOption[] {
  if (!subject) return [];
  const roots = subject.topics.filter((topic) => topic.parentId === null);
  return roots.flatMap((root) => [
    { id: root.id, label: root.name },
    ...subject.topics
      .filter((topic) => topic.parentId === root.id)
      .map((child) => ({ id: child.id, label: `${root.name} › ${child.name}` })),
  ]);
}

export function findTopicLabel(subjects: readonly BankSubject[], topicId: string): string {
  for (const subject of subjects) {
    const option = listTopicOptions(subject).find((topic) => topic.id === topicId);
    if (option) return option.label;
  }
  return topicId;
}
