import { FormEvent, useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import { useAuth } from "../lib/auth";

export default function Profile() {
  const { session } = useAuth();
  const [name, setName] = useState(""); const [phone, setPhone] = useState(""); const [msg, setMsg] = useState("");
  useEffect(() => {
    if (!session) return;
    supabase.from("profiles").select("full_name,phone").eq("id", session.user.id).maybeSingle()
      .then(({ data }) => { setName(data?.full_name ?? ""); setPhone(data?.phone ?? ""); });
  }, [session]);

  async function save(e: FormEvent) {
    e.preventDefault(); setMsg("");
    if (phone.trim() && !/^\+?[0-9\s()\-]{7,20}$/.test(phone.trim())) return setMsg("Проверьте телефон.");
    // Роль менять нельзя: это блокирует триггер и политики на сервере
    const { error } = await supabase.from("profiles").update({ full_name: name.trim() || null, phone: phone.trim() || null }).eq("id", session!.user.id);
    setMsg(error ? "Не удалось сохранить." : "Сохранено.");
  }
  return (
    <form onSubmit={save} className="max-w-sm space-y-4 text-sm">
      <p className="text-graphite/70">Email: {session?.user.email}</p>
      <input className="field" placeholder="Имя" maxLength={100} value={name} onChange={(e) => setName(e.target.value)} />
      <input className="field" placeholder="Телефон" value={phone} onChange={(e) => setPhone(e.target.value)} />
      {msg && <p role="status">{msg}</p>}
      <button className="btn btn-dark">Сохранить</button>
    </form>
  );
}
