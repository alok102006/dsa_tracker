import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Lock,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  ArrowRight,
  Play,
  BookOpen,
  ArrowLeft,
} from 'lucide-react';
import { useTracker } from '../context/TrackerContext';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { ProgressBar } from '../components/ui/ProgressBar';

export const Roadmaps: React.FC = () => {
  const { roadmapId } = useParams<{ roadmapId?: string }>();
  const { allTracks, activeTrack, progress, changeTrack, error } = useTracker();
  const navigate = useNavigate();

  // Accordion state for expanded weeks
  const [expandedWeeks, setExpandedWeeks] = useState<Record<string, boolean>>({});

  const toggleWeek = (weekId: string) => {
    setExpandedWeeks(prev => ({
      ...prev,
      [weekId]: !prev[weekId],
    }));
  };

  // Rendering Validation Errors
  if (error && error.length > 0) {
    return (
      <div className="space-y-6 animate-in fade-in duration-300">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-destructive">Roadmap Validation Checks</h1>
          <p className="text-muted-foreground text-sm mt-1">Please fix the following issues in your roadmap JSON files:</p>
        </div>
        <div className="bg-destructive/10 border border-destructive/20 text-destructive rounded-2xl p-6 space-y-3 font-mono text-sm max-h-[500px] overflow-y-auto shadow-sm">
          {error.map((err, idx) => (
            <div key={idx} className="flex gap-2">
              <span className="text-destructive font-bold">•</span>
              <span>{err}</span>
            </div>
          ))}
        </div>
        <button
          onClick={() => {
            window.location.href = '/roadmaps';
          }}
          className="text-xs font-bold text-muted-foreground hover:text-foreground transition-colors uppercase tracking-wider flex items-center gap-1.5"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Switch Tracks</span>
        </button>
      </div>
    );
  }

  // 1. Rendering Route "/roadmaps" (Roadmap Selector List)
  if (!roadmapId && !activeTrack) {
    return (
      <div className="space-y-6 animate-in fade-in duration-300">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">Learning Tracks</h1>
          <p className="text-muted-foreground text-sm mt-1">Select a structured learning track to begin your placement preparation.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {allTracks.map(track => {
            return (
              <Card
                key={track.id}
                hoverEffect
                className="cursor-pointer border-border/80 group flex flex-col justify-between p-6 h-56"
                onClick={() => {
                  changeTrack(track.id);
                  navigate(`/roadmaps/${track.id}`);
                }}
              >
                <div>
                  <h3 className="text-lg font-bold group-hover:text-primary transition-colors">{track.title}</h3>
                  <p className="text-xs md:text-sm text-muted-foreground mt-2 leading-relaxed">
                    A comprehensive, structured roadmap containing lessons, curated videos, notes, and selected practice problems.
                  </p>
                </div>
                <div className="flex items-center justify-between border-t border-border mt-6 pt-4 text-xs font-bold text-primary">
                  <span>Start Track</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1.5 transition-transform" />
                </div>
              </Card>
            );
          })}
        </div>
      </div>
    );
  }

  // 2. Rendering Route "/roadmaps/:roadmapId"
  const track = activeTrack;
  if (!track) return null;

  // Let's pre-evaluate locked status for all days.
  const orderedDays: string[] = [];
  track.weeks.forEach(w => {
    w.days.forEach(d => {
      orderedDays.push(d.id);
    });
  });

  // Find index of current active day
  let activeDayIndex = -1;
  for (let i = 0; i < orderedDays.length; i++) {
    if (!progress.dayProgress[orderedDays[i]]?.completed) {
      activeDayIndex = i;
      break;
    }
  }

  const getDayStatus = (dayId: string, idx: number) => {
    const isCompleted = progress.dayProgress[dayId]?.completed || false;
    if (isCompleted) return 'completed';

    if (activeDayIndex === idx) return 'active';

    if (idx > activeDayIndex) {
      // Find if it's in the same week as the active day
      return 'locked';
    }

    return 'upcoming';
  };

  const getDayLabel = (status: string, isSameWeek: boolean) => {
    switch (status) {
      case 'completed':
        return 'Completed';
      case 'active':
        return 'Current Day';
      case 'locked':
        return isSameWeek ? 'Upcoming' : 'Locked';
      default:
        return 'Upcoming';
    }
  };

  const getDayProgressPercent = (day: any) => {
    const dProg = progress.dayProgress[day.id];
    if (!dProg) return 0;
    if (dProg.completed) return 100;

    const totalTasks = day.resources.length + day.problems.length;
    if (totalTasks === 0) return 0;

    const completedRes = day.resources.filter((r: any) => progress.completedResources.includes(r.id)).length;
    const completedProbs = day.problems.filter((p: any) => progress.completedProblems.includes(p.id)).length;

    return ((completedRes + completedProbs) / totalTasks) * 100;
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      
      {/* Switch Tracks navigation trigger */}
      <button
        onClick={() => navigate('/roadmaps')}
        className="text-xs font-bold text-muted-foreground hover:text-foreground transition-colors uppercase tracking-wider flex items-center gap-1.5"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        <span>Switch Tracks</span>
      </button>

      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-foreground">{track.title}</h1>
        <p className="text-muted-foreground text-sm mt-1">{track.description}</p>
      </div>

      {/* Week milestones */}
      <div className="space-y-6">
        {track.weeks.map(week => {
          const completedDaysInWeek = week.days.filter(d => progress.dayProgress[d.id]?.completed).length;
          const weekProgressPercent = week.days.length > 0 ? (completedDaysInWeek / week.days.length) * 100 : 0;
          
          // Collect items to see if active day lies in this week
          const hasActiveDay = week.days.some(d => orderedDays.indexOf(d.id) === activeDayIndex);
          const isExpanded = expandedWeeks[week.id] !== false; // Default expanded

          // Metrics calculations
          const totalProblems = week.days.reduce((sum, d) => sum + d.problems.length, 0);
          const solvedProblems = week.days.reduce((sum, d) => sum + d.problems.filter(p => progress.completedProblems.includes(p.id)).length, 0);
          
          const totalVideos = week.days.reduce((sum, d) => sum + d.resources.filter(r => r.type === 'Video').length, 0);
          const watchedVideos = week.days.reduce((sum, d) => sum + d.resources.filter(r => r.type === 'Video' && progress.completedResources.includes(r.id)).length, 0);

          const totalHours = week.days.reduce((sum, d) => {
            const raw = d.estimatedTime.replace(/[^0-9]/g, '');
            return sum + (Number(raw) || 3);
          }, 0);
          const completedHours = week.days.filter(d => progress.dayProgress[d.id]?.completed).reduce((sum, d) => {
            const raw = d.estimatedTime.replace(/[^0-9]/g, '');
            return sum + (Number(raw) || 3);
          }, 0);
          const remainingHours = Math.max(0, totalHours - completedHours);

          return (
            <div key={week.id} className="border border-border/80 rounded-2xl bg-card shadow-premium overflow-hidden transition-all">
              
              {/* Milestone Accordion Header */}
              <div
                onClick={() => toggleWeek(week.id)}
                className="flex flex-col lg:flex-row lg:items-center justify-between p-5 bg-secondary/35 border-b border-border/70 cursor-pointer select-none gap-4"
              >
                {/* Title and Badge */}
                <div className="flex items-start gap-3.5 min-w-0">
                  <div className="p-2.5 rounded-xl bg-primary/10 text-primary border border-primary/20 shrink-0">
                    <BookOpen className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-bold text-primary uppercase tracking-wider">Milestone {week.weekNumber}</span>
                      {hasActiveDay && (
                        <Badge variant="primary" className="text-[9px] px-1.5 py-0">Current Week</Badge>
                      )}
                    </div>
                    <h3 className="text-base font-extrabold text-foreground truncate">{week.title}</h3>
                  </div>
                </div>

                {/* Metrics Row */}
                <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-muted-foreground font-semibold">
                  
                  {/* Progress Info */}
                  <div className="flex flex-col gap-1 min-w-[100px]">
                    <div className="flex justify-between items-center text-[10px]">
                      <span>Progress</span>
                      <span className="text-foreground">{completedDaysInWeek}/{week.days.length} Days</span>
                    </div>
                    <ProgressBar value={weekProgressPercent} className="h-1 bg-secondary w-full" />
                  </div>

                  <div className="shrink-0">
                    <p className="text-[9px] uppercase tracking-wider text-muted-foreground font-bold">Solved</p>
                    <p className="text-xs font-extrabold text-foreground">{solvedProblems} / {totalProblems} Tasks</p>
                  </div>

                  <div className="shrink-0">
                    <p className="text-[9px] uppercase tracking-wider text-muted-foreground font-bold">Videos</p>
                    <p className="text-xs font-extrabold text-foreground">{watchedVideos} / {totalVideos} Complete</p>
                  </div>

                  <div className="shrink-0">
                    <p className="text-[9px] uppercase tracking-wider text-muted-foreground font-bold">Remaining</p>
                    <p className="text-xs font-extrabold text-foreground">{remainingHours} hrs</p>
                  </div>

                  <div className="shrink-0 p-1 rounded-lg border border-border/80 bg-background/50 text-muted-foreground hover:text-foreground">
                    {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                  </div>
                </div>
              </div>

              {/* Accordion Content Grid of Day Nodes */}
              {isExpanded && (
                <div className="p-5 grid grid-cols-1 md:grid-cols-2 gap-4 bg-card">
                  {week.days.map((day) => {
                    const globalIdx = orderedDays.indexOf(day.id);
                    const status = getDayStatus(day.id, globalIdx);
                    const progressPercent = getDayProgressPercent(day);
                    const isSameWeek = week.days.some(d => orderedDays.indexOf(d.id) === activeDayIndex);

                    const difficultyColors = {
                      Easy: 'success' as const,
                      Medium: 'warning' as const,
                      Hard: 'danger' as const,
                      Mixed: 'info' as const,
                    };

                    const isInteractable = status !== 'locked';

                    return (
                      <Card
                        key={day.id}
                        hoverEffect={isInteractable}
                        onClick={() => isInteractable && navigate(`/roadmaps/${track.id}/day/${day.id}`)}
                        className={`relative border transition-all duration-300 p-4.5 flex flex-col justify-between ${
                          status === 'completed'
                            ? 'border-success/20 bg-success/[0.01]'
                            : status === 'active'
                            ? 'border-primary/30 bg-primary/[0.01] glow-primary'
                            : 'opacity-55 border-border/50 bg-secondary/15 select-none pointer-events-none'
                        }`}
                      >
                        <div>
                          <div className="flex items-center justify-between mb-2">
                            <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Day {day.dayNumber}</span>
                            <div className="flex items-center gap-1.5">
                              <Badge variant={difficultyColors[day.difficulty]}>{day.difficulty}</Badge>
                              {status === 'completed' ? (
                                <CheckCircle2 className="w-4 h-4 text-success fill-success/10 shrink-0" />
                              ) : status === 'active' ? (
                                <Play className="w-4 h-4 text-primary shrink-0 fill-primary/10" />
                              ) : (
                                <Lock className="w-4 h-4 text-muted-foreground shrink-0 opacity-70" />
                              )}
                            </div>
                          </div>

                          <h4 className={`text-sm font-bold truncate ${status === 'completed' ? 'line-through text-muted-foreground/80' : 'text-foreground'}`}>
                            {day.topic}
                          </h4>
                          <p className="text-[10px] text-muted-foreground font-semibold uppercase tracking-wider mt-1">
                            {day.problems.length > 0 ? day.problems[0].pattern : 'General'}
                          </p>
                        </div>

                        {/* Card Footer Progress & Hours */}
                        <div className="mt-5 space-y-3 pt-3 border-t border-border/40">
                          {status !== 'locked' && (
                            <ProgressBar value={progressPercent} className="h-1" />
                          )}
                          <div className="flex items-center justify-between text-[11px] text-muted-foreground font-semibold">
                            <div className="flex items-center gap-1">
                              <Clock className="w-3.5 h-3.5" />
                              <span>{day.estimatedTime}</span>
                            </div>
                            <span className={`text-[10px] font-bold uppercase tracking-wider ${status === 'completed' ? 'text-success' : status === 'active' ? 'text-primary' : 'text-muted-foreground'}`}>
                              {getDayLabel(status, isSameWeek)}
                            </span>
                          </div>
                        </div>
                      </Card>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
