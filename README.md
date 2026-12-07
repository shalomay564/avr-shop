# АВР-щиты: фронтенд
1. `cp .env.example .env` и укажите URL и anon-ключ Supabase (service_role сюда не вносить).
2. Примените миграции из `../supabase/migrations`, задеплойте функции, добавьте `http://localhost:5173` в `ALLOWED_ORIGINS`.
3. `npm install && npm run dev`
