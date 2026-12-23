// Demo data loaded the first time the app opens.
export const ROLES = ["Admin", "Creator", "Player", "Moderator", "Teacher"];

export const seedUsers = [
  { id: "u1", name: "Ayesha (Admin)", role: "Admin" },
  { id: "u2", name: "Bilal (Creator)", role: "Creator" },
  { id: "u3", name: "Sara (Player)", role: "Player" },
  { id: "u4", name: "Hamza (Player)", role: "Player" },
  { id: "u5", name: "Zainab (Moderator)", role: "Moderator" },
  { id: "u6", name: "Mr. Khan (Teacher)", role: "Teacher" },
];

export const seedQuizzes = [
  {
    id: "q1",
    title: "JavaScript Basics",
    category: "Programming",
    difficulty: "easy",
    ownerId: "u2",
    published: true,
    questions: [
      { id: "a1", text: "Which keyword declares a block-scoped variable?", options: ["var", "let", "function", "define"], answer: 1 },
      { id: "a2", text: "What does JSON stand for?", options: ["JavaScript Object Notation", "Java Source Output Name", "Joined Script Object Network", "None of these"], answer: 0 },
      { id: "a3", text: "Which method adds an item to the end of an array?", options: ["shift()", "pop()", "push()", "slice()"], answer: 2 },
    ],
  },
];

export const seedChallenges = [];
export const seedScores = [];
export const seedReports = [];
