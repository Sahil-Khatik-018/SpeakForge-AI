// V1 keeps practice prompts as a static, backend-allowlisted catalog so
// client prompt injection is impossible and difficulty unlocking is enforced
// server-side.

const GENERAL_PROMPTS = [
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

// Role packs: interview questions for a kind of job. A level a pack has no question for falls back to general.
export const TRACKS = ["general", "it", "sales", "support"];

const ROLE_PROMPTS = [
  {
    prompt: "Tell me about yourself and the technologies you enjoy working with.",
    difficulty: "easy",
    category: "IT · Introduction",
    roleplayContext: null,
    track: "it",
  },
  {
    prompt: "Explain what an API is, as if to a friend who doesn't code.",
    difficulty: "easy",
    category: "IT · Basics",
    roleplayContext: null,
    track: "it",
  },
  {
    prompt: "How do you learn a new programming language or tool?",
    difficulty: "easy",
    category: "IT · Learning",
    roleplayContext: null,
    track: "it",
  },
  {
    prompt: "Walk me through a project you built: what it does, your part in it, and one problem you solved.",
    difficulty: "medium",
    category: "IT · Projects",
    roleplayContext: null,
    track: "it",
  },
  {
    prompt: "Tell me about a bug that took you a long time to find. How did you finally fix it?",
    difficulty: "medium",
    category: "IT · Debugging",
    roleplayContext: null,
    track: "it",
  },
  {
    prompt: "How do you handle it when a teammate reviews your code and disagrees with your approach?",
    difficulty: "medium",
    category: "IT · Teamwork",
    roleplayContext: null,
    track: "it",
  },
  {
    prompt: "Your app is slow on cheap phones. How would you find the cause and decide what to fix first?",
    difficulty: "hard",
    category: "IT · Trade-offs",
    roleplayContext: "Evaluate structured problem solving, clear technical explanation for a non-expert panel, and prioritisation.",
    track: "it",
  },
  {
    prompt: "You have one day to learn a framework you've never used before a client call. What exactly do you do?",
    difficulty: "hard",
    category: "IT · Pressure",
    roleplayContext: "Evaluate a concrete plan, honesty about limits, and calm, confident delivery.",
    track: "it",
  },
  {
    prompt: "Roleplay: A shop owner asks why their new website needs another two weeks. Explain the delay without technical jargon.",
    difficulty: "roleplay",
    category: "IT · Explaining to a client",
    roleplayContext: "The speaker talks to a non-technical client. Evaluate plain language, honesty, reassurance, and a clear new timeline.",
    track: "it",
  },
  {
    prompt: "Tell me about yourself and why you want a career in sales.",
    difficulty: "easy",
    category: "Sales · Introduction",
    roleplayContext: null,
    track: "sales",
  },
  {
    prompt: "Pick something you use every day and sell it to me in one minute.",
    difficulty: "easy",
    category: "Sales · Product",
    roleplayContext: null,
    track: "sales",
  },
  {
    prompt: "What does a good day at work look like for you in a sales job?",
    difficulty: "easy",
    category: "Sales · Motivation",
    roleplayContext: null,
    track: "sales",
  },
  {
    prompt: "A customer says your product is too expensive. How do you answer?",
    difficulty: "medium",
    category: "Sales · Objections",
    roleplayContext: null,
    track: "sales",
  },
  {
    prompt: "Tell me about a time you worked toward a target or a number. What did you do when you fell behind?",
    difficulty: "medium",
    category: "Sales · Targets",
    roleplayContext: null,
    track: "sales",
  },
  {
    prompt: "How do you stay positive after many customers say no in a single day?",
    difficulty: "medium",
    category: "Sales · Rejection",
    roleplayContext: null,
    track: "sales",
  },
  {
    prompt: "A customer has liked your demo twice but still won't decide. What do you say on the third call?",
    difficulty: "hard",
    category: "Sales · Closing",
    roleplayContext: "Evaluate confident, non-pushy persuasion, asking good questions, and a clear call to action.",
    track: "sales",
  },
  {
    prompt: "Your manager asks you to promise a delivery date you know is impossible. What do you tell the customer?",
    difficulty: "hard",
    category: "Sales · Honesty",
    roleplayContext: "Evaluate integrity, tactful wording, and protecting the customer relationship.",
    track: "sales",
  },
  {
    prompt: "Roleplay: You cold-call a busy restaurant owner about software that takes table bookings. You have 45 seconds.",
    difficulty: "roleplay",
    category: "Sales · Cold call",
    roleplayContext: "The speaker is on a short cold call. Evaluate a strong opening line, relevance to the owner, brevity, and a clear next step.",
    track: "sales",
  },
  {
    prompt: "Tell me about yourself and why customer support interests you.",
    difficulty: "easy",
    category: "Support · Introduction",
    roleplayContext: null,
    track: "support",
  },
  {
    prompt: "What does good customer service mean to you? Give an example you experienced.",
    difficulty: "easy",
    category: "Support · Service",
    roleplayContext: null,
    track: "support",
  },
  {
    prompt: "How do you stay patient when you have to explain the same thing many times?",
    difficulty: "easy",
    category: "Support · Patience",
    roleplayContext: null,
    track: "support",
  },
  {
    prompt: "Tell me about a time you calmed down someone who was upset. What did you say?",
    difficulty: "medium",
    category: "Support · Angry customer",
    roleplayContext: null,
    track: "support",
  },
  {
    prompt: "A customer asks something you don't know the answer to. What do you say to them?",
    difficulty: "medium",
    category: "Support · Not knowing",
    roleplayContext: null,
    track: "support",
  },
  {
    prompt: "Our team works rotating and night shifts. How will you manage your routine and energy?",
    difficulty: "medium",
    category: "Support · Night shift",
    roleplayContext: null,
    track: "support",
  },
  {
    prompt: "A customer demands a refund that our policy doesn't allow. How do you say no and still keep them happy?",
    difficulty: "hard",
    category: "Support · Refund",
    roleplayContext: "Evaluate empathy, firm but polite boundaries, and offering a useful alternative.",
    track: "support",
  },
  {
    prompt: "You gave a customer wrong information yesterday and it cost them money. Explain what you say when you call them back.",
    difficulty: "hard",
    category: "Support · Mistake",
    roleplayContext: "Evaluate ownership, a sincere apology without excuses, and a clear fix.",
    track: "support",
  },
  {
    prompt: "Roleplay: A customer calls very angry because their order is five days late for the second time.",
    difficulty: "roleplay",
    category: "Support · Late delivery",
    roleplayContext: "The speaker handles an angry repeat complaint. Evaluate empathy, de-escalation, clear next steps, and staying calm.",
    track: "support",
  },
];

const PROMPT_CATALOG = [...GENERAL_PROMPTS.map((item) => ({ ...item, track: "general" })), ...ROLE_PROMPTS];

export const getRandomPromptByDifficulty = (difficulty = "easy", track = "general") => {
  const atLevel = PROMPT_CATALOG.filter((item) => item.difficulty === difficulty);
  const inTrack = atLevel.filter((item) => item.track === track);
  const general = atLevel.filter((item) => item.track === "general");
  const pool = inTrack.length > 0 ? inTrack : general.length > 0 ? general : PROMPT_CATALOG;
  const index = Math.floor(Math.random() * pool.length);
  return pool[index];
};

export const findAllowedPrompt = (promptText) => {
  if (typeof promptText !== "string") return null;
  const trimmed = promptText.trim();
  return PROMPT_CATALOG.find((item) => item.prompt === trimmed) || null;
};

export default PROMPT_CATALOG;
