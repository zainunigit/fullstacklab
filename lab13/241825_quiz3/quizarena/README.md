# QuizArena - Multi-Panel Trivia Platform (Simple React JS)

A simple ReactJS project: **no backend, no database, no extra libraries**.
Data is saved in the browser (localStorage). Only React + Vite are used.

## How to run
1. Install Node.js (v18 or newer)
2. Open a terminal in this folder and run:
   ```
   npm install
   npm run dev
   ```
3. Open the link shown (usually http://localhost:5173)

(The internet is needed for the external API.)

## The 5 role panels and their CRUD

| Panel | Create | Read | Update | Delete |
|---|---|---|---|---|
| **Admin** | add users | users table, stats | edit name / role | delete users, reset data |
| **Creator** | create quizzes, add/import questions | own quizzes & questions | edit quiz, publish, edit questions | delete quizzes & questions |
| **Player** | save scores, report quizzes | quizzes, challenges, leaderboard, history | - | delete own history |
| **Moderator** | - | reports, all quizzes | resolve/reopen reports, hide/publish quizzes | delete reports & quizzes |
| **Teacher** | assign challenges | challenges + student results | edit challenge | delete challenge |

## External API
**Open Trivia DB** (https://opentdb.com) - free, no API key.
- Creator panel: import real questions into a quiz (choose category, difficulty, amount)
- Player panel: "Quick Play" fetches 10 live random questions
- Code: `src/api.js`

## Demo login
There is no password. The login screen lists demo users, one or more per role. Click one to open that panel.
Suggested demo flow: Creator imports questions and publishes -> Player plays and reports -> Moderator resolves -> Teacher assigns a challenge -> Player plays it -> Teacher sees results -> Admin manages users.

## Project structure
```
src/
  main.jsx            entry point
  App.jsx             login + chooses the panel by role, holds shared state
  api.js              external API (Open Trivia DB)
  storage.js          localStorage hook
  seed.js             demo users and quiz
  styles.css          all styling
  components/         Login, Tabs, QuizRunner
  panels/             AdminPanel, CreatorPanel, PlayerPanel, ModeratorPanel, TeacherPanel
```

## Concepts used (good for viva)
useState, useEffect, props, conditional rendering, lists with keys, controlled forms, fetch + async/await, localStorage, component composition.
