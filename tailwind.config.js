// Названия цветов сохранены, значения теперь для тёмной темы:
// milk = фон, beige = панели, stone = плашки, sage = янтарный акцент, graphite = основной текст
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: { extend: {
    colors: { milk: "#101316", beige: "#1A1F24", stone: "#252B32", sage: "#F5A524", graphite: "#E9ECEF" },
    fontFamily: { sans: ["Inter", "system-ui", "Segoe UI", "Roboto", "sans-serif"] },
  } },
};
