# Educentrix.online FYP scope guidance for internship

## Project
Educentrix.online is a web academic management system. For this internship track we implement everything except the AI layer.

## Husnain ownership (non-AI)
1. Monorepo foundation + shared contracts
2. Database schema and diagrams
3. JWT authentication
4. Core REST API endpoints and file uploading
5. Gamification and personal productivity backend
6. Campus notice board backend
7. Smart notification center backend
8. User preferences API
9. Integration testing / smoke path
10. Report writing for architecture and database sections

## Explicitly not Husnain internship implementation
- Student academic risk detector
- Smart assessment scheduler
- ML dataset generation / model training / FastAPI ML service

## Stack for this track
React + Node/Express + PostgreSQL/Sequelize + shared Zod contracts in `packages/shared`.
See `Docs/ARCHITECTURE.md`.

## Weekly glide path
Follow `Docs/IMPLEMENTATION_PLAN.md` phases 0 through 9.

## Supervisor expectation
Every practical task ends with a short "why this design" note in `intern-context/JOURNAL.md` and a green smoke check.
