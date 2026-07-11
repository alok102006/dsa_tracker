import React, { useState } from 'react';
import { User, Calendar, Clock, Trash2, ShieldAlert, Check } from 'lucide-react';
import { useTracker } from '../context/TrackerContext';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';

export const Settings: React.FC = () => {
  const { settings, updateSettings, clearAllProgress } = useTracker();

  const [username, setUsername] = useState(settings.username);
  const [dailyGoal, setDailyGoal] = useState(settings.dailyGoalMinutes);
  const [targetDate, setTargetDate] = useState(settings.targetCompletionDate || '');
  const [showConfirmReset, setShowConfirmReset] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings({
      username: username.trim() || 'Coder',
      dailyGoalMinutes: Math.max(1, Number(dailyGoal)),
      targetCompletionDate: targetDate || undefined,
    });
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 2000);
  };

  const handleReset = () => {
    clearAllProgress();
    setShowConfirmReset(false);
    setUsername('Coder');
    setDailyGoal(45);
    setTargetDate('');
  };

  return (
    <div className="space-y-6 max-w-2xl animate-in fade-in duration-300">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight">System Settings</h1>
        <p className="text-muted-foreground text-sm mt-1">Manage your personalized profile preferences and system data resets.</p>
      </div>

      <Card>
        <h3 className="text-base font-bold mb-5 flex items-center gap-2">
          <User className="w-5 h-5 text-primary" />
          <span>Profile Configuration</span>
        </h3>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Username */}
          <div className="space-y-1.5">
            <label className="text-sm font-semibold text-muted-foreground">Username</label>
            <input
              type="text"
              value={username}
              onChange={e => setUsername(e.target.value)}
              className="w-full px-4 py-2 border border-border rounded-lg bg-secondary text-sm focus:outline-none focus:ring-1 focus:ring-primary"
              required
            />
          </div>

          {/* Daily Goal minutes */}
          <div className="space-y-1.5">
            <label className="text-sm font-semibold text-muted-foreground">Daily Study Goal (minutes)</label>
            <div className="flex items-center gap-2">
              <input
                type="number"
                min="1"
                max="480"
                value={dailyGoal}
                onChange={e => setDailyGoal(Number(e.target.value))}
                className="w-full px-4 py-2 border border-border rounded-lg bg-secondary text-sm focus:outline-none focus:ring-1 focus:ring-primary"
                required
              />
              <Clock className="w-5 h-5 text-muted-foreground" />
            </div>
          </div>

          {/* Target completion date */}
          <div className="space-y-1.5">
            <label className="text-sm font-semibold text-muted-foreground flex items-center gap-1">
              <span>Target Track Completion Date</span>
              <span className="text-[10px] text-muted-foreground uppercase">(Optional)</span>
            </label>
            <div className="flex items-center gap-2">
              <input
                type="date"
                value={targetDate}
                onChange={e => setTargetDate(e.target.value)}
                className="w-full px-4 py-2 border border-border rounded-lg bg-secondary text-sm focus:outline-none focus:ring-1 focus:ring-primary"
              />
              <Calendar className="w-5 h-5 text-muted-foreground" />
            </div>
          </div>

          <div className="flex items-center gap-3 pt-3">
            <Button type="submit" variant="primary" className="gap-2">
              {saveSuccess ? (
                <>
                  <Check className="w-4 h-4" />
                  <span>Preferences Saved!</span>
                </>
              ) : (
                <span>Save Settings</span>
              )}
            </Button>
          </div>
        </form>
      </Card>

      {/* Danger Zone */}
      <Card className="border-danger/20 relative overflow-hidden bg-danger/[0.01]">
        <h3 className="text-base font-bold text-danger mb-2 flex items-center gap-2">
          <ShieldAlert className="w-5 h-5" />
          <span>Danger Zone</span>
        </h3>
        <p className="text-xs text-muted-foreground leading-relaxed mb-6">
          Resetting your data will erase all achievements, daily streaks, logged study times, notes, and checklist items. This action is irreversible.
        </p>

        {showConfirmReset ? (
          <div className="space-y-4">
            <div className="p-3.5 rounded-lg border border-danger/30 bg-danger/5 text-xs text-danger font-semibold flex items-center gap-2">
              Are you absolutely sure? All data will be permanently deleted.
            </div>
            <div className="flex items-center gap-3">
              <Button onClick={handleReset} variant="danger">
                Yes, Delete Everything
              </Button>
              <Button onClick={() => setShowConfirmReset(false)} variant="outline">
                Cancel
              </Button>
            </div>
          </div>
        ) : (
          <Button onClick={() => setShowConfirmReset(true)} variant="danger" className="gap-2">
            <Trash2 className="w-4 h-4" />
            <span>Reset Application Progress</span>
          </Button>
        )}
      </Card>
    </div>
  );
};
