export const validateTrackJSON = (data: any): { isValid: boolean; errors: string[] } => {
  const errors: string[] = [];

  if (!data) {
    return { isValid: false, errors: ['JSON is empty or undefined'] };
  }

  // Root validation
  if (typeof data.id !== 'string' || !data.id.trim()) {
    errors.push('Root track requires a non-empty string "id".');
  }
  if (typeof data.title !== 'string' || !data.title.trim()) {
    errors.push('Root track requires a non-empty string "title".');
  }
  if (typeof data.description !== 'string') {
    errors.push('Root track requires a string "description".');
  }
  if (typeof data.version !== 'string' || !data.version.trim()) {
    errors.push('Root track requires a non-empty string "version".');
  }
  if (!Array.isArray(data.weeks)) {
    errors.push('Root track requires a "weeks" array.');
    return { isValid: false, errors };
  }

  // Weeks validation
  data.weeks.forEach((week: any, wIdx: number) => {
    const weekLabel = `Week [${wIdx + 1}]`;

    if (typeof week.id !== 'string' || !week.id.trim()) {
      errors.push(`${weekLabel} requires a non-empty string "id".`);
    }
    if (typeof week.weekNumber !== 'number') {
      errors.push(`${weekLabel} requires a number "weekNumber".`);
    }
    if (typeof week.title !== 'string' || !week.title.trim()) {
      errors.push(`${weekLabel} requires a non-empty string "title".`);
    }
    if (!Array.isArray(week.days)) {
      errors.push(`${weekLabel} requires a "days" array.`);
      return;
    }

    // Days validation
    week.days.forEach((day: any, dIdx: number) => {
      const dayLabel = `${weekLabel} Day [${dIdx + 1}] (${day.topic || 'Unnamed'})`;

      if (typeof day.id !== 'string' || !day.id.trim()) {
        errors.push(`${dayLabel} requires a non-empty string "id".`);
      }
      if (typeof day.dayNumber !== 'number') {
        errors.push(`${dayLabel} requires a number "dayNumber".`);
      }
      if (typeof day.topic !== 'string' || !day.topic.trim()) {
        errors.push(`${dayLabel} requires a non-empty string "topic".`);
      }
      if (typeof day.difficulty !== 'string' || !['Easy', 'Medium', 'Hard', 'Mixed'].includes(day.difficulty)) {
        errors.push(`${dayLabel} requires "difficulty" to be Easy, Medium, or Hard.`);
      }
      if (typeof day.estimatedTime !== 'string') {
        errors.push(`${dayLabel} requires a string "estimatedTime".`);
      }
      if (typeof day.objective !== 'string') {
        errors.push(`${dayLabel} requires a string "objective".`);
      }
      if (!Array.isArray(day.learningGoals)) {
        errors.push(`${dayLabel} requires a "learningGoals" string array.`);
      }

      // Resources validation
      if (!Array.isArray(day.resources)) {
        errors.push(`${dayLabel} requires a "resources" array.`);
      } else {
        day.resources.forEach((res: any, rIdx: number) => {
          const resLabel = `${dayLabel} Resource [${rIdx + 1}]`;
          if (typeof res.id !== 'string' || !res.id.trim()) {
            errors.push(`${resLabel} requires a non-empty string "id".`);
          }
          if (
            typeof res.type !== 'string' ||
            !['Video', 'Article', 'Cheat Sheet', 'Visualization', 'Reference Notes'].includes(res.type)
          ) {
            errors.push(`${resLabel} requires a valid "type".`);
          }
          if (typeof res.title !== 'string' || !res.title.trim()) {
            errors.push(`${resLabel} requires a non-empty string "title".`);
          }
          if (typeof res.url !== 'string' || !res.url.trim()) {
            errors.push(`${resLabel} requires a non-empty string "url".`);
          }
        });
      }

      // Problems validation
      if (!Array.isArray(day.problems)) {
        errors.push(`${dayLabel} requires a "problems" array.`);
      } else {
        day.problems.forEach((prob: any, pIdx: number) => {
          const probLabel = `${dayLabel} Problem [${pIdx + 1}]`;
          if (typeof prob.id !== 'string' || !prob.id.trim()) {
            errors.push(`${probLabel} requires a non-empty string "id".`);
          }
          if (typeof prob.title !== 'string' || !prob.title.trim()) {
            errors.push(`${probLabel} requires a non-empty string "title".`);
          }
          if (typeof prob.platform !== 'string' || !prob.platform.trim()) {
            errors.push(`${probLabel} requires a non-empty string "platform".`);
          }
          if (typeof prob.difficulty !== 'string' || !['Easy', 'Medium', 'Hard', 'Mixed'].includes(prob.difficulty)) {
            errors.push(`${probLabel} requires "difficulty" to be Easy, Medium, or Hard.`);
          }
          if (typeof prob.url !== 'string' || !prob.url.trim()) {
            errors.push(`${probLabel} requires a non-empty string "url".`);
          }
          if (typeof prob.pattern !== 'string' || !prob.pattern.trim()) {
            errors.push(`${probLabel} requires a non-empty string "pattern".`);
          }
          if (typeof prob.estimatedSolvingTime !== 'number') {
            errors.push(`${probLabel} requires a number "estimatedSolvingTime".`);
          }
        });
      }
    });
  });

  return {
    isValid: errors.length === 0,
    errors,
  };
};
