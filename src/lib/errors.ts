// Зрозумілі українські повідомлення замість технічних англійських помилок Supabase
type E = { message?: string; code?: string; status?: number; statusCode?: string } | null | undefined;

export function errText(e: E): string {
  const m = (e?.message ?? "").toLowerCase();
  if (e?.code === "42501" || m.includes("row-level security") || m.includes("permission denied") || m.includes("not authorized")) return "недостатньо прав";
  if (e?.code === "23505" || m.includes("duplicate")) return "такий запис уже існує (наприклад, така адреса вже зайнята)";
  if (e?.code === "23503") return "запис пов’язаний з іншими даними";
  if (e?.code === "23514" || e?.code === "22P02" || m.includes("invalid input")) return "некоректні дані";
  if (m.includes("mime") || m.includes("not supported")) return "цей тип файлу не підтримується";
  if (m.includes("exceeded") || m.includes("too large") || m.includes("size")) return "файл завеликий";
  if (m.includes("bucket not found") || m.includes("not found")) return "не знайдено";
  if (m.includes("failed to fetch") || m.includes("network")) return "немає зв’язку із сервером";
  if (m.includes("jwt") || m.includes("expired")) return "сеанс завершено, увійдіть знову";
  return "технічна помилка, спробуйте ще раз";
}

export function authText(message?: string): string {
  const m = (message ?? "").toLowerCase();
  if (m.includes("invalid login")) return "Неправильна пошта або пароль.";
  if (m.includes("not confirmed")) return "Пошту не підтверджено. Перевірте лист і перейдіть за посиланням.";
  if (m.includes("already registered")) return "Користувач із такою поштою вже зареєстрований.";
  if (m.includes("password should be") || m.includes("weak")) return "Пароль має містити щонайменше 8 символів.";
  if (m.includes("rate limit") || m.includes("too many") || m.includes("security purposes")) return "Забагато спроб. Зачекайте хвилину й повторіть.";
  if (m.includes("valid email") || m.includes("invalid email")) return "Перевірте адресу пошти.";
  if (m.includes("failed to fetch") || m.includes("network")) return "Немає зв’язку із сервером. Спробуйте ще раз.";
  return "Не вдалося виконати дію. Спробуйте ще раз.";
}
