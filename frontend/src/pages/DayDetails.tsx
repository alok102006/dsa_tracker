import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  BookOpen,
  Video,
  FileText,
  CheckCircle2,
  Play,
  Pause,
  AlertCircle,
  Save,
  Sparkles,
  RefreshCw,
} from 'lucide-react';
import { useTracker } from '../context/TrackerContext';
import { ProblemCard } from '../components/ui/ProblemCard';
import { ResourceCard } from '../components/ui/ResourceCard';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { ProgressBar } from '../components/ui/ProgressBar';
import { Button } from '../components/ui/Button';

export const DayDetails: React.FC = () => {
  const { roadmapId, dayId } = useParams<{ roadmapId: string; dayId: string }>();
  const {
    activeTrack,
    progress,
    toggleResourceCompleted,
    toggleProblemSolved,
    saveDayNotes,
    saveDayReflection,
    logStudyTime,
  } = useTracker();
  const navigate = useNavigate();

  // Find target Day and Week
  let currentDay: any = null;
  let currentWeek: any = null;
  if (activeTrack) {
    for (const w of activeTrack.weeks) {
      const found = w.days.find(d => d.id === dayId);
      if (found) {
        currentDay = found;
        currentWeek = w;
        break;
      }
    }
  }

  // Study Timer states
  const [timerSeconds, setTimerSeconds] = useState(0);
  const [timerActive, setTimerActive] = useState(false);

  // Notes Autosave states
  const storedNote = progress.notes[dayId || '']?.content || '';
  const [noteContent, setNoteContent] = useState(storedNote);
  const [noteSaveStatus, setNoteSaveStatus] = useState<'saved' | 'saving' | 'dirty'>('saved');

  // Reflection states
  const storedReflection = progress.dayProgress[dayId || '']?.reflection || '';
  const [reflection, setReflection] = useState(storedReflection);
  const [reflectionSaveStatus, setReflectionSaveStatus] = useState<'saved' | 'saving'>('saved');

  const autosaveTimerRef = useRef<any | null>(null);

  // Sync state if progress loads/reloads
  useEffect(() => {
    if (storedNote !== noteContent && noteSaveStatus === 'saved') {
      setNoteContent(storedNote);
    }
  }, [storedNote]);

  useEffect(() => {
    if (storedReflection !== reflection && reflectionSaveStatus === 'saved') {
      setReflection(storedReflection);
    }
  }, [storedReflection]);

  // Stopwatch effect
  useEffect(() => {
    let interval: any | null = null;
    if (timerActive) {
      interval = setInterval(() => {
        setTimerSeconds(s => s + 1);
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [timerActive]);

  // Autosave notes logic
  const handleNoteChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const val = e.target.value;
    setNoteContent(val);
    setNoteSaveStatus('dirty');

    if (autosaveTimerRef.current) {
      clearTimeout(autosaveTimerRef.current);
    }

    setNoteSaveStatus('saving');
    autosaveTimerRef.current = setTimeout(() => {
      if (dayId) {
        saveDayNotes(dayId, val);
        setNoteSaveStatus('saved');
      }
    }, 1200); // 1.2 second debounce
  };

  // Save Reflection on blur / submit
  const handleReflectionSave = () => {
    if (dayId) {
      setReflectionSaveStatus('saving');
      saveDayReflection(dayId, reflection);
      setReflectionSaveStatus('saved');
    }
  };

  // Commit stopwatch study minutes
  const handleLogStopwatchMinutes = () => {
    const minutes = Math.floor(timerSeconds / 60);
    if (minutes > 0) {
      logStudyTime(minutes);
      setTimerSeconds(s => s % 60); // keep remainder seconds
    }
  };

  if (!currentDay) {
    return (
      <div className="text-center py-12">
        <AlertCircle className="w-12 h-12 text-danger mx-auto mb-4" />
        <h3 className="text-lg font-bold">Day details not found</h3>
        <button onClick={() => navigate('/roadmaps')} className="text-sm text-primary font-bold mt-2">
          Return to roadmaps
        </button>
      </div>
    );
  }

  const notesWritten = noteContent.trim().length > 0;
  const reflectionWritten = reflection.trim().length > 0;

  // Items for Today's Checklist
  const checklistItems = [
    ...currentDay.resources.map((r: any) => ({
      id: r.id,
      label: `Watch: ${r.title}`,
      completed: progress.completedResources.includes(r.id),
      type: 'video' as const,
      toggle: () => toggleResourceCompleted(currentDay!.id, r.id),
    })),
    ...currentDay.problems.map((p: any) => ({
      id: p.id,
      label: `Solve: ${p.title} (${p.platform})`,
      completed: progress.completedProblems.includes(p.id),
      type: 'problem' as const,
      toggle: () => toggleProblemSolved(currentDay!.id, p.id),
    })),
    {
      id: `notes-${currentDay.id}`,
      label: 'Write personal study notes',
      completed: notesWritten,
      type: 'note' as const,
      toggle: () => {},
    },
    {
      id: `reflection-${currentDay.id}`,
      label: 'Complete reflection log',
      completed: reflectionWritten,
      type: 'reflection' as const,
      toggle: () => {},
    },
  ];

  const totalChecklistCount = checklistItems.length;
  const completedChecklistCount = checklistItems.filter(item => item.completed).length;
  const checklistPercent = totalChecklistCount > 0 ? (completedChecklistCount / totalChecklistCount) * 100 : 0;

  const formatTimer = (totalSecs: number) => {
    const mins = Math.floor(totalSecs / 60);
    const secs = totalSecs % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const difficultyColors = {
    Easy: 'success' as const,
    Medium: 'warning' as const,
    Hard: 'danger' as const,
    Mixed: 'info' as const,
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      
      {/* Header back navigation */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => navigate(`/roadmaps/${roadmapId}`)}
          className="text-xs font-bold text-muted-foreground hover:text-foreground transition-colors uppercase tracking-wider flex items-center gap-1.5"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Roadmap</span>
        </button>
      </div>

      {/* Main topic header */}
      <div>
        <p className="text-xs font-bold text-primary uppercase tracking-wider mb-1">
          Day {currentDay.dayNumber} • {currentWeek?.title}
        </p>
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-foreground">{currentDay.topic}</h1>
          <Badge variant={difficultyColors[currentDay.difficulty as keyof typeof difficultyColors]}>{currentDay.difficulty}</Badge>
          <Badge variant="secondary" className="font-semibold text-xs">{currentDay.estimatedTime}</Badge>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Column: Learning Checklist Workspace */}
        <div className="lg:col-span-2 space-y-8">
          
          {/* Day Objective Card */}
          <Card>
            <h3 className="text-sm font-bold uppercase tracking-wider text-muted-foreground mb-3 flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-primary" />
              <span>Today's Goal</span>
            </h3>
            <p className="text-sm text-foreground leading-relaxed font-semibold">{currentDay.objective}</p>

            {currentDay.learningGoals && currentDay.learningGoals.length > 0 && (
              <>
                <h4 className="text-xs font-bold text-muted-foreground uppercase tracking-wider mt-6 mb-3">Learning Objectives</h4>
                <ul className="space-y-2 text-xs md:text-sm text-muted-foreground list-inside list-disc font-medium">
                  {currentDay.learningGoals.map((goal: string, idx: number) => (
                    <li key={idx}>{goal}</li>
                  ))}
                </ul>
              </>
            )}
          </Card>

          {/* Videos Checklist section */}
          {currentDay.resources && currentDay.resources.length > 0 && (
            <div className="space-y-4">
              <h3 className="text-base font-bold flex items-center gap-2 text-foreground">
                <Video className="w-4 h-4 text-primary" />
                <span>Learning Videos</span>
              </h3>
              <div className="grid grid-cols-1 gap-4">
                {currentDay.resources.map((res: any) => (
                  <ResourceCard
                    key={res.id}
                    resource={res}
                    completed={progress.completedResources.includes(res.id)}
                    onToggleCompleted={() => toggleResourceCompleted(currentDay!.id, res.id)}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Problems Checklist Section */}
          {currentDay.problems && currentDay.problems.length > 0 && (
            <div className="space-y-4">
              <h3 className="text-base font-bold flex items-center gap-2 text-foreground">
                <CheckCircle2 className="w-4 h-4 text-success" />
                <span>Practice Problems</span>
              </h3>
              <div className="grid grid-cols-1 gap-4">
                {currentDay.problems.map((prob: any) => (
                  <ProblemCard
                    key={prob.id}
                    problem={prob}
                    solved={progress.completedProblems.includes(prob.id)}
                    onToggleSolved={() => toggleProblemSolved(currentDay!.id, prob.id)}
                  />
                ))}
              </div>
            </div>
          )}

        </div>

        {/* Right Column: Sticky Controls & Reflection/Notes Editor */}
        <div className="space-y-6">
          <div className="lg:sticky lg:top-20 space-y-6 max-h-[calc(100vh-100px)] lg:overflow-y-auto pr-1">
            
            {/* Timer & Session commit */}
            <Card className="border-primary/20">
              <h3 className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-3">Study Session Timer</h3>
              <div className="flex items-center justify-between p-4 bg-secondary/60 rounded-xl border border-border/80">
                <span className="font-mono text-xl font-extrabold text-foreground">{formatTimer(timerSeconds)}</span>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    className="p-2 rounded-xl"
                    onClick={() => setTimerActive(!timerActive)}
                  >
                    {timerActive ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 fill-current" />}
                  </Button>
                  {timerSeconds >= 60 && (
                    <Button
                      variant="success"
                      size="sm"
                      onClick={handleLogStopwatchMinutes}
                      className="px-3"
                    >
                      Log
                    </Button>
                  )}
                </div>
              </div>
              
              {/* Daily Checklist progress */}
              <div className="space-y-2.5 mt-5 pt-4 border-t border-border/60">
                <div className="flex justify-between items-center text-xs font-semibold">
                  <span className="text-muted-foreground">Tasks Complete</span>
                  <span className="text-foreground">{completedChecklistCount} / {totalChecklistCount}</span>
                </div>
                <ProgressBar value={checklistPercent} className="h-1.5" />
              </div>
            </Card>

            {/* Notes Textarea (autosaved) */}
            <Card className="flex flex-col h-[280px]">
              <div className="flex items-center justify-between mb-3 shrink-0">
                <h3 className="text-xs font-bold text-foreground flex items-center gap-1.5 uppercase tracking-wider">
                  <FileText className="w-4 h-4 text-warning" />
                  <span>My Workspace Notes</span>
                </h3>
                <div className="text-[10px] font-bold text-muted-foreground uppercase flex items-center gap-1">
                  <Save className="w-3 h-3" />
                  <span>{noteSaveStatus === 'saved' ? 'Saved' : noteSaveStatus === 'saving' ? 'Saving...' : 'Draft'}</span>
                </div>
              </div>

              <textarea
                value={noteContent}
                onChange={handleNoteChange}
                placeholder="Type your notes, code structures, dynamic programming state equations, or logic complexities here..."
                className="flex-1 w-full bg-secondary/50 border border-border/80 rounded-xl p-3 text-xs md:text-sm focus:outline-none focus:ring-1 focus:ring-primary resize-none placeholder:text-muted-foreground font-mono"
              />
            </Card>

            {/* Placement Insights panel */}
            <Card>
              <h3 className="text-xs font-bold text-foreground flex items-center gap-1.5 uppercase tracking-wider mb-2.5">
                <Sparkles className="w-4 h-4 text-amber-500 fill-amber-500/10" />
                <span>Placement Insight</span>
              </h3>
              <p className="text-xs text-muted-foreground leading-relaxed font-medium">
                {currentDay.whyThisMatters || "This concept represents a fundamental block tested frequently during company technical screenings."}
              </p>
            </Card>

            {/* Revision Timeline tracker */}
            <Card>
              <h3 className="text-xs font-bold text-foreground flex items-center gap-1.5 uppercase tracking-wider mb-3">
                <RefreshCw className="w-4 h-4 text-primary" />
                <span>Revision Milestones</span>
              </h3>
              <div className="space-y-2 text-[11px] text-muted-foreground font-semibold">
                <div className="flex items-center justify-between">
                  <span>Stage 1: Day +1</span>
                  <Badge variant="secondary">Next Day</Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span>Stage 2: Day +3</span>
                  <Badge variant="secondary">Short Term</Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span>Stage 3: Day +7</span>
                  <Badge variant="secondary">Weekly Review</Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span>Stage 4: Day +15</span>
                  <Badge variant="secondary">Bi-weekly</Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span>Stage 5: Day +30</span>
                  <Badge variant="secondary">Monthly Lock</Badge>
                </div>
              </div>
            </Card>

            {/* Reflection Card */}
            <Card className="flex flex-col h-[200px]">
              <div className="flex items-center justify-between mb-3 shrink-0">
                <h3 className="text-xs font-bold text-foreground uppercase tracking-wider">
                  <span>Self Reflection</span>
                </h3>
                <div className="text-[10px] font-semibold text-muted-foreground uppercase">
                  {reflectionSaveStatus === 'saving' ? 'Saving...' : 'Saved'}
                </div>
              </div>

              <textarea
                value={reflection}
                onChange={e => setReflection(e.target.value)}
                onBlur={handleReflectionSave}
                placeholder="What was challenging? What was the key takeaway today?"
                className="flex-1 w-full bg-secondary/50 border border-border/80 rounded-xl p-3 text-xs md:text-sm focus:outline-none focus:ring-1 focus:ring-primary resize-none placeholder:text-muted-foreground"
              />
            </Card>

          </div>
        </div>

      </div>
    </div>
  );
};
