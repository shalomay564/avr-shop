import { FormEvent, useState } from "react";
import { Navigate } from "react-router-dom";
import { supabase } from "../lib/supabase";
import { isStaff, useAuth } from "../lib/auth";

export default function Login() {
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
    if (res.error) setMsg(res.error.message);
    else if (mode === "up" && !res.data.session) setMsg("Проверьте почту: нужно подтвердить email, затем войдите.");
    setBusy(false);
  }

  return (
    <form onSubmit={submit} className="mx-auto max-w-sm space-y-4 px-5 py-16">
      <h1 className="text-3xl font-semibold">{mode === "in" ? "Вход" : "Регистрация"}</h1>
      {mode === "up" && <input className="field" name="name" placeholder="Имя" required />}
      <input className="field" name="email" type="email" placeholder="Email" required autoComplete="email" />
      <input className="field" name="password" type="password" placeholder="Пароль (от 8 символов)" required minLength={8}
        autoComplete={mode === "in" ? "current-password" : "new-password"} />
      {msg && <p role="alert" className="text-sm text-red-400">{msg}</p>}
      <button className="btn btn-dark w-full" disabled={busy}>{mode === "in" ? "Войти" : "Зарегистрироваться"}</button>
      <button type="button" className="text-sm underline" onClick={() => { setMode(mode === "in" ? "up" : "in"); setMsg(""); }}>
        {mode === "in" ? "Создать аккаунт" : "У меня уже есть аккаунт"}
      </button>
    </form>
  );
}
