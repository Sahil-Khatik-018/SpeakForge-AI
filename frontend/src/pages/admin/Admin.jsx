import { useEffect, useState } from "react";
import { useAuth } from "../../context/useAuth";
import { endAdminSession, hasAdminSession } from "../../services/admin.service";
import NotFound from "../NotFound";
import AdminCode from "./AdminCode";
import AdminPanel from "./AdminPanel";

/** Not an admin: "not found". Admin without a fresh code: code screen. The server checks both again. */
export default function Admin() {
  const { user } = useAuth();
  const [unlocked, setUnlocked] = useState(hasAdminSession);

  useEffect(() => {
    const lock = () => {
      endAdminSession();
      setUnlocked(false);
    };
    window.addEventListener("speakforge:admin-code-required", lock);
    return () => window.removeEventListener("speakforge:admin-code-required", lock);
  }, []);

  if (!user.isAdmin) return <NotFound />;
  return unlocked ? <AdminPanel /> : <AdminCode onUnlock={() => setUnlocked(true)} />;
}
