import type { RevisionItem } from '../types/progress';
import type { Problem } from '../types/roadmap';

const INTERVALS = [1, 3, 7, 15, 30]; // in days

const getFormattedDate = (date: Date): string => {
  return date.toISOString().split('T')[0];
};

export const addDays = (dateStr: string, days: number): string => {
  const date = new Date(dateStr);
  date.setDate(date.getDate() + days);
  return getFormattedDate(date);
};

export const scheduleInitialRevision = (
  problem: Problem,
  revisions: RevisionItem[],
  todayStr: string
): RevisionItem[] => {
  // If already scheduled and not finished, don't duplicate
  const exists = revisions.some(r => r.problemId === problem.id && !r.completedAt);
  if (exists) return revisions;

  const newRevision: RevisionItem = {
    id: `rev-${problem.id}-${Date.now()}`,
    problemId: problem.id,
    problemTitle: problem.title,
    difficulty: problem.difficulty,
    pattern: problem.pattern,
    url: problem.url,
    platform: problem.platform,
    intervalStage: 0, // Day 1
    dueDate: addDays(todayStr, INTERVALS[0]),
  };

  return [...revisions, newRevision];
};

export const processRevisionCompletion = (
  revisionId: string,
  revisions: RevisionItem[],
  todayStr: string
): { updatedRevisions: RevisionItem[]; nextScheduled?: RevisionItem } => {
  let nextScheduled: RevisionItem | undefined;

  const updatedRevisions = revisions.map(rev => {
    if (rev.id !== revisionId) return rev;

    const completedRev = { ...rev, completedAt: todayStr };

    // Schedule next stage if not at final stage
    if (rev.intervalStage < INTERVALS.length - 1) {
      const nextStage = rev.intervalStage + 1;
      nextScheduled = {
        id: `rev-${rev.problemId}-${Date.now()}`,
        problemId: rev.problemId,
        problemTitle: rev.problemTitle,
        difficulty: rev.difficulty,
        pattern: rev.pattern,
        url: rev.url,
        platform: rev.platform,
        intervalStage: nextStage,
        dueDate: addDays(todayStr, INTERVALS[nextStage]),
      };
    }

    return completedRev;
  });

  if (nextScheduled) {
    updatedRevisions.push(nextScheduled);
  }

  return { updatedRevisions, nextScheduled };
};

export const getRevisionDueToday = (revisions: RevisionItem[], todayStr: string): RevisionItem[] => {
  return revisions.filter(r => !r.completedAt && r.dueDate <= todayStr);
};

export const getUpcomingRevisions = (revisions: RevisionItem[], todayStr: string): RevisionItem[] => {
  return revisions.filter(r => !r.completedAt && r.dueDate > todayStr).sort((a, b) => a.dueDate.localeCompare(b.dueDate));
};

export const getCompletedRevisions = (revisions: RevisionItem[]): RevisionItem[] => {
  return revisions.filter(r => !!r.completedAt);
};
