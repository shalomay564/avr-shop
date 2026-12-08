import { createContext, ReactNode, useContext, useEffect, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "./supabase";

type Ctx = { session: Session | null; role: string | null; loading: boolean; signOut: () => Promise<void> };
const A = createContext<Ctx>({ session: null, role: null, loading: true, signOut: async () => {} });
export const useAuth = () => useContext(A);
export const isStaff = (r: string | null) => r === "master" || r === "manager" || r === "admin";
export const isWorkshop = (r: string | null) => r === "master" || r === "admin";

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [role, setRole] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => { setSession(data.session); if (!data.session) setLoading(false); });
    const { data } = supabase.auth.onAuthStateChange((_e, s) => { setSession(s); if (!s) { setRole(null); setLoading(false); } });
    return () => data.subscription.unsubscribe();
  }, []);

  // Роль только для показа интерфейса. Реальную защиту обеспечивает RLS на сервере.
  useEffect(() => {
    if (!session) return;
    supabase.from("profiles").select("role").eq("id", session.user.id).maybeSingle()
      .then(({ data }) => { setRole(data?.role ?? "customer"); setLoading(false); });
  }, [session]);

  return <A.Provider value={{ session, role, loading, signOut: async () => { await supabase.auth.signOut(); } }}>{children}</A.Provider>;
}
