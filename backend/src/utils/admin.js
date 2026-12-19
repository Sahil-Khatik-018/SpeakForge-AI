/**
 * Admins are the emails listed in ADMIN_EMAILS on the server. There is no role in the database
 * and no API that can grant one, so nobody can promote themselves.
 * Every account's email is proven at sign-up (by Google or by a code), which makes this safe.
 */
export const isAdminEmail = (email) =>
  (process.env.ADMIN_EMAILS || "")
    .toLowerCase()
    .split(",")
    .map((item) => item.trim())
    .includes(email);
