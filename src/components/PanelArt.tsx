// Нейтральная техническая заглушка вместо фото (заменяется загрузкой в админке)
export default function PanelArt({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 200 150" className={className} fill="none" stroke="#E9ECEF" strokeOpacity=".7" strokeWidth="1.2" aria-hidden>
      <rect x="55" y="12" width="90" height="126" rx="4" fill="#1A1F24" />
      <rect x="63" y="22" width="74" height="26" rx="2" stroke="#F5A524" />
      {[0, 1, 2, 3].map((i) => <rect key={i} x={68 + i * 17} y="60" width="12" height="34" rx="1.5" />)}
      <path d="M68 108h64M68 118h64" stroke="#F5A524" strokeOpacity=".7" /><circle cx="100" cy="35" r="6" stroke="#F5A524" />
    </svg>
  );
}
