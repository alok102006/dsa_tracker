# Technical Debt Report - DSA Placement Platform

This report reviews the codebase's current state from the perspective of a Senior Staff Engineer, identifying architecture bottlenecks, files over 250 lines, logic duplications, and scalability concerns.

---

## 1. Components & Files Over 250 Lines

Several layout and view files violate the Single Responsibility Principle (SRP) by mixing view layouts with state synchronization, stopwatch polling, and debounced text saving.

### [DayDetails.tsx](file:///c:/Users/Asus/Desktop/Tracker/frontend/src/pages/DayDetails.tsx) (360 lines)
- **Concerns**: Manages the stopwatch timer state, notes autosave debounce, reflection input saves, checklists generation, and overall day completions.
- **Refactoring Action**:
  - Extract the stopwatch logic into a standalone component (`StudyTimer.tsx`).
  - Extract notes editor with its debounced timer into `DayNotesEditor.tsx`.
  - Extract reflection log box into `ReflectionEditor.tsx`.

### [Dashboard.tsx](file:///c:/Users/Asus/Desktop/Tracker/frontend/src/pages/Dashboard.tsx) (302 lines)
- **Concerns**: Performs dashboard metric calculations, logs study minutes inputs, and manages list renderings for overdue and upcoming revisions.
- **Refactoring Action**:
  - Move the welcome card to `WelcomeBanner.tsx`.
  - Move the study logging form to `StudyTimeForm.tsx`.

### [Statistics.tsx](file:///c:/Users/Asus/Desktop/Tracker/frontend/src/pages/Statistics.tsx) (259 lines)
- **Concerns**: Builds complex Recharts visualization charts, extracts category distributions, and renders the achievements card grids.
- **Refactoring Action**:
  - Extract individual chart bindings into a `/statistics/charts` subdirectory (e.g. `StudyTimeHistoryChart.tsx`, `PatternDistributionChart.tsx`).

### [TrackerContext.tsx](file:///c:/Users/Asus/Desktop/Tracker/frontend/src/context/TrackerContext.tsx) (480 lines)
- **Concerns**: Serves as the central state engine. Contains helper calculations for streaks, resource checking, coding problem completion, and achievement evaluation.
- **Refactoring Action**:
  - Split state logic into modular custom hooks (e.g., `useStreakTracker`, `useRevisionTracker`) that return updater methods.

---

## 2. Architectural Issues & Future Scalability

### Synchronous Storage API
- **Issue**: The `TrackerRepository` interface exposes synchronous methods (`getProgress`, `saveProgress`) which match `localStorage` access patterns.
- **Impact**: Swapping this with a Spring Boot REST API will cause compiler errors because HTTP requests are inherently asynchronous.
- **Priority**: **High**
- **Action**: Refactor `TrackerRepository` signatures to return `Promise<T>`.

### Hardcoded Track Catalogs
- **Issue**: The `TRACK_LIST` mapping (`dsa-placement`, `blind-75`) is hardcoded inside `TrackerContext.tsx`.
- **Impact**: Adding new learning tracks requires modifying TypeScript code.
- **Priority**: **Medium**
- **Action**: Move the track index map to a static `tracks.json` catalog list under `/public/data/` or serve it via a REST API endpoint.

### Custom Window Event Emitters
- **Issue**: Study time logging on the dashboard fires a custom window event (`log-study-time`) to communicate with the context.
- **Impact**: Circumvents React context dispatch models and is difficult to type statically.
- **Priority**: **Medium**
- **Action**: Pass the `logStudyTime` context function directly to components or use a structured dispatcher.

---

## 3. Prioritized Technical Debt Backlog

| Priority | Issue | Category | Remediation |
| :--- | :--- | :--- | :--- |
| **P0** | Synchronous Storage Repository | Architecture | Convert `TrackerRepository` signatures to return Promises. |
| **P1** | Components > 250 Lines | Code Complexity | Refactor [DayDetails.tsx](file:///c:/Users/Asus/Desktop/Tracker/frontend/src/pages/DayDetails.tsx) and [TrackerContext.tsx](file:///c:/Users/Asus/Desktop/Tracker/frontend/src/context/TrackerContext.tsx) into sub-components & hooks. |
| **P2** | Dynamic JSON Type Validation | Type Safety | Integrate Zod schema validation in [validation.ts](file:///c:/Users/Asus/Desktop/Tracker/frontend/src/services/validation.ts) for stricter schema checking. |
| **P3** | Hardcoded Track Catalogs | Scalability | Externalize track catalogs into `/public/data/tracks.json`. |
| **P4** | Hand-rolled Debounces | Code Smell | Replace stopwatch/autosave debouncing logic with a generic custom hook `useDebounce`. |
