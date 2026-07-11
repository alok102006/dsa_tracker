# Implementation Plan - DSA Placement Platform

This revised plan incorporates the architectural enhancements required to transition the tracker into a production-quality, modular, and scalable learning platform.

## Proposed System Architecture

```mermaid
graph TD
    A[Vite Frontend] --> B[Storage Layer]
    B --> C[Local Storage Provider]
    B -.-> D[Future: REST API Provider]
    A --> E[Revision Engine]
    A --> F[Achievement Engine]
    A --> G[Modular Search Service]
    H[JSON Data Files] --> A
    subgraph JSON Content
        H1[Roadmaps / Tracks]
        H2[Achievements]
    end
```

## User Review Required

> [!IMPORTANT]
> - **Roadmap Immutability**: All roadmap files (`/data/roadmaps/*.json`) will remain strictly read-only and static. All dynamic states (completions, notes, reflections, revisions) are tracked in the user's local store.
> - **Unified Storage Provider**: The state management is decoupled using an abstract interface (`StorageService`) so that it can be seamlessly switched to a Spring Boot REST API in the future.
> - **Revision Engine (Spaced Repetition)**: Tracks problem solved dates and calculates reminders based on intervals (1, 3, 7, 15, 30 days).

---

## Proposed Changes

### 1. Data Models & JSON Schemas

We will create two sample tracks in `frontend/public/data/roadmaps/`:
- `dsa-placement.json`
- `blind75.json`

#### [NEW] [dsa-placement.json](file:///c:/Users/Asus/Desktop/Tracker/frontend/public/data/roadmaps/dsa-placement.json)
```json
{
  "id": "dsa-placement",
  "title": "DSA Placement Bootcamp",
  "description": "Comprehensive placement prep roadmap.",
  "weeks": [
    {
      "weekNumber": 1,
      "title": "Arrays & Hashing",
      "days": [
        {
          "dayNumber": 1,
          "topic": "Two Sum & HashMaps",
          "difficulty": "Easy",
          "estimatedTime": "2 hours",
          "objective": "Understand the efficiency gains of hash map lookups over brute-force arrays.",
          "learningGoals": [
            "Implement brute-force two-pointer solution O(N^2)",
            "Optimize to O(N) using HashMap lookup",
            "Understand space-time complexity trade-offs"
          ],
          "resources": [
            {
              "id": "r1_1_1",
              "type": "Video",
              "title": "Two Sum - HashMap Visualized",
              "channel": "NeetCode",
              "duration": "14:20",
              "url": "https://www.youtube.com/watch?v=KLlXCFG5TkA"
            },
            {
              "id": "r1_1_2",
              "type": "Cheat Sheet",
              "title": "Array & HashMap Complexity Table",
              "url": "https://example.com/array-cheatsheet"
            }
          ],
          "problems": [
            {
              "id": "p1_1_1",
              "title": "Two Sum",
              "platform": "LeetCode",
              "difficulty": "Easy",
              "url": "https://leetcode.com/problems/two-sum/",
              "pattern": "Arrays & Hashing",
              "estimatedTime": "15 mins",
              "companies": ["Google", "Amazon", "Meta"]
            }
          ]
        }
      ]
    }
  ]
}
```

#### [NEW] [achievements.json](file:///c:/Users/Asus/Desktop/Tracker/frontend/public/data/achievements.json)
Contains rules for data-driven achievements:
```json
[
  {
    "id": "first_steps",
    "title": "First Steps",
    "description": "Complete your first day in any track",
    "category": "completion",
    "threshold": 1,
    "icon": "Compass"
  },
  {
    "id": "array_master",
    "title": "Array Master",
    "description": "Solve 10 Array problems",
    "category": "problems_pattern",
    "targetPattern": "Arrays & Hashing",
    "threshold": 10,
    "icon": "LayoutGrid"
  }
]
```

---

### 2. Frontend Directory Structure (Feature-Based)

```
frontend/
├── public/
│   └── data/
│       ├── roadmaps/
│       │   ├── dsa-placement.json
│       │   └── blind75.json
│       └── achievements.json
├── src/
│   ├── types/
│   │   ├── roadmap.ts
│   │   ├── progress.ts
│   │   ├── achievement.ts
│   │   └── settings.ts
│   ├── services/
│   │   ├── storage.ts          (Unified storage abstraction)
│   │   ├── revision.ts         (Spaced Repetition engine)
│   │   ├── achievements.ts     (Badge calculator)
│   │   └── search.ts           (Modular multi-field filtering)
│   ├── hooks/
│   │   ├── useLocalStorage.ts
│   │   └── useTracker.ts       (Pipes state from storage layer)
│   ├── components/
│   │   └── ui/                 (Themeable components: Card, Button, Checkbox)
│   ├── features/
│   │   ├── layout/             (Premium navigation & collapsible sidebar)
│   │   ├── dashboard/          (Duolingo-style grid, progress maps, revision panels)
│   │   ├── roadmap/            (Collapsible week cards & status indicators)
│   │   ├── day-details/        (Checked tasks, resource list, note editor, reflections)
│   │   ├── statistics/         (Custom SVG graphs & progress meters)
│   │   ├── achievements/       (Achievements gallery)
│   │   └── search/             (Global search modal)
│   ├── App.tsx
│   └── main.tsx
```

### 3. Core Logic & State Management

- **Storage Service (`services/storage.ts`)**:
  Defines an interface `StorageService` containing:
  - `getProgress()` / `saveProgress()`
  - `getNotes()` / `saveNotes()`
  - `getRevisions()` / `saveRevisions()`
  - `getSettings()` / `saveSettings()`
  We will implement this in `src/services/storage.ts` using `localStorage` for Phase 1. It exposes hooks that can be swapped with backend fetch calls.
  
- **Revision Engine (`services/revision.ts`)**:
  When a problem is completed, calculate revision dates at intervals (Day 1, 3, 7, 15, 30). Store the due date. The dashboard scans this structure to list:
  - Revisions Due Today (past due or today)
  - Upcoming Revisions
  - Completed Revisions

- **Achievement Evaluator (`services/achievements.ts`)**:
  A function that evaluates the overall user progress states against the requirements in `achievements.json` to flag which badges are unlocked.

- **Global Search Engine (`services/search.ts`)**:
  A modular filtering service matching titles, content, notes, problems, and categories.

---

### 4. Backend Structure (Spring Boot Scaffolding)

Set up a standard Maven multi-module architecture:
- `backend/pom.xml`
- `backend/src/main/resources/schema.sql` (Relational schema representing `Progress`, `Revision`, `Achievement`, `Note` mapped to User accounts)
- Scaffolding Java classes with Spring JPA models.

---

## Verification Plan

### Automated Verification
- Verify React app builds correctly: `npm run build`.
- Verify TypeScript types match JSON files.

### Manual Verification
1. Open the UI, toggle different learning tracks (e.g. DSA Placement, Blind 75) and confirm UI structure and items update instantly.
2. Complete elements of "Today's Checklist" (videos, problems, notes) and confirm immediate change in overall metrics and dashboard card tasks.
3. Solve a problem, navigate to the Dashboard/Revision view, and confirm that spaced repetition instances are generated.
4. Verify local persistence: write notes, reload the page, and confirm note persistence.
