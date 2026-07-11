import type { UserProgress } from '../types/progress';
import type { Settings } from '../types/settings';
import type { UserAchievement } from '../types/achievement';

export interface TrackerRepository {
  getProgress(userId: string, trackId: string): UserProgress;
  saveProgress(userId: string, trackId: string, progress: UserProgress): void;
  getSettings(): Settings;
  saveSettings(settings: Settings): void;
  getUnlockedAchievements(userId: string): UserAchievement[];
  saveUnlockedAchievements(userId: string, achievements: UserAchievement[]): void;
}

const DEFAULT_SETTINGS: Settings = {
  version: '1.0.0',
  theme: 'dark',
  username: 'Coder',
  dailyGoalMinutes: 45,
};

export const createEmptyProgress = (userId: string, trackId: string): UserProgress => ({
  version: '1.0.0',
  userId,
  trackId,
  completedResources: [],
  completedProblems: [],
  dayProgress: {},
  notes: {},
  revisions: [],
  currentStreak: 0,
  longestStreak: 0,
  studyTime: [],
});


export class LocalStorageTrackerRepository implements TrackerRepository {
  getProgress(userId: string, trackId: string): UserProgress {
    const key = `progress_${userId}_${trackId}`;
    const stored = localStorage.getItem(key);
    if (!stored) {
      const initial = createEmptyProgress(userId, trackId);
      this.saveProgress(userId, trackId, initial);
      return initial;
    }
    try {
      return JSON.parse(stored);
    } catch {
      return createEmptyProgress(userId, trackId);
    }
  }

  saveProgress(userId: string, trackId: string, progress: UserProgress): void {
    const key = `progress_${userId}_${trackId}`;
    localStorage.setItem(key, JSON.stringify(progress));
  }

  getSettings(): Settings {
    const stored = localStorage.getItem('app_settings');
    if (!stored) {
      this.saveSettings(DEFAULT_SETTINGS);
      return DEFAULT_SETTINGS;
    }
    try {
      return JSON.parse(stored);
    } catch {
      return DEFAULT_SETTINGS;
    }
  }

  saveSettings(settings: Settings): void {
    localStorage.setItem('app_settings', JSON.stringify(settings));
  }

  getUnlockedAchievements(userId: string): UserAchievement[] {
    const key = `achievements_${userId}`;
    const stored = localStorage.getItem(key);
    if (!stored) return [];
    try {
      return JSON.parse(stored);
    } catch {
      return [];
    }
  }

  saveUnlockedAchievements(userId: string, achievements: UserAchievement[]): void {
    const key = `achievements_${userId}`;
    localStorage.setItem(key, JSON.stringify(achievements));
  }
}

// Single instance for application consumption (swappable later)
export class SwappableTrackerRepository implements TrackerRepository {
  private local = new LocalStorageTrackerRepository();
  private remote = new RemoteTrackerRepository(this.local);

  private getActiveRepository(): TrackerRepository {
    if (sessionAuthenticated) {
      return this.remote;
    }
    return this.local;
  }

  getProgress(userId: string, trackId: string): UserProgress {
    return this.getActiveRepository().getProgress(userId, trackId);
  }

  saveProgress(userId: string, trackId: string, progress: UserProgress): void {
    this.getActiveRepository().saveProgress(userId, trackId, progress);
  }

  getSettings(): Settings {
    return this.getActiveRepository().getSettings();
  }

  saveSettings(settings: Settings): void {
    this.getActiveRepository().saveSettings(settings);
  }

  getUnlockedAchievements(userId: string): UserAchievement[] {
    return this.getActiveRepository().getUnlockedAchievements(userId);
  }

  saveUnlockedAchievements(userId: string, achievements: UserAchievement[]): void {
    this.getActiveRepository().saveUnlockedAchievements(userId, achievements);
  }

  public getRemoteRepository(): RemoteTrackerRepository {
    return this.remote;
  }
}

export type SyncStatus = 'saved' | 'saving' | 'failed' | 'offline';

let sessionAuthenticated = false;
let syncStatusCallback: ((status: SyncStatus) => void) | null = null;
let currentSyncStatus: SyncStatus = 'saved';

export const setSessionAuthenticated = (auth: boolean) => {
  sessionAuthenticated = auth;
};

export const isSessionAuthenticated = () => {
  return sessionAuthenticated;
};

export const onSyncStatusChange = (callback: (status: SyncStatus) => void) => {
  syncStatusCallback = callback;
  callback(currentSyncStatus);
};

export const setSyncStatus = (status: SyncStatus) => {
  currentSyncStatus = status;
  if (syncStatusCallback) {
    syncStatusCallback(status);
  }
};

export class RemoteTrackerRepository implements TrackerRepository {
  private local: LocalStorageTrackerRepository;
  private syncTimeoutId: any = null;

  constructor(local: LocalStorageTrackerRepository) {
    this.local = local;
    
    // Register online listener to auto-sync when connection returns
    if (typeof window !== 'undefined') {
      window.addEventListener('online', () => {
        this.triggerSync();
      });
    }
  }

  getProgress(userId: string, trackId: string): UserProgress {
    return this.local.getProgress(userId, trackId);
  }

  saveProgress(userId: string, trackId: string, progress: UserProgress): void {
    progress.updatedAt = new Date().toISOString();
    this.local.saveProgress(userId, trackId, progress);
    this.queueSync();
  }

  getSettings(): Settings {
    return this.local.getSettings();
  }

  saveSettings(settings: Settings): void {
    settings.updatedAt = new Date().toISOString();
    this.local.saveSettings(settings);
    this.queueSync();
  }

  getUnlockedAchievements(userId: string): UserAchievement[] {
    return this.local.getUnlockedAchievements(userId);
  }

  saveUnlockedAchievements(userId: string, achievements: UserAchievement[]): void {
    const settings = this.local.getSettings();
    settings.updatedAt = new Date().toISOString();
    this.local.saveSettings(settings);
    
    this.local.saveUnlockedAchievements(userId, achievements);
    this.queueSync();
  }

  private queueSync() {
    setSyncStatus('saving');
    if (this.syncTimeoutId) {
      clearTimeout(this.syncTimeoutId);
    }
    this.syncTimeoutId = setTimeout(() => {
      this.triggerSync();
    }, 1500);
  }

  public async triggerSync() {
    if (!sessionAuthenticated) return;
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      setSyncStatus('offline');
      return;
    }

    const userId = localStorage.getItem('userId');
    if (!userId) return;

    try {
      const dsaProgress = localStorage.getItem(`progress_${userId}_dsa-placement`);
      const blind75Progress = localStorage.getItem(`progress_${userId}_blind-75`);
      const achievements = localStorage.getItem(`achievements_${userId}`);
      const settings = localStorage.getItem('app_settings');

      const progressMap: Record<string, any> = {
        dsaProgress: dsaProgress ? JSON.parse(dsaProgress) : null,
        blind75Progress: blind75Progress ? JSON.parse(blind75Progress) : null,
        achievements: achievements ? JSON.parse(achievements) : [],
        settings: settings ? JSON.parse(settings) : {}
      };

      const response = await fetch('http://localhost:8080/api/progress', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ progressJson: progressMap }),
        credentials: 'include'
      });

      if (response.ok) {
        setSyncStatus('saved');
      } else if (response.status === 401) {
        setSessionAuthenticated(false);
        setSyncStatus('failed');
      } else {
        setSyncStatus('failed');
      }
    } catch (error) {
      console.error('Remote save failed:', error);
      setSyncStatus('failed');
    }
  }
}

export async function loadRemoteProgress(userId: string): Promise<boolean> {
  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    setSyncStatus('offline');
    return false;
  }

  try {
    const response = await fetch('http://localhost:8080/api/progress', {
      headers: {
        'Accept': 'application/json'
      },
      credentials: 'include'
    });

    if (response.status === 404) {
      // No progress on remote yet, we will sync the local one!
      const local = new LocalStorageTrackerRepository();
      const remote = new RemoteTrackerRepository(local);
      await remote.triggerSync();
      return true;
    }

    if (response.ok) {
      const data = await response.json();
      const remoteMap = data.progressJson;
      if (!remoteMap) return true;

      // Conflict resolution: check updatedAt timestamps
      const remoteUpdatedAt = remoteMap.settings?.updatedAt || remoteMap.dsaProgress?.updatedAt || remoteMap.blind75Progress?.updatedAt || data.updatedAt;

      const localSettings = localStorage.getItem('app_settings');
      const localDsa = localStorage.getItem(`progress_${userId}_dsa-placement`);
      const localBlind = localStorage.getItem(`progress_${userId}_blind-75`);

      const parsedSettings = localSettings ? JSON.parse(localSettings) : null;
      const parsedDsa = localDsa ? JSON.parse(localDsa) : null;
      const parsedBlind = localBlind ? JSON.parse(localBlind) : null;

      const localUpdatedAt = parsedSettings?.updatedAt || parsedDsa?.updatedAt || parsedBlind?.updatedAt || '';

      if (localUpdatedAt && remoteUpdatedAt && new Date(localUpdatedAt) > new Date(remoteUpdatedAt)) {
        console.log('Local progress is newer. Skipping overwrite, will sync to remote.');
        const local = new LocalStorageTrackerRepository();
        const remote = new RemoteTrackerRepository(local);
        await remote.triggerSync();
        return true;
      }

      console.log('Remote progress is newer. Overwriting local cache.');
      if (remoteMap.dsaProgress) {
        localStorage.setItem(`progress_${userId}_dsa-placement`, JSON.stringify(remoteMap.dsaProgress));
      }
      if (remoteMap.blind75Progress) {
        localStorage.setItem(`progress_${userId}_blind-75`, JSON.stringify(remoteMap.blind75Progress));
      }
      if (remoteMap.achievements) {
        localStorage.setItem(`achievements_${userId}`, JSON.stringify(remoteMap.achievements));
      }
      if (remoteMap.settings) {
        localStorage.setItem('app_settings', JSON.stringify(remoteMap.settings));
      }
      setSyncStatus('saved');
      return true;
    }
  } catch (error) {
    console.error('Failed to load remote progress:', error);
  }
  return false;
}

export const repository = new SwappableTrackerRepository();

