import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Flame,
  Play,
  TrendingUp,
  Clock,
  ChevronRight,
  Calendar,
  CheckCircle2,
  Award,
  Zap,
} from 'lucide-react';
import { useTracker } from '../context/TrackerContext';
import { StatCard } from '../components/ui/StatCard';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { ProgressBar } from '../components/ui/ProgressBar';
import { getRevisionDueToday } from '../services/revision';


export const Dashboard: React.FC = () => {
  const { activeTrack, progress, settings, completeRevisionItem, achievements, unlockedAchievements } = useTracker();
  const navigate = useNavigate();
  const [studyMinutes, setStudyMinutes] = useState(15);

  const todayStr = new Date().toISOString().split('T')[0];

  // Revision lists
  const revisionsDueToday = getRevisionDueToday(progress.revisions, todayStr);

  // Compute stats
  const totalDays = activeTrack
    ? activeTrack.weeks.reduce((sum, w) => sum + w.days.length, 0)
    : 0;

  const completedDaysCount = Object.values(progress.dayProgress).filter(d => d.completed).length;
  const progressPercent = totalDays > 0 ? (completedDaysCount / totalDays) * 100 : 0;
  const daysLeft = Math.max(0, totalDays - completedDaysCount);

  // Find "Current Day" (first incomplete day)
  let currentDay: any = null;
  let currentWeek: any = null;
  let isAllComplete = false;

  if (activeTrack) {
    for (const w of activeTrack.weeks) {
      for (const d of w.days) {
        const dProg = progress.dayProgress[d.id];
        if (!dProg || !dProg.completed) {
          currentDay = d;
          currentWeek = w;
          break;
        }
      }
      if (currentDay) break;
    }
  }

  // Fallback to last day if complete
  if (!currentDay && activeTrack && activeTrack.weeks.length > 0) {
    const lastWeek = activeTrack.weeks[activeTrack.weeks.length - 1];
    if (lastWeek.days.length > 0) {
      currentDay = lastWeek.days[lastWeek.days.length - 1];
      currentWeek = lastWeek;
      isAllComplete = true;
    }
  }

  // Today's Study Time
  const todayStudyEntry = progress.studyTime.find(s => s.date === todayStr);
  const todayStudyDuration = todayStudyEntry ? todayStudyEntry.duration : 0;
  const studyGoalProgress = Math.min(100, (todayStudyDuration / settings.dailyGoalMinutes) * 100);

  const handleStudyLogSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const val = Number(studyMinutes);
    if (val > 0) {
      const event = new CustomEvent('log-study-time', { detail: { minutes: val } });
      window.dispatchEvent(event);
      setStudyMinutes(15);
    }
  };

  const { logStudyTime } = useTracker();
  useEffect(() => {
    const handler = (e: Event) => {
      const minutes = (e as CustomEvent).detail.minutes;
      logStudyTime(minutes);
    };
    window.addEventListener('log-study-time', handler);
    return () => window.removeEventListener('log-study-time', handler);
  }, [logStudyTime]);

  const difficultyColors = {
    Easy: 'success' as const,
    Medium: 'warning' as const,
    Hard: 'danger' as const,
    Mixed: 'info' as const,
  };

  // Get 3 recent achievements
  const unlockedMap = new Map(unlockedAchievements.map(a => [a.achievementId, a.unlockedAt]));
  const recentAchievements = achievements
    .filter(a => unlockedMap.has(a.id))
    .slice(0, 3);

  // Pattern mastery counts
  const solvedPatterns: Record<string, number> = {};
  if (activeTrack) {
    const solvedIds = new Set(progress.completedProblems);
    activeTrack.weeks.forEach(w => {
      w.days.forEach(d => {
        d.problems.forEach(p => {
          if (solvedIds.has(p.id)) {
            solvedPatterns[p.pattern] = (solvedPatterns[p.pattern] || 0) + 1;
          }
        });
      });
    });
  }

  const topPatterns = Object.entries(solvedPatterns)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3);

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      
      {/* Welcome Greeting Card */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 bg-gradient-to-r from-primary/10 via-primary/[0.03] to-transparent border border-primary/20 rounded-2xl shadow-premium">
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight mb-1 text-foreground">
            Welcome back, {settings.username}! 👋
          </h1>
          <p className="text-muted-foreground text-xs md:text-sm">
            {progress.currentStreak > 0
              ? `You are on a ${progress.currentStreak}-day learning streak! Ready to solve some problems?`
              : "Let's start today's focus to begin your learning streak!"}
          </p>
        </div>
        {currentDay && (
          <button
            onClick={() => navigate(`/roadmaps/${activeTrack?.id}/day/${currentDay?.id}`)}
            className="flex items-center gap-2 px-5 py-3 rounded-2xl bg-primary text-primary-foreground font-bold hover:bg-primary/95 transition-all shadow-md glow-primary shrink-0 text-sm hover:shadow"
          >
            <span>{isAllComplete ? 'Review Roadmap' : 'Continue Learning'}</span>
            <Play className="w-4 h-4 fill-current" />
          </button>
        )}
      </div>

      {/* KPI Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <StatCard
          title="Overall Progress"
          value={`${Math.round(progressPercent)}%`}
          icon={<TrendingUp className="w-5 h-5 text-primary" />}
          description={`${completedDaysCount} / ${totalDays} Days Complete`}
          color="bg-primary"
        />
        <StatCard
          title="Consistency Fire"
          value={`${progress.currentStreak} Days`}
          icon={<Flame className="w-5 h-5 text-amber-500 fill-amber-500/10" />}
          description={`Longest streak: ${progress.longestStreak} days`}
          color="bg-amber-500"
        />
        <StatCard
          title="Revision Stack"
          value={`${revisionsDueToday.length} Due`}
          icon={<Calendar className="w-5 h-5 text-warning" />}
          description="Spaced repetition due today"
          color="bg-warning"
        />
        <StatCard
          title="Days Remaining"
          value={`${daysLeft} Days`}
          icon={<Zap className="w-5 h-5 text-purple-500" />}
          description={`Track total: ${totalDays} days`}
          color="bg-purple-600"
        />
      </div>

      {/* Main Split Columns */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Column: Today's target & Logging */}
        <div className="lg:col-span-2 space-y-8">
          
          {/* Today's Target Card (Biggest visual card) */}
          <div className="space-y-4">
            <h2 className="text-lg font-bold uppercase tracking-wider text-muted-foreground">Today's Target Focus</h2>
            
            {currentDay ? (
              <Card className="relative overflow-hidden border-primary/20 bg-primary/[0.01] shadow-premium p-6 sm:p-8 flex flex-col justify-between min-h-[280px]">
                <div className="absolute top-0 right-0 bg-primary/10 text-primary px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider rounded-bl-2xl border-l border-b border-primary/15 select-none">
                  Next Up
                </div>

                <div className="space-y-3">
                  <p className="text-xs font-bold text-primary uppercase tracking-wider">
                    Day {currentDay.dayNumber} • {currentWeek?.title}
                  </p>
                  <h3 className="text-xl sm:text-2xl font-extrabold text-foreground leading-tight tracking-tight">
                    {currentDay.topic}
                  </h3>
                  <p className="text-sm text-muted-foreground leading-relaxed max-w-2xl">
                    {currentDay.objective}
                  </p>
                </div>

                <div className="mt-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-6 border-t border-border/80">
                  <div className="flex flex-wrap gap-4 text-xs font-semibold text-muted-foreground">
                    <div>Difficulty: <Badge variant={difficultyColors[currentDay.difficulty as keyof typeof difficultyColors]}>{currentDay.difficulty}</Badge></div>
                    <div className="flex items-center gap-1.5">Est: {currentDay.estimatedTime}</div>
                    <div className="flex items-center gap-1.5">{currentDay.problems.length} Problems</div>
                    <div className="flex items-center gap-1.5">{currentDay.resources.length} Videos</div>
                  </div>

                  <button
                    onClick={() => navigate(`/roadmaps/${activeTrack?.id}/day/${currentDay?.id}`)}
                    className="inline-flex items-center gap-1.5 px-4.5 py-2.5 rounded-xl bg-primary text-primary-foreground font-bold hover:bg-primary/95 text-xs sm:text-sm shadow-sm glow-primary select-none transition-all hover:shadow"
                  >
                    <span>Start Day Details</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </Card>
            ) : (
              <Card className="text-center py-12 border-dashed border-2 flex flex-col items-center justify-center">
                <CheckCircle2 className="w-12 h-12 text-success mx-auto mb-3" />
                <h3 className="text-lg font-bold text-foreground">Track Finished! 🎓</h3>
                <p className="text-sm text-muted-foreground max-w-sm mt-1">Excellent job. You have completed the entire placement roadmap. You can continue reviewing day items.</p>
              </Card>
            )}
          </div>

          {/* Quick study logging & Goal visual */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card className="flex flex-col justify-between">
              <div>
                <h3 className="text-sm font-bold text-foreground mb-4 uppercase tracking-wider flex items-center gap-2">
                  <Clock className="w-4 h-4 text-primary" />
                  <span>Log Study Session</span>
                </h3>
                <form onSubmit={handleStudyLogSubmit} className="flex items-center gap-3">
                  <input
                    type="number"
                    min="1"
                    max="480"
                    value={studyMinutes}
                    onChange={e => setStudyMinutes(Math.max(1, Number(e.target.value)))}
                    className="w-20 px-3 py-2 border border-border/80 rounded-xl bg-secondary text-sm font-bold text-center focus:outline-none focus:ring-1 focus:ring-primary"
                  />
                  <span className="text-xs text-muted-foreground font-bold">minutes</span>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-primary text-primary-foreground font-bold rounded-xl text-xs hover:bg-primary/95 transition-all shadow-sm active:scale-95 glow-primary select-none"
                  >
                    Log
                  </button>
                </form>
              </div>
              <p className="text-[10px] text-muted-foreground mt-4 leading-relaxed border-t border-border/40 pt-2 font-medium">
                Tip: Tracking daily prep hours builds analytics to predict your interview readiness.
              </p>
            </Card>

            <Card className="flex flex-col justify-between">
              <div>
                <h3 className="text-sm font-bold text-foreground mb-4 uppercase tracking-wider flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-primary" />
                  <span>Daily Study Goal</span>
                </h3>
                <div className="space-y-2">
                  <div className="flex justify-between items-center text-xs font-semibold">
                    <span className="text-muted-foreground">Today's Duration</span>
                    <span className="text-foreground">{todayStudyDuration} / {settings.dailyGoalMinutes} mins</span>
                  </div>
                  <ProgressBar value={studyGoalProgress} className="h-2 bg-secondary" />
                </div>
              </div>
              <p className="text-[10px] text-muted-foreground mt-4 font-medium select-none">
                Goal status: {studyGoalProgress >= 100 ? "Goal achieved today! 🎉" : `${Math.round(100 - studyGoalProgress)}% remaining`}
              </p>
            </Card>
          </div>

          {/* Recent Badges Widget */}
          <div className="space-y-4 pt-2">
            <h2 className="text-sm font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
              <Award className="w-4.5 h-4.5 text-amber-500 fill-amber-500/10" />
              <span>Recent Badges</span>
            </h2>
            {recentAchievements.length === 0 ? (
              <Card className="text-center py-6 border-dashed border text-muted-foreground text-xs leading-relaxed">
                No achievements unlocked yet. Complete milestones to earn medals!
              </Card>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {recentAchievements.map(ach => (
                  <div key={ach.id} className="p-3 rounded-xl border border-border bg-card/60 flex items-center gap-3">
                    <div className="p-2 bg-amber-500/10 text-amber-500 border border-amber-500/20 rounded-lg shrink-0">
                      <Award className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-foreground truncate">{ach.title}</p>
                      <p className="text-[10px] text-muted-foreground truncate mt-0.5">{ach.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>


        </div>

        {/* Right Column: Revisions & Insights */}
        <div className="space-y-8">
          
          {/* Revision Queue (due today) */}
          <div className="space-y-4">
            <h2 className="text-lg font-bold uppercase tracking-wider text-muted-foreground flex items-center justify-between">
              <span>Revision Due</span>
              <Badge variant={revisionsDueToday.length > 0 ? 'warning' : 'secondary'}>
                {revisionsDueToday.length}
              </Badge>
            </h2>

            <Card className="flex flex-col max-h-[340px]">
              <div className="flex-1 overflow-y-auto space-y-2.5 pr-1">
                {revisionsDueToday.length === 0 ? (
                  <div className="text-center py-10 text-muted-foreground select-none flex flex-col items-center justify-center min-h-[220px]">
                    <CheckCircle2 className="w-8 h-8 text-success opacity-40 mb-2" />
                    <p className="text-xs font-bold text-foreground/80">No revisions due today 🎉</p>
                    <p className="text-[10px] opacity-75 mt-0.5 max-w-[200px] leading-relaxed">
                      All caught up. Keep solving roadmap problems to queue cards.
                    </p>
                  </div>
                ) : (
                  revisionsDueToday.map((rev) => (
                    <div
                      key={rev.id}
                      className="p-3 rounded-xl border border-border/80 bg-card hover:bg-secondary/40 transition-colors flex items-center justify-between gap-3 group"
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-foreground truncate">{rev.problemTitle}</p>
                        <p className="text-[9px] text-muted-foreground truncate mt-0.5 font-semibold uppercase">{rev.pattern}</p>
                      </div>

                      <button
                        onClick={() => completeRevisionItem(rev.id)}
                        className="text-[10px] font-bold px-2.5 py-1.5 rounded-lg bg-warning/10 hover:bg-warning text-warning hover:text-warning-foreground transition-all shrink-0 select-none hover:shadow"
                      >
                        Check
                      </button>
                    </div>
                  ))
                )}
              </div>
              <div className="border-t border-border/60 mt-3 pt-2 text-center shrink-0">
                <button
                  onClick={() => navigate('/revision')}
                  className="text-xs font-bold text-primary hover:text-primary/80 transition-colors"
                >
                  View Revision Engine &rarr;
                </button>
              </div>
            </Card>
          </div>

          {/* Quick Stats / Pattern Mastery */}
          <div className="space-y-4">
            <h2 className="text-lg font-bold uppercase tracking-wider text-muted-foreground">Pattern Mastery</h2>
            
            <Card className="p-5 flex flex-col justify-between">
              {topPatterns.length === 0 ? (
                <div className="text-center py-6 text-xs text-muted-foreground font-semibold">
                  Solve problems to see pattern records.
                </div>
              ) : (
                <div className="space-y-3.5">
                  {topPatterns.map(([pat, count]) => (
                    <div key={pat} className="flex justify-between items-center text-xs">
                      <span className="font-semibold text-foreground/80 truncate max-w-[160px]">{pat}</span>
                      <span className="text-[10px] bg-secondary border border-border/60 px-2 py-0.5 rounded-md text-muted-foreground font-bold shrink-0">
                        {count} solved
                      </span>
                    </div>
                  ))}
                </div>
              )}
              <div className="border-t border-border/40 mt-4 pt-3 text-center">
                <button
                  onClick={() => navigate('/statistics')}
                  className="text-xs font-bold text-primary hover:text-primary/80 transition-colors"
                >
                  View Performance Charts &rarr;
                </button>
              </div>
            </Card>
          </div>

        </div>

      </div>
    </div>
  );
};
