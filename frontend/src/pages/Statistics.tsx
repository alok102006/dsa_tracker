import React from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';
import { Trophy, Clock, BarChart2, Star, AlertTriangle, Calendar, Award } from 'lucide-react';
import { useTracker } from '../context/TrackerContext';
import { Card } from '../components/ui/Card';
import { StatCard } from '../components/ui/StatCard';

export const Statistics: React.FC = () => {
  const { activeTrack, progress, achievements, unlockedAchievements } = useTracker();

  const todayStr = new Date().toISOString().split('T')[0];

  // 1. Difficulty distribution calculation
  let easySolved = 0;
  let mediumSolved = 0;
  let hardSolved = 0;
  let totalEasy = 0;
  let totalMedium = 0;
  let totalHard = 0;

  if (activeTrack) {
    const solvedIds = new Set(progress.completedProblems);
    activeTrack.weeks.forEach(w => {
      w.days.forEach(d => {
        d.problems.forEach(p => {
          if (p.difficulty === 'Easy') totalEasy++;
          else if (p.difficulty === 'Medium') totalMedium++;
          else if (p.difficulty === 'Hard') totalHard++;

          if (solvedIds.has(p.id)) {
            if (p.difficulty === 'Easy') easySolved++;
            else if (p.difficulty === 'Medium') mediumSolved++;
            else if (p.difficulty === 'Hard') hardSolved++;
          }
        });
      });
    });
  }

  const difficultyData = [
    { name: 'Easy', value: easySolved, color: '#22c55e' },
    { name: 'Medium', value: mediumSolved, color: '#f59e0b' },
    { name: 'Hard', value: hardSolved, color: '#ef4444' },
  ].filter(d => d.value > 0);

  // 2. Study time last 7 days calculation
  const last7Days = Array.from({ length: 7 }).map((_, idx) => {
    const date = new Date();
    date.setDate(date.getDate() - idx);
    const dateStr = date.toISOString().split('T')[0];
    return dateStr;
  }).reverse();

  const studyTimeData = last7Days.map(dateStr => {
    const entry = progress.studyTime.find(s => s.date === dateStr);
    const dateLabel = new Date(dateStr).toLocaleDateString(undefined, { weekday: 'short', day: 'numeric' });
    return {
      date: dateLabel,
      minutes: entry ? entry.duration : 0,
    };
  });

  const studyMinutesThisWeek = progress.studyTime
    .filter(s => last7Days.includes(s.date))
    .reduce((sum, entry) => sum + entry.duration, 0);
  const studyHoursThisWeek = (studyMinutesThisWeek / 60).toFixed(1);

  // 3. Solved pattern analysis calculation
  const patternCounts: Record<string, { total: number; solved: number; percent: number }> = {};
  if (activeTrack) {
    activeTrack.weeks.forEach(w => {
      w.days.forEach(d => {
        d.problems.forEach(p => {
          const pat = p.pattern;
          if (!patternCounts[pat]) {
            patternCounts[pat] = { total: 0, solved: 0, percent: 0 };
          }
          patternCounts[pat].total++;
          if (progress.completedProblems.includes(p.id)) {
            patternCounts[pat].solved++;
          }
        });
      });
    });
    Object.entries(patternCounts).forEach(([pat, data]) => {
      patternCounts[pat].percent = data.total > 0 ? (data.solved / data.total) * 100 : 0;
    });
  }

  const patternData = Object.entries(patternCounts).map(([pattern, counts]) => ({
    name: pattern,
    solved: counts.solved,
    total: counts.total,
  }));

  // Find Strongest and Weakest patterns based on solved percentage
  let strongestTopic = 'None yet';
  let strongestPercent = -1;
  let weakestTopic = 'None yet';
  let weakestPercent = 101;

  Object.entries(patternCounts).forEach(([pat, data]) => {
    if (data.solved > 0 && data.percent > strongestPercent) {
      strongestPercent = data.percent;
      strongestTopic = pat;
    }
    if (data.solved < data.total && data.percent < weakestPercent) {
      weakestPercent = data.percent;
      weakestTopic = pat;
    }
  });

  // 4. General Stats Calculations
  const totalStudyMinutes = progress.studyTime.reduce((sum, entry) => sum + entry.duration, 0);
  const totalStudyHours = (totalStudyMinutes / 60).toFixed(1);

  const activeDaysCount = progress.studyTime.length;
  const avgStudyMinutes = activeDaysCount > 0 ? Math.round(totalStudyMinutes / activeDaysCount) : 0;

  const totalProblemsSolved = progress.completedProblems.length;

  const completedDaysCount = Object.values(progress.dayProgress).filter(d => d.completed).length;
  const totalDays = activeTrack
    ? activeTrack.weeks.reduce((sum, w) => sum + w.days.length, 0)
    : 60;
  const daysLeft = Math.max(0, totalDays - completedDaysCount);

  // Completion Prediction: calculate target completion date based on study frequency
  let completionPrediction = 'N/A';
  if (completedDaysCount > 0 && activeDaysCount > 0) {
    const daysSinceStart = Math.ceil(
      (new Date(todayStr).getTime() - new Date(progress.studyTime[0].date).getTime()) / (1000 * 60 * 60 * 24)
    ) || 1;
    const daysPerCalendarDay = completedDaysCount / daysSinceStart;
    if (daysPerCalendarDay > 0) {
      const calendarDaysNeeded = Math.ceil(daysLeft / daysPerCalendarDay);
      const predictionDate = new Date();
      predictionDate.setDate(predictionDate.getDate() + calendarDaysNeeded);
      completionPrediction = predictionDate.toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      });
    }
  } else {
    // default projection
    const predictionDate = new Date();
    predictionDate.setDate(predictionDate.getDate() + daysLeft);
    completionPrediction = predictionDate.toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight">Performance Analytics</h1>
        <p className="text-muted-foreground text-sm mt-1">Detailed statistical insights into study patterns, problem difficulties, and unlocked milestones.</p>
      </div>

      {/* KPI Overview stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <StatCard
          title="Total Hours Studied"
          value={`${totalStudyHours} hrs`}
          icon={<Clock className="w-5 h-5" />}
          description={`Avg: ${avgStudyMinutes} mins/day across ${activeDaysCount} active days`}
          color="bg-primary"
        />
        <StatCard
          title="Weekly Study Time"
          value={`${studyHoursThisWeek} hrs`}
          icon={<BarChart2 className="w-5 h-5" />}
          description="Duration in the last 7 days"
          color="bg-success"
        />
        <StatCard
          title="Problems Solved"
          value={`${totalProblemsSolved} solved`}
          icon={<Award className="w-5 h-5" />}
          description={`Easy: ${easySolved} • Med: ${mediumSolved} • Hard: ${hardSolved}`}
          color="bg-purple-600"
        />
        <StatCard
          title="Trophies Earned"
          value={`${unlockedAchievements.length} / ${achievements.length}`}
          icon={<Trophy className="w-5 h-5 text-amber-500" />}
          description="Milestone badges unlocked"
          color="bg-amber-500"
        />
      </div>

      {/* Structured Placement Insights Box */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Strongest Topic Card */}
        <Card className="border-success/15 bg-success/[0.01] flex flex-col justify-between p-5 min-h-[140px]">
          <div>
            <div className="flex items-center gap-2 text-success mb-1">
              <Star className="w-4 h-4 fill-success/10" />
              <span className="text-[10px] font-bold uppercase tracking-wider">Strongest Topic</span>
            </div>
            <h4 className="text-base font-extrabold text-foreground truncate">{strongestTopic}</h4>
          </div>
          <p className="text-xs text-muted-foreground mt-3 leading-relaxed">
            {strongestPercent >= 0
              ? `You have solved ${Math.round(strongestPercent)}% of all registered problems under this pattern.`
              : 'Start solving problems to analyze strengths.'}
          </p>
        </Card>

        {/* Weakest Topic Card */}
        <Card className="border-warning/15 bg-warning/[0.01] flex flex-col justify-between p-5 min-h-[140px]">
          <div>
            <div className="flex items-center gap-2 text-warning mb-1">
              <AlertTriangle className="w-4 h-4 fill-warning/10" />
              <span className="text-[10px] font-bold uppercase tracking-wider">Focus Target</span>
            </div>
            <h4 className="text-base font-extrabold text-foreground truncate">{weakestTopic}</h4>
          </div>
          <p className="text-xs text-muted-foreground mt-3 leading-relaxed">
            {weakestPercent <= 100
              ? `Only ${Math.round(weakestPercent)}% solved. Allocate study sessions to reinforce this concept.`
              : 'Excellent! No weak categories detected yet.'}
          </p>
        </Card>

        {/* Completion Prediction Card */}
        <Card className="border-primary/15 bg-primary/[0.01] flex flex-col justify-between p-5 min-h-[140px]">
          <div>
            <div className="flex items-center gap-2 text-primary mb-1">
              <Calendar className="w-4 h-4" />
              <span className="text-[10px] font-bold uppercase tracking-wider">Completion Target</span>
            </div>
            <h4 className="text-base font-extrabold text-foreground truncate">{completionPrediction}</h4>
          </div>
          <p className="text-xs text-muted-foreground mt-3 leading-relaxed">
            Based on your historic completion frequency, you are projected to complete the 60-day bootcamp by this date.
          </p>
        </Card>

      </div>

      {/* Interactive Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Weekly Study Time History */}
        <Card className="flex flex-col h-[360px]">
          <h3 className="text-xs font-bold text-foreground mb-4 uppercase tracking-wider">Study Time (Last 7 Days)</h3>
          <div className="flex-1 w-full text-xs font-semibold">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={studyTimeData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                <XAxis dataKey="date" stroke="hsl(var(--muted-foreground))" tickLine={false} />
                <YAxis stroke="hsl(var(--muted-foreground))" tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'hsl(var(--card))',
                    borderColor: 'hsl(var(--border))',
                    color: 'hsl(var(--foreground))',
                    borderRadius: '12px',
                  }}
                />
                <Bar dataKey="minutes" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} maxBarSize={45} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Solved by DSA Pattern */}
        <Card className="flex flex-col h-[360px]">
          <h3 className="text-xs font-bold text-foreground mb-4 uppercase tracking-wider">Solved by DSA Pattern</h3>
          {patternData.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-muted-foreground text-xs leading-relaxed">
              Start solving practice problems to view pattern tracking.
            </div>
          ) : (
            <div className="flex-1 w-full text-xs font-semibold">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={patternData} layout="vertical" margin={{ top: 10, right: 10, left: 10, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="hsl(var(--border))" />
                  <XAxis type="number" stroke="hsl(var(--muted-foreground))" tickLine={false} />
                  <YAxis dataKey="name" type="category" stroke="hsl(var(--muted-foreground))" tickLine={false} width={110} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'hsl(var(--card))',
                      borderColor: 'hsl(var(--border))',
                      color: 'hsl(var(--foreground))',
                      borderRadius: '12px',
                    }}
                  />
                  <Bar dataKey="solved" fill="hsl(var(--primary))" name="Solved" radius={[0, 4, 4, 0]} maxBarSize={20} />
                  <Bar dataKey="total" fill="hsl(var(--secondary))" name="Total Problems" radius={[0, 4, 4, 0]} maxBarSize={20} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </Card>

        {/* Difficulty Distribution Chart */}
        <Card className="flex flex-col h-[320px] lg:col-span-2 items-center">
          <h3 className="text-xs font-bold text-foreground mb-4 self-start uppercase tracking-wider">Difficulty Distribution</h3>
          {totalProblemsSolved === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-muted-foreground text-xs leading-relaxed">
              Solve problems to view difficulty charts.
            </div>
          ) : (
            <div className="flex-1 w-full max-w-md text-xs font-semibold">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={difficultyData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {difficultyData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'hsl(var(--card))',
                      borderColor: 'hsl(var(--border))',
                      color: 'hsl(var(--foreground))',
                      borderRadius: '12px',
                    }}
                  />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </Card>
      </div>

    </div>
  );
};
