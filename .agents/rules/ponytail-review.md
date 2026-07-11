---
trigger: always_on
---

The implementation plan is good, and you can proceed, but I want to improve the UX before implementation.

Please include the following changes in the redesign.

--------------------------------------------------

1. Dashboard should become the "Home" page

The dashboard should immediately answer:

• What should I study today?
• How much have I completed?
• What should I revise today?
• How many days are left until I finish?

Today's Lesson should be the biggest card on the screen.

The Continue Learning button should always take the user directly to the next unfinished day.

--------------------------------------------------

2. Roadmap UX

Instead of only expandable week cards, make the roadmap visually resemble a learning journey.

Each week should appear as a milestone.

Each day should show

✔ Completed

▶ Current Day

🔒 Locked

○ Upcoming

When a week is expanded, users should immediately see their progress without opening every day.

Include

Week Progress

Problems Solved

Videos Completed

Estimated Remaining Time

--------------------------------------------------

3. Day Details should become the learning workspace

This is where users spend most of their time.

Instead of one long page, divide it into clear sections.

Overview

Today's Goal

Concepts

Videos

Practice Problems

Notes

Placement Insight

Revision Timeline

Study Timer

Each section should be visually separated.

The Notes section should remain visible without excessive scrolling.

--------------------------------------------------

4. Problem Cards

Every problem card should clearly display

Problem Name

Difficulty Badge

Pattern

Estimated Time

Platform

Completion Checkbox

Open Problem Button

Later we may also add Company Tags.

--------------------------------------------------

5. Video Cards

Each video should display

Thumbnail

Duration

Teacher

Watch Button

Completion Checkbox

--------------------------------------------------

6. Statistics

Instead of only charts, also display insights.

Examples

Your strongest topic

Your weakest topic

Average study hours

Problems solved this week

Completion prediction

Current streak

Longest streak

These insights should feel useful instead of decorative.

--------------------------------------------------

7. Better Empty States

Whenever there is no data, show friendly empty state cards instead of blank sections.

Example

"No revisions due today 🎉"

"No notes yet."

"Complete today's lesson to unlock tomorrow."

--------------------------------------------------

8. Responsive Design

Do not only resize the desktop layout.

Design proper mobile layouts.

Dashboard

Roadmap

Day Details

Notes

Statistics

All should have dedicated mobile layouts.

--------------------------------------------------

9. Performance

Memoize expensive components.

Lazy-load pages.

Avoid unnecessary re-renders.

Skeleton loaders instead of layout shifts.

--------------------------------------------------

10. Component Architecture

Move toward a reusable design system.

Create reusable components for

Button

Card

Section

Badge

Progress Bar

Problem Card

Video Card

Stat Card

Empty State

Dialog

Toast

Timeline

Accordion

Avoid duplicated UI.

--------------------------------------------------

11. Visual Consistency

Use one spacing system.

One border radius system.

One typography scale.

One shadow system.

One icon style.

One animation style.

The application should feel like one cohesive product rather than different pages built independently.

--------------------------------------------------

12. Do NOT redesign only with glassmorphism.

Use glass effects sparingly.

Prioritize readability, accessibility, and information hierarchy over visual effects.

--------------------------------------------------

13. Keep all existing functionality working.

Do not modify

Repository

Business Logic

Roadmap JSON

Progress Tracking

Backend

Only improve the presentation layer.

--------------------------------------------------

14. Before implementing every page, think from the perspective of a student preparing for placements.

Every screen should make it obvious what the next action is.

The goal is not just to make the application beautiful.

The goal is to make studying effortless.

Proceed only after incorporating these UX improvements into the implementation.