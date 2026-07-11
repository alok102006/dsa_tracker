import type { Track } from '../types/roadmap';
import type { UserProgress } from '../types/progress';
import type { Achievement } from '../types/achievement';

export interface SearchResult {
  id: string;
  type: 'topic' | 'problem' | 'resource' | 'note' | 'achievement';
  title: string;
  subtitle: string;
  url?: string;
  route?: string;
  context?: string;
}

export const searchPlatform = (
  query: string,
  track: Track | null,
  progress: UserProgress,
  achievements: Achievement[]
): SearchResult[] => {
  const cleanQuery = query.trim().toLowerCase();
  if (!cleanQuery) return [];

  const results: SearchResult[] = [];

  // 1. Search Achievements
  achievements.forEach(ach => {
    if (ach.title.toLowerCase().includes(cleanQuery) || ach.description.toLowerCase().includes(cleanQuery)) {
      results.push({
        id: ach.id,
        type: 'achievement',
        title: ach.title,
        subtitle: `Achievement • ${ach.description}`,
        route: '/statistics',
      });
    }
  });

  // 2. Search Active Track Content (Topics, Problems, Resources)
  if (track) {
    track.weeks.forEach(week => {
      week.days.forEach(day => {
        // Search Days / Topics
        if (day.topic.toLowerCase().includes(cleanQuery) || day.objective.toLowerCase().includes(cleanQuery)) {
          results.push({
            id: day.id,
            type: 'topic',
            title: day.topic,
            subtitle: `Day ${day.dayNumber} • ${week.title}`,
            route: `/roadmaps/${track.id}/day/${day.id}`,
            context: day.objective,
          });
        }

        // Search Problems
        day.problems.forEach(prob => {
          const solved = progress.completedProblems.includes(prob.id) ? ' [Solved]' : '';
          if (
            prob.title.toLowerCase().includes(cleanQuery) ||
            prob.pattern.toLowerCase().includes(cleanQuery) ||
            prob.platform.toLowerCase().includes(cleanQuery)
          ) {
            results.push({
              id: prob.id,
              type: 'problem',
              title: prob.title + solved,
              subtitle: `Problem • ${prob.platform} • ${prob.difficulty} • ${prob.pattern} (Day ${day.dayNumber})`,
              url: prob.url,
              route: `/roadmaps/${track.id}/day/${day.id}`,
            });
          }
        });

        // Search Resources
        day.resources.forEach(res => {
          if (
            res.title.toLowerCase().includes(cleanQuery) ||
            res.type.toLowerCase().includes(cleanQuery) ||
            (res.channel && res.channel.toLowerCase().includes(cleanQuery))
          ) {
            results.push({
              id: res.id,
              type: 'resource',
              title: res.title,
              subtitle: `Resource • ${res.type}${res.channel ? ` • ${res.channel}` : ''} (Day ${day.dayNumber})`,
              url: res.url,
              route: `/roadmaps/${track.id}/day/${day.id}`,
            });
          }
        });

        // Search Personal Notes
        const note = progress.notes[day.id];
        if (note && note.content.toLowerCase().includes(cleanQuery)) {
          // extract matching sentence context
          const lines = note.content.split('\n');
          const matchingLine = lines.find(l => l.toLowerCase().includes(cleanQuery)) || lines[0];
          results.push({
            id: `note-${day.id}`,
            type: 'note',
            title: `Note for ${day.topic}`,
            subtitle: `Personal Note • Day ${day.dayNumber}`,
            route: `/notes`,
            context: matchingLine.trim(),
          });
        }
      });
    });
  }

  return results;
};
