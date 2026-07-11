import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Calendar, CheckCircle2, Circle, Clock, ExternalLink, ArrowLeft, RefreshCw, Sparkles } from 'lucide-react';
import { useTracker } from '../context/TrackerContext';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { EmptyState } from '../components/ui/EmptyState';
import { getRevisionDueToday, getUpcomingRevisions, getCompletedRevisions } from '../services/revision';

export const Revision: React.FC = () => {
  const { progress, completeRevisionItem } = useTracker();
  const navigate = useNavigate();

  const todayStr = new Date().toISOString().split('T')[0];

  const dueToday = getRevisionDueToday(progress.revisions, todayStr);
  const upcoming = getUpcomingRevisions(progress.revisions, todayStr);
  const completed = getCompletedRevisions(progress.revisions);

  const difficultyColors = {
    Easy: 'success' as const,
    Medium: 'warning' as const,
    Hard: 'danger' as const,
    Mixed: 'info' as const,
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* Header back navigation */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => navigate('/')}
          className="text-xs font-bold text-muted-foreground hover:text-foreground transition-colors uppercase tracking-wider flex items-center gap-1.5"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Dashboard</span>
        </button>
      </div>

      <div>
        <h1 className="text-3xl font-extrabold tracking-tight flex items-center gap-2">
          <RefreshCw className="w-8 h-8 text-primary" />
          <span>Spaced Repetition</span>
        </h1>
        <p className="text-muted-foreground text-sm mt-1">Review solved problems at progressive intervals (1, 3, 7, 15, and 30 days) to lock them in long-term memory.</p>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Due Today Column (takes 2 cols on desktop) */}
        <div className="lg:col-span-2 space-y-6">
          <h2 className="text-lg font-bold flex items-center gap-2 text-foreground">
            <Sparkles className="w-5 h-5 text-amber-500" />
            <span>Due Today ({dueToday.length})</span>
          </h2>

          {dueToday.length === 0 ? (
            <EmptyState
              title="All Caught Up! 🎉"
              description="No revisions are due today. Keep working on the roadmap to build your spaced repetition queue."
              icon={<CheckCircle2 className="w-8 h-8 text-success" />}
              action={
                <Button variant="primary" onClick={() => navigate('/roadmaps')}>
                  Go to Roadmap
                </Button>
              }
            />
          ) : (
            <div className="space-y-4">
              {dueToday.map((rev) => (
                <Card
                  key={rev.id}
                  className="border-primary/20 bg-primary/[0.01] hover:border-primary/45 transition-all shadow-premium"
                >
                  <div className="flex items-start gap-4">
                    <button
                      onClick={() => completeRevisionItem(rev.id)}
                      className="mt-1 flex-shrink-0 text-muted-foreground hover:text-success transition-colors focus:outline-none"
                      title="Complete Revision Check"
                    >
                      <Circle className="w-5 h-5" />
                    </button>

                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2 mb-1.5">
                        <span className="text-xs text-muted-foreground font-semibold uppercase">{rev.platform}</span>
                        <Badge variant={difficultyColors[rev.difficulty]}>{rev.difficulty}</Badge>
                        <Badge variant="info">{rev.pattern}</Badge>
                        <span className="text-[10px] bg-secondary px-2 py-0.5 rounded text-muted-foreground font-bold">
                          Stage {rev.intervalStage + 1}
                        </span>
                      </div>

                      <h4 className="text-base font-bold text-foreground truncate">{rev.problemTitle}</h4>
                      
                      <div className="flex items-center gap-2 mt-3 text-xs text-muted-foreground">
                        <Clock className="w-3.5 h-3.5" />
                        <span>Due: {rev.dueDate === todayStr ? 'Today' : 'Overdue'}</span>
                      </div>
                    </div>

                    <a
                      href={rev.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary text-primary-foreground hover:bg-primary/95 text-xs font-semibold shrink-0"
                    >
                      <span>Solve</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>

        {/* Sidebar Info Column */}
        <div className="space-y-8">
          
          {/* Upcoming Schedule */}
          <div className="space-y-4">
            <h2 className="text-lg font-bold flex items-center gap-2 text-foreground">
              <Calendar className="w-5 h-5 text-muted-foreground" />
              <span>Upcoming ({upcoming.length})</span>
            </h2>

            {upcoming.length === 0 ? (
              <Card className="text-center py-6 border-dashed border text-muted-foreground text-xs leading-relaxed">
                No upcoming revisions scheduled.
              </Card>
            ) : (
              <div className="space-y-3 max-h-[350px] overflow-y-auto pr-1">
                {upcoming.map((rev) => {
                  const daysLeft = Math.ceil(
                    (new Date(rev.dueDate).getTime() - new Date(todayStr).getTime()) / (1000 * 60 * 60 * 24)
                  );
                  return (
                    <div
                      key={rev.id}
                      className="p-3 rounded-xl border border-border/80 bg-card/60 flex items-center justify-between text-xs"
                    >
                      <div className="min-w-0 pr-2">
                        <p className="font-bold text-foreground truncate">{rev.problemTitle}</p>
                        <p className="text-[10px] text-muted-foreground truncate mt-0.5">{rev.pattern}</p>
                      </div>
                      <div className="shrink-0 text-right">
                        <span className="text-[10px] bg-secondary px-1.5 py-0.5 rounded text-muted-foreground font-semibold">
                          Stage {rev.intervalStage + 1}
                        </span>
                        <p className="text-[10px] text-primary/80 font-bold mt-1">in {daysLeft} {daysLeft === 1 ? 'day' : 'days'}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Completed History */}
          <div className="space-y-4">
            <h2 className="text-lg font-bold flex items-center gap-2 text-foreground">
              <CheckCircle2 className="w-5 h-5 text-success" />
              <span>Completed ({completed.length})</span>
            </h2>

            {completed.length === 0 ? (
              <Card className="text-center py-6 border-dashed border text-muted-foreground text-xs">
                No revisions completed yet.
              </Card>
            ) : (
              <div className="space-y-3 max-h-[250px] overflow-y-auto pr-1">
                {completed.map((rev) => (
                  <div
                    key={rev.id}
                    className="p-3 rounded-xl border border-border/60 bg-muted/10 flex items-center justify-between text-xs opacity-75"
                  >
                    <div className="min-w-0">
                      <p className="font-semibold text-foreground/80 line-through truncate">{rev.problemTitle}</p>
                      <p className="text-[10px] text-muted-foreground truncate mt-0.5">Completed at {rev.completedAt}</p>
                    </div>
                    <span className="text-[10px] bg-success/10 text-success border border-success/20 px-1.5 py-0.5 rounded font-semibold shrink-0">
                      Checked
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>

      </div>
    </div>
  );
};
