export const SPEAKING_LEVELS = ["beginner", "intermediate", "advanced"];
export const DIFFICULTY_LEVELS = ["easy", "medium", "hard", "roleplay"];

export const getUnlockedLevels = (user) => {
  const level = user?.speakingLevel || "beginner";
  const completed = Number(user?.totalCompletedSessions) || 0;

  if (level === "advanced") {
    return ["easy", "medium", "hard", "roleplay"];
  }

  if (level === "intermediate") {
    return completed >= 4
      ? ["easy", "medium", "hard", "roleplay"]
      : ["easy", "medium"];
  }

  if (completed >= 7) {
    return ["easy", "medium", "hard", "roleplay"];
  }
  if (completed >= 3) {
    return ["easy", "medium"];
  }
  return ["easy"];
};

export const getNextUnlockInfo = (user) => {
  const level = user?.speakingLevel || "beginner";
  const completed = Number(user?.totalCompletedSessions) || 0;

  if (level === "advanced") return null;

  if (level === "intermediate") {
    if (completed >= 4) return null;
    return {
      nextLabel: "Hard & Roleplay",
      sessionsRemaining: 4 - completed,
    };
  }

  if (completed < 3) {
    return {
      nextLabel: "Medium",
      sessionsRemaining: 3 - completed,
    };
  }
  if (completed < 7) {
    return {
      nextLabel: "Hard & Roleplay",
      sessionsRemaining: 7 - completed,
    };
  }
  return null;
};
