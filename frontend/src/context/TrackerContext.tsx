import React, { createContext, useContext, useState, useEffect } from 'react';
import type { Track } from '../types/roadmap';
import type { UserProgress, DayProgress } from '../types/progress';
import type { Settings } from '../types/settings';
import type { Achievement, UserAchievement } from '../types/achievement';
import { repository, createEmptyProgress, setSessionAuthenticated, onSyncStatusChange, loadRemoteProgress } from '../services/storage';
import { validateTrackJSON } from '../services/validation';
import { scheduleInitialRevision, processRevisionCompletion } from '../services/revision';
import { evaluateAchievementsWithPatterns } from '../services/achievements';

interface TrackerContextProps {
  activeTrackId: string;
  activeTrack: Track | null;
  loading: boolean;
  error: string[] | null;
  progress: UserProgress;
  settings: Settings;
  achievements: Achievement[];
  unlockedAchievements: UserAchievement[];
  changeTrack: (trackId: string) => void;
  toggleResourceCompleted: (dayId: string, resourceId: string) => void;
  toggleProblemSolved: (dayId: string, problemId: string) => void;
  completeRevisionItem: (revisionId: string) => void;
  saveDayNotes: (dayId: string, content: string) => void;
  saveDayReflection: (dayId: string, content: string) => void;
  logStudyTime: (minutes: number) => void;
  updateSettings: (newSettings: Partial<Settings>) => void;
  clearAllProgress: () => void;
  triggerStreakUpdate: () => void;
  allTracks: { id: string; title: string }[];
  
  // Auth state & actions
  isAuthenticated: boolean;
  userId: string;
  userName: string;
  syncStatus: 'saved' | 'saving' | 'failed' | 'offline';
  loginUser: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  registerUser: (name: string, email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  logoutUser: () => Promise<void>;
  checkSession: () => Promise<boolean>;
  completeProfileSetup: (name: string, language: string, dailyGoalHours: number, targetMonth: string) => Promise<void>;
}

const TrackerContext = createContext<TrackerContextProps | undefined>(undefined);

const TRACK_LIST = [
  { id: 'dsa-placement', title: 'DSA Placement Bootcamp' },
  { id: 'blind-75', title: 'Blind 75' },
];

export const TrackerProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [activeTrackId, setActiveTrackId] = useState<string>('dsa-placement');
  const [activeTrack, setActiveTrack] = useState<Track | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string[] | null>(null);

  // User Authentication & Sync state
  const [userId, setUserId] = useState<string>(() => localStorage.getItem('userId') || 'user-1');
  const [userName, setUserName] = useState<string>(() => localStorage.getItem('userName') || 'Coder');
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [syncStatus, setSyncStatusState] = useState<'saved' | 'saving' | 'failed' | 'offline'>('saved');
  const [sessionLoading, setSessionLoading] = useState<boolean>(true);

  // Settings
  const [settings, setSettingsState] = useState<Settings>(() => repository.getSettings());
  
  // Progress & Achievements
  const [progress, setProgressState] = useState<UserProgress>(() =>
    repository.getProgress(userId, activeTrackId)
  );
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [unlockedAchievements, setUnlockedAchievements] = useState<UserAchievement[]>(() =>
    repository.getUnlockedAchievements(userId)
  );

  // Sync state observer
  useEffect(() => {
    onSyncStatusChange((status) => {
      setSyncStatusState(status);
    });
  }, []);

  // Check backend session on mount
  useEffect(() => {
    checkSession();
  }, []);

  // Reload data when userId or activeTrackId changes
  useEffect(() => {
    setProgressState(repository.getProgress(userId, activeTrackId));
    setUnlockedAchievements(repository.getUnlockedAchievements(userId));
    setSettingsState(repository.getSettings());
  }, [userId, activeTrackId]);

  const checkSession = async (): Promise<boolean> => {
    setSessionLoading(true);
    try {
      const res = await fetch('http://localhost:8080/api/auth/me', { credentials: 'include' });
      if (res.ok) {
        const data = await res.json();
        setSessionAuthenticated(true);
        setUserId(data.userId);
        setUserName(data.name);
        setIsAuthenticated(true);
        localStorage.setItem('userId', data.userId);
        localStorage.setItem('userName', data.name);
        
        await loadRemoteProgress(data.userId);
        return true;
      }
    } catch (e) {
      console.warn('Session verification failed:', e);
    } finally {
      setSessionLoading(false);
    }
    setSessionAuthenticated(false);
    setIsAuthenticated(false);
    return false;
  };

  const loginUser = async (email: string, password: string): Promise<{ success: boolean; error?: string }> => {
    try {
      const res = await fetch('http://localhost:8080/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
        credentials: 'include'
      });
      if (res.ok) {
        const data = await res.json();
        setSessionAuthenticated(true);
        setUserId(data.userId);
        setUserName(data.name);
        setIsAuthenticated(true);
        localStorage.setItem('userId', data.userId);
        localStorage.setItem('userName', data.name);

        await loadRemoteProgress(data.userId);
        return { success: true };
      } else {
        const text = await res.text();
        return { success: false, error: text || 'Invalid email or password' };
      }
    } catch (e) {
      console.error('Login request error:', e);
      return { success: false, error: 'Cannot connect to backend server. Make sure the Spring Boot application is running on port 8080.' };
    }
  };

  const registerUser = async (name: string, email: string, password: string): Promise<{ success: boolean; error?: string }> => {
    try {
      const res = await fetch('http://localhost:8080/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password }),
        credentials: 'include'
      });
      if (res.ok) {
        const data = await res.json();
        setSessionAuthenticated(true);
        setUserId(data.userId);
        setUserName(data.name);
        setIsAuthenticated(true);
        localStorage.setItem('userId', data.userId);
        localStorage.setItem('userName', data.name);
        return { success: true };
      } else {
        const text = await res.text();
        return { success: false, error: text || 'Registration failed' };
      }
    } catch (e) {
      console.error('Register request error:', e);
      return { success: false, error: 'Cannot connect to backend server. Make sure the Spring Boot application is running on port 8080.' };
    }
  };

  const logoutUser = async () => {
    try {
      await fetch('http://localhost:8080/api/auth/logout', { method: 'POST', credentials: 'include' });
    } catch (e) {
      console.error('Logout error:', e);
    }
    setSessionAuthenticated(false);
    setUserId('user-1');
    setUserName('Coder');
    setIsAuthenticated(false);
    localStorage.removeItem('userId');
    localStorage.removeItem('userName');
  };

  const completeProfileSetup = async (name: string, language: string, dailyGoalHours: number, targetMonth: string) => {
    const activeUserId = localStorage.getItem('userId') || userId;
    const targetDate = new Date();
    let completionDate = new Date(targetMonth).toISOString().split('T')[0];
    if (isNaN(new Date(targetMonth).getTime())) {
      targetDate.setMonth(targetDate.getMonth() + 3);
      completionDate = targetDate.toISOString().split('T')[0];
    }

    const nextSettings: Settings = {
      version: '1.0.0',
      theme: settings.theme || 'dark',
      username: name,
      dailyGoalMinutes: dailyGoalHours * 60,
      targetCompletionDate: completionDate,
      preferredLanguage: language,
      updatedAt: new Date().toISOString()
    };

    setSettingsState(nextSettings);
    repository.saveSettings(nextSettings);

    const initialProgress = createEmptyProgress(activeUserId, activeTrackId);
    initialProgress.updatedAt = new Date().toISOString();
    setProgressState(initialProgress);
    repository.saveProgress(activeUserId, activeTrackId, initialProgress);

    const remoteRepo = repository.getRemoteRepository();
    await remoteRepo.triggerSync();
  };

  const getTodayString = (): string => {
    return new Date().toISOString().split('T')[0];
  };

  // Sync settings theme to document element
  useEffect(() => {
    const root = window.document.documentElement;
    if (settings.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [settings.theme]);

  // Load Achievements Catalog & Initial Track
  useEffect(() => {
    const loadAchievements = async () => {
      try {
        const res = await fetch('/data/achievements.json');
        if (res.ok) {
          const data = await res.json();
          setAchievements(data);
        }
      } catch (err) {
        console.error('Failed to load achievements catalog', err);
      }
    };
    loadAchievements();
  }, []);

  // Fetch track JSON on activeTrackId change
  useEffect(() => {
    const fetchTrack = async () => {
      setLoading(true);
      setError(null);
      try {
        let trackData: any = null;

        if (activeTrackId === 'dsa-placement') {
          // Fetch weeks folder metadata
          const metaRes = await fetch(`/data/roadmaps/dsa-placement/weeks/metadata.json`);
          if (!metaRes.ok) {
            setError([`Failed to load roadmap metadata: ${metaRes.statusText}`]);
            setActiveTrack(null);
            setLoading(false);
            return;
          }
          const metadata = await metaRes.json();
          const weekFiles = metadata.weekFiles || [];

          const weeksList: any[] = [];
          const loadErrors: string[] = [];
          for (const weekFile of weekFiles) {
            const weekRes = await fetch(`/data/roadmaps/dsa-placement/weeks/${weekFile}`);
            if (weekRes.ok) {
              const weekData = await weekRes.json();
              weeksList.push(weekData);
            } else {
              const msg = `Failed to load week file: ${weekFile} (check if file exists/spelled correctly)`;
              console.error(msg);
              loadErrors.push(msg);
            }
          }
          if (loadErrors.length > 0) {
            setError(loadErrors);
            setActiveTrack(null);
            setLoading(false);
            return;
          }

          // Convert dynamic week files schema to application types
          trackData = {
            id: metadata.id,
            title: metadata.title,
            description: `DSA Placement prep for ${metadata.language}. Duration: ${metadata.durationDays} days. Curated by ${metadata.author}.`,
            version: metadata.version,
            weeks: weeksList.map((wData) => ({
              id: `week-${wData.week}`,
              weekNumber: wData.week,
              title: wData.title,
              days: (wData.days || []).map((day: any) => {
                const resources = (day.videos || []).map((v: any, vIdx: number) => ({
                  id: `${day.id}-video-${vIdx}`,
                  type: 'Video',
                  title: v.title,
                  url: v.url.includes('TO_BE_FILLED') ? 'https://www.youtube.com/watch?v=dQw4w9WgXcQ' : v.url,
                  channel: v.channel,
                  duration: v.duration,
                }));

                const problems = (day.practice || []).map((p: any, pIdx: number) => ({
                  id: `${day.id}-problem-${pIdx}`,
                  title: p.title,
                  platform: p.platform,
                  difficulty: p.difficulty,
                  url: p.url.includes('TO_BE_FILLED') ? 'https://leetcode.com/problems/two-sum/' : p.url,
                  pattern: day.pattern,
                  estimatedSolvingTime: 25,
                }));

                return {
                  id: `${activeTrackId}-${day.id}`,
                  dayNumber: day.day,
                  topic: day.topic,
                  difficulty: day.difficulty || 'Easy',
                  estimatedTime: `${day.estimatedHours || 3} hours`,
                  objective: day.objective || '',
                  learningGoals: day.learningGoals || [],
                  resources,
                  problems,
                };
              }),
            })),
          };
        } else {
          // Standard single file track load
          const res = await fetch(`/data/roadmaps/${activeTrackId}.json`);
          if (!res.ok) {
            setError([`Failed to load roadmap: ${res.statusText}`]);
            setActiveTrack(null);
            setLoading(false);
            return;
          }
          trackData = await res.json();
        }

        const validation = validateTrackJSON(trackData);
        if (!validation.isValid) {
          setError(validation.errors);
          setActiveTrack(null);
        } else {
          setActiveTrack(trackData);
          // Load user progress for this track
          setProgressState(repository.getProgress(userId, activeTrackId));
        }
      } catch (err: any) {
        setError([err.message || 'Error occurred while loading JSON']);
        setActiveTrack(null);
      } finally {
        setLoading(false);
      }
    };

    fetchTrack();
  }, [activeTrackId]);

  const changeTrack = (trackId: string) => {
    setActiveTrackId(trackId);
  };

  // Internal helper to update progress state and save to repository
  const updateProgress = (updater: (prev: UserProgress) => UserProgress) => {
    setProgressState(prev => {
      const next = updater(prev);
      repository.saveProgress(userId, activeTrackId, next);
      
      // Post-progress evaluate achievements
      evaluateAndStoreAchievements(next);
      return next;
    });
  };

  // Track patterns count to unlock Achievements
  const getSolvedPatternsCount = (userProgress: UserProgress): Record<string, number> => {
    const counts: Record<string, number> = {};
    if (!activeTrack) return counts;

    const solvedIds = new Set(userProgress.completedProblems);
    activeTrack.weeks.forEach(w => {
      w.days.forEach(d => {
        d.problems.forEach(p => {
          if (solvedIds.has(p.id)) {
            counts[p.pattern] = (counts[p.pattern] || 0) + 1;
          }
        });
      });
    });
    return counts;
  };

  const evaluateAndStoreAchievements = (currentProgress: UserProgress) => {
    if (achievements.length === 0) return;
    const patternsCount = getSolvedPatternsCount(currentProgress);
    const { newUnlocked, allUnlocked } = evaluateAchievementsWithPatterns(
      achievements,
      currentProgress,
      unlockedAchievements,
      patternsCount,
      getTodayString()
    );

    if (newUnlocked.length > 0) {
      setUnlockedAchievements(allUnlocked);
      repository.saveUnlockedAchievements(userId, allUnlocked);
    }
  };

  // Streak logic
  const triggerStreakUpdate = () => {
    const today = getTodayString();
    updateProgress(prev => {
      const lastActive = prev.lastActiveDate;
      if (!lastActive) {
        return {
          ...prev,
          currentStreak: 1,
          longestStreak: 1,
          lastActiveDate: today,
        };
      }
      if (lastActive === today) return prev;

      const lastDate = new Date(lastActive);
      const todayDate = new Date(today);
      const diffTime = Math.abs(todayDate.getTime() - lastDate.getTime());
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

      let currentStreak = prev.currentStreak;
      if (diffDays === 1) {
        currentStreak += 1;
      } else if (diffDays > 1) {
        currentStreak = 1;
      }

      const longestStreak = Math.max(prev.longestStreak, currentStreak);

      return {
        ...prev,
        currentStreak,
        longestStreak,
        lastActiveDate: today,
      };
    });
  };

  // Toggle Video/Article completion
  const toggleResourceCompleted = (dayId: string, resourceId: string) => {
    triggerStreakUpdate();
    updateProgress(prev => {
      const isCompleted = prev.completedResources.includes(resourceId);
      const completedResources = isCompleted
        ? prev.completedResources.filter(id => id !== resourceId)
        : [...prev.completedResources, resourceId];

      const dayProgress = updateDayCompletionState(prev, dayId, completedResources, prev.completedProblems);

      return {
        ...prev,
        completedResources,
        dayProgress,
      };
    });
  };

  // Toggle Coding Problem completion + Revision Generator
  const toggleProblemSolved = (dayId: string, problemId: string) => {
    triggerStreakUpdate();
    updateProgress(prev => {
      const isSolved = prev.completedProblems.includes(problemId);
      const completedProblems = isSolved
        ? prev.completedProblems.filter(id => id !== problemId)
        : [...prev.completedProblems, problemId];

      // Manage revision schedule
      let revisions = [...prev.revisions];
      if (!isSolved && activeTrack) {
        // Find problem metadata in track
        let targetProb;
        for (const w of activeTrack.weeks) {
          for (const d of w.days) {
            const found = d.problems.find(p => p.id === problemId);
            if (found) {
              targetProb = found;
              break;
            }
          }
        }
        if (targetProb) {
          revisions = scheduleInitialRevision(targetProb, revisions, getTodayString());
        }
      } else {
        // Remove active non-completed revisions if problem gets unchecked
        revisions = revisions.filter(r => !(r.problemId === problemId && !r.completedAt));
      }

      const dayProgress = updateDayCompletionState(prev, dayId, prev.completedResources, completedProblems);

      return {
        ...prev,
        completedProblems,
        revisions,
        dayProgress,
      };
    });
  };

  // Complete Revision Item on Dashboard
  const completeRevisionItem = (revisionId: string) => {
    triggerStreakUpdate();
    updateProgress(prev => {
      const { updatedRevisions } = processRevisionCompletion(revisionId, prev.revisions, getTodayString());
      return {
        ...prev,
        revisions: updatedRevisions,
      };
    });
  };

  // Helper to re-evaluate Day state and checklists
  const updateDayCompletionState = (
    prev: UserProgress,
    dayId: string,
    completedRes: string[],
    completedProbs: string[]
  ): Record<string, DayProgress> => {
    if (!activeTrack) return prev.dayProgress;

    // Find day
    let targetDay;
    for (const w of activeTrack.weeks) {
      const found = w.days.find(d => d.id === dayId);
      if (found) {
        targetDay = found;
        break;
      }
    }
    if (!targetDay) return prev.dayProgress;

    const currentDayProg = prev.dayProgress[dayId] || {
      dayId,
      completed: false,
      checklistItems: [],
    };

    // Recalculate dynamic checklists completed
    const dayResourcesIds = targetDay.resources.map(r => r.id);
    const dayProblemsIds = targetDay.problems.map(p => p.id);

    const completedResources = dayResourcesIds.filter(id => completedRes.includes(id));
    const completedProblems = dayProblemsIds.filter(id => completedProbs.includes(id));

    // Check lists: Watch Video/Resource, Solve Problem, Write Notes (if exists), Reflection (if exists)
    const checklistItems: string[] = [];
    completedResources.forEach(id => checklistItems.push(id));
    completedProblems.forEach(id => checklistItems.push(id));

    const note = prev.notes[dayId];
    if (note && note.content.trim()) {
      checklistItems.push(`note-${dayId}`);
    }
    if (currentDayProg.reflection && currentDayProg.reflection.trim()) {
      checklistItems.push(`reflection-${dayId}`);
    }

    // Determine day completeness: if all videos and problems are checked
    const totalExpectedChecklists = dayResourcesIds.length + dayProblemsIds.length;
    const completedRequiredChecklists = completedResources.length + completedProblems.length;

    const completed = totalExpectedChecklists > 0 && completedRequiredChecklists === totalExpectedChecklists;

    return {
      ...prev.dayProgress,
      [dayId]: {
        ...currentDayProg,
        completed,
        completedAt: completed ? getTodayString() : undefined,
        checklistItems,
      },
    };
  };

  // Save personal Notes per Day
  const saveDayNotes = (dayId: string, content: string) => {
    triggerStreakUpdate();
    updateProgress(prev => {
      const notes = {
        ...prev.notes,
        [dayId]: {
          dayId,
          content,
          updatedAt: new Date().toISOString(),
        },
      };

      const dayProgress = updateDayCompletionState({ ...prev, notes }, dayId, prev.completedResources, prev.completedProblems);

      return {
        ...prev,
        notes,
        dayProgress,
      };
    });
  };

  // Save daily reflection
  const saveDayReflection = (dayId: string, reflection: string) => {
    triggerStreakUpdate();
    updateProgress(prev => {
      const currentDayProg = prev.dayProgress[dayId] || {
        dayId,
        completed: false,
        checklistItems: [],
      };
      
      const dayProgress = {
        ...prev.dayProgress,
        [dayId]: {
          ...currentDayProg,
          reflection,
        },
      };

      const nextDayProgress = updateDayCompletionState(
        { ...prev, dayProgress },
        dayId,
        prev.completedResources,
        prev.completedProblems
      );

      return {
        ...prev,
        dayProgress: nextDayProgress,
      };
    });
  };

  // Log study session duration
  const logStudyTime = (minutes: number) => {
    if (minutes <= 0) return;
    updateProgress(prev => {
      const today = getTodayString();
      const existingIdx = prev.studyTime.findIndex(s => s.date === today);

      let studyTime = [...prev.studyTime];
      if (existingIdx >= 0) {
        studyTime[existingIdx] = {
          ...studyTime[existingIdx],
          duration: studyTime[existingIdx].duration + minutes,
        };
      } else {
        studyTime.push({ date: today, duration: minutes });
      }

      return {
        ...prev,
        studyTime,
      };
    });
  };

  // Update overall Settings
  const updateSettings = (newSettings: Partial<Settings>) => {
    setSettingsState(prev => {
      const next = { ...prev, ...newSettings };
      repository.saveSettings(next);
      return next;
    });
  };

  // Reset Progress
  const clearAllProgress = () => {
    const emptyProgress = createEmptyProgress(userId, activeTrackId);
    setProgressState(emptyProgress);
    repository.saveProgress(userId, activeTrackId, emptyProgress);
    setUnlockedAchievements([]);
    repository.saveUnlockedAchievements(userId, []);
  };

  return (
    <TrackerContext.Provider
      value={{
        activeTrackId,
        activeTrack,
        loading: loading || sessionLoading,
        error,
        progress,
        settings,
        achievements,
        unlockedAchievements,
        changeTrack,
        toggleResourceCompleted,
        toggleProblemSolved,
        completeRevisionItem,
        saveDayNotes,
        saveDayReflection,
        logStudyTime,
        updateSettings,
        clearAllProgress,
        triggerStreakUpdate,
        allTracks: TRACK_LIST,
        isAuthenticated,
        userId,
        userName,
        syncStatus,
        loginUser,
        registerUser,
        logoutUser,
        checkSession,
        completeProfileSetup
      }}
    >
      {children}
    </TrackerContext.Provider>
  );
};

export const useTracker = () => {
  const context = useContext(TrackerContext);
  if (context === undefined) {
    throw new Error('useTracker must be used within a TrackerProvider');
  }
  return context;
};
