# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- Students manage coursework, submissions, grades, schedules, personal planning, habits, goals, skills, achievements, campus information, notifications, and their own approved academic insights.
- Faculty manage assigned courses and sections, learning resources, assessments, submissions, grades, scheduling recommendations, and academic-risk views for assigned students.
- Administrators manage institutional users and academic structure, timetable data, campus publishing, aggregate reports, and institution settings.

All three roles are first-class product users. Role scope is enforced by the backend; frontend route guards and hidden actions are usability controls only.

## Product Purpose

EduCentrix is a centralized university academic management web application for institutions that currently coordinate academic work across disconnected portals, messaging groups, learning tools, and personal planners. It brings academic operations, workload-aware scheduling, approved student-risk guidance, productivity tools, campus publishing, notifications, gamification, and accessible personalization into one authenticated experience.

Success means each role can complete its compulsory end-to-end workflows without critical failure; the proposal's scheduler, risk-display, campus-publishing, notification, personalization, and usability criteria can be demonstrated and tested without the frontend fabricating backend or AI outcomes.

## Positioning

EduCentrix combines a conventional academic management hub with two institution-owned intelligence services: workload-aware assessment-date recommendations and weekly academic-risk results. It connects those services to the same course, submission, timetable, notification, and student-planning context while keeping decision authority with faculty and administrators.

## Operating Context

- Pakistan-first university deployment with international-ready formatting and an institution-defined IANA timezone.
- Desktop, tablet, and mobile web use in modern browsers; no native mobile application is required.
- Coursework includes courses, sections, resources, assignments, quiz records, submissions, marks, feedback, calendars, and timetables.
- Campus communication includes events, webinars, seminars, society activities, announcements, and in-app notifications.
- The frontend is developed mock-first against deterministic fictional data through MSW, then integrated against a versioned Express REST API.

## Capabilities and Constraints

- Technology is React, TypeScript, Vite, Tailwind CSS, shadcn/ui, React Router, Axios, TanStack Query, Zod, Recharts, Motion, and MSW.
- The browser calls only the Express API. It never calls PostgreSQL, storage providers, cron jobs, or the FastAPI AI service directly.
- The frontend displays scheduler recommendations and risk results returned by approved APIs. It does not calculate workload scores, classify students, award XP, schedule reminders, or infer predictions.
- Production and demo modes are visibly and technically separated. Demo data is fictional and resettable; production excludes mock workers and role-switch shortcuts.
- Payments, native apps, video conferencing, automated final grading without teacher review, and large-scale multi-institution deployment are outside the compulsory FYP scope.
- Live timed quiz authoring and taking, advanced role editing, audit logs, password recovery, and offline behavior remain contract-dependent decisions.

## Brand Commitments

The product name is EduCentrix. The supplied direction is Academic Modernism: premium, calm, intelligent, elegant, and professional. Brand typography uses Manrope and Inter. The primary color commitments are indigo `#4338CA`, midnight `#15213C`, teal `#0F766E`, and page background `#F7F8FC`. Four accent themes, light and dark modes, high contrast, font-size adjustments, and dashboard customization are required.

## Evidence on Hand

- A final FYP proposal defines the academic scope, three roles, success criteria, technology direction, and team work split.
- A frontend planning kit defines proposed routes, UX workflows, design candidates, integration assumptions, quality gates, and phased delivery.
- A legacy docs-only repository defines earlier non-AI contracts and module sequencing but contains no application implementation.
- No approved OpenAPI contract, production dataset, real AI prediction output, usability result, or running frontend exists in the current workspace. Future work must not fabricate these.

## Product Principles

1. Keep academic responsibilities visible and connected across courses without obscuring institutional ownership.
2. Present intelligence as dated evidence and recommendations, never as unexplained certainty or automatic punishment.
3. Make high-frequency student, faculty, and administrator tasks efficient before adding novelty.
4. Treat privacy, least privilege, and accessible operation as product behavior rather than finishing work.
5. Use one contract and one state model in mock and production modes so demos do not conceal integration gaps.

## Accessibility & Inclusion

Target WCAG 2.2 AA. Support keyboard and screen-reader operation, visible focus, semantic structure, accessible forms and charts, reduced motion, 200 percent zoom and reflow, four accent themes, independent high contrast, and adjustable base font size. Core actions cannot depend on hover, color, drag-and-drop, animation, or fine pointer input.
