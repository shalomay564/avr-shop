import { useEffect, useRef, useState } from "react";

type S = "main" | "switching" | "backup";
const ON = "#F5A524", OFF = "#3A424A", TXT = "#E9ECEF";

// Схематичная иллюстрация принципа АВР. Не электрическая схема и не проект.
export default function AvrScheme() {
  const [s, setS] = useState<S>("main"); const t = useRef<number>();
  useEffect(() => () => window.clearTimeout(t.current), []);
  const go = (to: "main" | "backup") => { setS("switching"); t.current = window.setTimeout(() => setS(to), 1100); };
  const mainLive = s === "main", backLive = s === "backup", powered = s !== "switching";
  const status = s === "main" ? "Нагрузка питается от основного ввода." : s === "switching" ? "Пропало напряжение. АВР переключает нагрузку…" : "Нагрузка питается от резервного ввода.";

  return (
    <div className="rounded-2xl border border-graphite/10 bg-beige p-4 shadow-[0_0_60px_-20px_rgba(245,165,36,.35)]">
      <svg viewBox="0 0 520 250" className="w-full" role="img" aria-label="Схематичная иллюстрация работы АВР">
        <path d="M150 60H185V112H215" fill="none" stroke={mainLive ? ON : OFF} strokeWidth="3" className={mainLive ? "flow" : ""} />
        <path d="M150 190H185V138H215" fill="none" stroke={backLive ? ON : OFF} strokeWidth="3" className={backLive ? "flow" : ""} />
        <path d="M315 125H385" fill="none" stroke={powered ? ON : OFF} strokeWidth="3" className={powered ? "flow" : ""} />
        <rect x="20" y="30" width="130" height="60" rx="8" fill="#1A1F24" stroke={s === "main" ? ON : "#E05A4F"} strokeWidth="2" strokeDasharray={s === "main" ? "" : "5 4"} />
        <text x="85" y="56" textAnchor="middle" fill={TXT} fontSize="13" fontWeight="600">Основной ввод</text>
        <text x="85" y="75" textAnchor="middle" fill={s === "main" ? ON : "#E05A4F"} fontSize="11">{s === "main" ? "напряжение есть" : "напряжения нет"}</text>
        <rect x="20" y="160" width="130" height="60" rx="8" fill="#1A1F24" stroke={backLive ? ON : "#3A424A"} strokeWidth="2" />
        <text x="85" y="186" textAnchor="middle" fill={TXT} fontSize="13" fontWeight="600">Резервный ввод</text>
        <text x="85" y="205" textAnchor="middle" fill={backLive ? ON : "#8B949C"} fontSize="11">{backLive ? "в работе" : "ожидание"}</text>
        <rect x="215" y="95" width="100" height="60" rx="8" fill="#252B32" stroke={ON} strokeWidth="2" />
        <text x="265" y="130" textAnchor="middle" fill={ON} fontSize="18" fontWeight="700">АВР</text>
        <rect x="385" y="95" width="115" height="60" rx="8" fill={powered ? "rgba(245,165,36,.15)" : "#1A1F24"} stroke={powered ? ON : OFF} strokeWidth="2" />
        <text x="442" y="130" textAnchor="middle" fill={powered ? TXT : "#8B949C"} fontSize="13" fontWeight="600">Нагрузка</text>
      </svg>
      <p aria-live="polite" className="mt-2 min-h-[2.5rem] text-sm">{status}</p>
      <button className="btn btn-line mt-2 w-full !py-2" disabled={s === "switching"} onClick={() => go(s === "main" ? "backup" : "main")}>
        {s === "main" ? "Отключить основной ввод" : s === "backup" ? "Вернуть основной ввод" : "Переключение…"}
      </button>
      <p className="mt-3 text-xs text-graphite/50">Схематично, для пояснения принципа. Не является электрической схемой или проектом.</p>
    </div>
  );
}
