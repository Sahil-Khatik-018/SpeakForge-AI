const format = (options) => {
  const formatter = new Intl.DateTimeFormat("en-IN", { timeZone: "Asia/Kolkata", ...options });
  return (value) => (value ? formatter.format(new Date(value)) : "Never");
};

export const formatDate = format({ day: "numeric", month: "short", year: "numeric" });
export const formatDay = format({ day: "numeric", month: "short" });
export const formatDateTime = format({ day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });
