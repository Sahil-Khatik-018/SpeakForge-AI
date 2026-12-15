export const getDailyPracticeLimit = () => {
  const parsed = Number(process.env.DAILY_PRACTICE_LIMIT);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 10;
};

export const getStartOfUtcDay = () => {
  const now = new Date();
  return new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate())
  );
};
