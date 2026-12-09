import { FormEvent, useState } from "react";
import { Navigate } from "react-router-dom";
import { supabase } from "../lib/supabase";
import { isStaff, useAuth } from "../lib/auth";
import { useSeo } from "../lib/seo";
import { authText } from "../lib/errors";

export default function Login() {
  useSeo({ title: "Вхід", noindex: true });
  const { session, role } = useAuth();
  const [mode, setMode] = useState<"in" | "up">("in");
  const [msg, setMsg] = useState(""); const [busy, setBusy] = useState(false);
  if (session && role) return <Navigate to={isStaff(role) ? "/admin" : "/account"} replace />;

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault(); setBusy(true); setMsg("");
    const f = new FormData(e.currentTarget);
    const email = String(f.get("email")), password = String(f.get("password"));
    const res = mode === "in"
      ? await supabase.auth.signInWithPassword({ email, password })
      : await supabase.auth.signUp({ email, password, options: { data: { full_name: f.get("name") } } });
    if (res.error) setMsg(authText(res.error.message));
    else if (mode === "up" && !res.data.session) setMsg("Перевірте пошту: потрібно підтвердити email, потім увійдіть.");
    setBusy(false);
  }

  return (
    <form onSubmit={submit} className="mx-auto max-w-sm space-y-4 px-5 py-16">
      <h1 className="text-3xl font-semibold">{mode === "in" ? "Вхід" : "Реєстрація"}</h1>
      {mode === "up" && <input className="field" name="name" placeholder="Ім’я" required />}
      <input className="field" name="email" type="email" placeholder="Email" required autoComplete="email" />
      <input className="field" name="password" type="password" placeholder="Пароль (від 8 символів)" required minLength={8}
        autoComplete={mode === "in" ? "current-password" : "new-password"} />
      {msg && <p role="alert" className="text-sm text-red-400">{msg}</p>}
      <button className="btn btn-dark w-full" disabled={busy}>{mode === "in" ? "Увійти" : "Зареєструватися"}</button>
      <button type="button" className="text-sm underline" onClick={() => { setMode(mode === "in" ? "up" : "in"); setMsg(""); }}>
        {mode === "in" ? "Створити акаунт" : "У мене вже є акаунт"}
      </button>
    </form>
  );
}
