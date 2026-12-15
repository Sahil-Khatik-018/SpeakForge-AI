// V1 keeps practice prompts as a static, backend-allowlisted catalog so
// client prompt injection is impossible and difficulty unlocking is enforced
// server-side.

const PROMPT_CATALOG = [
  // --- EASY (Foundational clarity & confidence) ---
  {
    prompt: "Tell me about yourself.",
    difficulty: "easy",
    category: "Introduction",
    roleplayContext: null,
  },
  {
    prompt: "What are your career goals for the next few years?",
    difficulty: "easy",
    category: "Career",
    roleplayContext: null,
  },
  {
    prompt: "Describe your greatest strength and how it has helped you.",
    difficulty: "easy",
    category: "Strengths",
    roleplayContext: null,
  },
  {
    prompt: "Why do you want to work in this field?",
    difficulty: "easy",
    category: "Motivation",
    roleplayContext: null,
  },
  {
    prompt: "Talk about a hobby or skill you learned recently and why you enjoy it.",
    difficulty: "easy",
    category: "Everyday Speaking",
    roleplayContext: null,
  },

  // --- MEDIUM (Structured stories & clear technical explanation) ---
  {
    prompt: "Describe a challenge you faced and how you overcame it.",
    difficulty: "medium",
    category: "Behavioral",
    roleplayContext: null,
  },
  {
    prompt: "Tell me about a time you worked in a team to achieve a goal.",
    difficulty: "medium",
    category: "Teamwork",
    roleplayContext: null,
  },
  {
    prompt: "Describe a project you are proud of and why.",
    difficulty: "medium",
    category: "Projects",
    roleplayContext: null,
  },
  {
    prompt: "Explain a topic you know well to someone unfamiliar with it.",
    difficulty: "medium",
    category: "Clarity",
    roleplayContext: null,
  },
  {
    prompt: "Tell me about a time you made a mistake and what you learned.",
    difficulty: "medium",
    category: "Self-Reflection",
    roleplayContext: null,
  },

  // --- HARD (High-pressure & stress-scenario interview questions) ---
  {
    prompt: "How do you handle stress or pressure at work or school?",
    difficulty: "hard",
    category: "Pressure Handling",
    roleplayContext:
      "Evaluate calmness, structured thinking, and concrete coping steps under pressure.",
  },
  {
    prompt:
      "A project deadline moved up by two weeks and a key teammate just fell sick. Walk me through your exact plan.",
    difficulty: "hard",
    category: "Crisis Planning",
    roleplayContext:
      "Stress scenario: evaluate prioritization, communication with stakeholders, and composure.",
  },
  {
    prompt:
      "Why should we hire you over candidates who already have 2 years of experience?",
    difficulty: "hard",
    category: "High-Stakes Pitch",
    roleplayContext:
      "High-pressure pushback: evaluate persuasiveness, specific proof, and lack of defensiveness.",
  },
  {
    prompt:
      "You deployed an update that broke production for 500 users. Explain what you say to your manager in the first 60 seconds.",
    difficulty: "hard",
    category: "Ownership",
    roleplayContext:
      "Evaluate accountability, immediate action plan, and calm executive communication.",
  },

  // --- ROLEPLAY (Interactive real-world personas) ---
  {
    prompt:
      "Roleplay: Explain your main project to a strict technical interviewer who doubts your individual contribution.",
    difficulty: "roleplay",
    category: "Strict Interviewer",
    roleplayContext:
      "The speaker is roleplaying with a strict, skeptical interviewer. Evaluate whether they defend their own engineering decisions clearly and assertively without rambling.",
  },
  {
    prompt:
      "Roleplay: Handle an angry client whose feature stopped working 30 minutes before an important client demo.",
    difficulty: "roleplay",
    category: "Angry Client",
    roleplayContext:
      "The speaker is calming down an upset client. Evaluate empathy, de-escalation tone, clear next steps, and professional confidence.",
  },
  {
    prompt:
      "Roleplay: Convince a busy manager to give you 3 days to fix security bugs instead of rushing a risky launch tonight.",
    difficulty: "roleplay",
    category: "Stakeholder Persuasion",
    roleplayContext:
      "The speaker is negotiating with a rushed manager. Evaluate business framing, risk clarity, and persuasive structure.",
  },
];

export const getRandomPromptByDifficulty = (difficulty = "easy") => {
  const matches = PROMPT_CATALOG.filter((item) => item.difficulty === difficulty);
  const pool = matches.length > 0 ? matches : PROMPT_CATALOG;
  const index = Math.floor(Math.random() * pool.length);
  return pool[index];
};

export const findAllowedPrompt = (promptText) => {
  if (typeof promptText !== "string") return null;
  const trimmed = promptText.trim();
  return PROMPT_CATALOG.find((item) => item.prompt === trimmed) || null;
};

export const isValidPracticePrompt = (promptText) => {
  return Boolean(findAllowedPrompt(promptText));
};

export default PROMPT_CATALOG;
