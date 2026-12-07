# Развёртывание

Сайт = фронтенд (эта папка) + Supabase (база, вход, файлы, функции из `../supabase`).

## 1. Supabase
1. Создайте проект на supabase.com.
2. SQL Editor: выполните файлы `../supabase/migrations/*.sql` по порядку (1 → 5).
3. Установите Supabase CLI, затем:
   ```
   supabase login
   supabase link --project-ref <ref>
   supabase secrets set --env-file supabase/functions/.env
   supabase functions deploy create-order
   supabase functions deploy submit-request
   supabase functions deploy notify-telegram
   ```
   Файл `supabase/functions/.env` создайте из `.env.example` (в Git он не попадает).
   `ALLOWED_ORIGINS` — адреса сайта через запятую, `SITE_URL` — основной адрес.
4. Authentication → URL Configuration: укажите адрес сайта в Site URL и Redirect URLs.
5. Database → Backups: включите резервные копии.

## 2. Telegram
1. @BotFather → /newbot → токен в `TELEGRAM_BOT_TOKEN`.
2. Напишите боту любое сообщение, откройте `https://api.telegram.org/bot<TOKEN>/getUpdates`, возьмите `chat.id` в `TELEGRAM_CHAT_ID`.
3. Повторы: Supabase → Integrations → Cron: раз в минуту POST на `…/functions/v1/notify-telegram`
   с заголовком `x-internal-secret: <INTERNAL_SECRET>`.

## 3. Фронтенд (Vercel / Netlify / Cloudflare Pages)
1. Загрузите папку в GitHub (`.env` в репозиторий не попадает).
2. Import project → команда `npm run build`, папка `dist`.
3. Переменные окружения: `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`.
   Ключ `service_role` на хостинг фронтенда не вносить никогда.
4. Переходы по прямым ссылкам обеспечивают `vercel.json` (Vercel) и `public/_redirects` (Netlify, Cloudflare Pages).
5. Подключите домен и добавьте его в `ALLOWED_ORIGINS` и Redirect URLs Supabase.

## 4. Первый администратор
Зарегистрируйтесь на сайте, затем в SQL Editor:
```
update public.profiles set role = 'admin' where id = '<id из Authentication → Users>';
```

## 5. Проверка
- Открывается `/catalog`, видны демо-карточки.
- Форма `/custom-order` отправляется, запись появляется в `custom_requests`.
- Пришло сообщение в Telegram (если нет, заявка всё равно в базе, а в `notification_queue` виден статус).
- Прямой переход на `/catalog` после обновления страницы не даёт 404.
