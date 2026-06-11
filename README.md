# nyarch

> Терминальный / cyberpunk IT-форум. Программирование, Linux, электроника, DevOps, security и всё об IT.
> Reddit-подобная система постов и голосований, профили, друзья, личные сообщения в реальном времени с фото и GIF (Giphy).

Стек: **React + Vite + TypeScript + Tailwind CSS** на фронте, **Supabase** (PostgreSQL + Auth + Storage + Realtime) как бесплатный бэкенд. Деплой — **Netlify**.

```
 >_  ny[arch]   терминальный форум об IT
```

---

## ✨ Возможности

- 🗂 **Категории**: Programming, Linux, Electronics, DevOps, Security, Hardware, Web, AI/ML
- ⬆️⬇️ **Голосование** за посты и комментарии (hot / new / top сортировки)
- 💬 **Вложенные комментарии** (threaded, как на Reddit)
- 🖼 **Изображения** в постах и сообщениях
- 👤 **Профили**: ник (display name), `@username`, аватар, баннер, описание, лента постов, счётчик друзей
- 👥 **Друзья**: заявки, входящие/исходящие, поиск пользователей
- ✉️ **Личные сообщения** в реальном времени (Supabase Realtime) с поддержкой **фото** и **GIF через Giphy** (как в Discord)
- 🎨 **Терминальный/cyberpunk дизайн** в палитре `#0b0b0d → #2b2b2e` с неоновыми акцентами, scanlines и TUI-панелями

---

## 🚀 Быстрый старт (локально)

```bash
npm install
cp .env.example .env.local   # впишите ключи Supabase
npm run dev                  # http://localhost:5173
```

---

## 🗄 Настройка Supabase (бесплатно)

1. Зарегистрируйтесь на <https://supabase.com> и создайте **New Project** (free tier).
2. Откройте **SQL Editor** и выполните по очереди:
   - `supabase/schema.sql` — таблицы, RLS-политики, триггеры, сид-категории
   - `supabase/functions.sql` — RPC-функции для ленты и голосований
   - `supabase/storage.sql` — бакеты для картинок и их политики
3. **Project Settings → API** — скопируйте:
   - `Project URL` → `VITE_SUPABASE_URL`
   - `anon public` ключ → `VITE_SUPABASE_ANON_KEY`
4. (Опционально) **Authentication → Providers → Email**: отключите *Confirm email*, чтобы входить сразу после регистрации без подтверждения почты.
5. Realtime для сообщений уже включается строкой в `schema.sql`
   (`alter publication supabase_realtime add table public.messages;`).

> ⚠️ На free tier проект **засыпает после недели простоя** — просто откройте дашборд, чтобы разбудить.

---

## 🎞 Giphy (опционально)

GIF-пикер работает «из коробки» на публичном демо-ключе. Для своего:
1. <https://developers.giphy.com/dashboard/> → Create App → **API (HTML5)**.
2. Скопируйте ключ в `VITE_GIPHY_API_KEY`.

---

## ☁️ Деплой на Netlify

### Вариант A — через Git (рекомендуется)
1. Запушьте репозиторий на GitHub/GitLab.
2. Netlify → **Add new site → Import an existing project** → выберите репо.
3. Build настройки подхватятся из `netlify.toml`:
   - Build command: `npm run build`
   - Publish directory: `dist`
4. **Site settings → Environment variables** — добавьте:

   | Key | Value |
   |-----|-------|
   | `VITE_SUPABASE_URL` | ваш Project URL |
   | `VITE_SUPABASE_ANON_KEY` | ваш anon ключ |
   | `VITE_GIPHY_API_KEY` | (опц.) ваш Giphy ключ |

5. **Deploy**. SPA-роутинг настроен через `netlify.toml` и `public/_redirects`.

### Вариант B — Netlify CLI
```bash
npm i -g netlify-cli
npm run build
netlify deploy --prod --dir=dist
```

---

## 🧩 Структура

```
src/
  components/
    forum/     PostCard, Comment
    layout/    Navbar, Sidebar, ConfigBanner
    messages/  ChatThread
    profile/
    ui/        Logo, Avatar, Modal, Spinner, VoteControl, GifPicker
  contexts/    AuthContext
  hooks/       usePosts, useMessages, useConversations
  lib/         supabase, api, giphy, utils
  pages/       Home, Login, Post, Submit, Profile, Settings, Friends, Messages
  types/
supabase/      schema.sql · functions.sql · storage.sql
netlify.toml   build + SPA redirects
```

---

## 🎨 Палитра

| Токен | Hex | Назначение |
|-------|-----|-----------|
| `term-950` | `#0b0b0d` | фон |
| `term-900` | `#151517` | панели |
| `term-850` | `#1b1b1d` | поля ввода |
| `term-800` | `#212124` | hover |
| `term-750` | `#262629` | бордеры/акценты |
| `term-700` | `#2b2b2e` | границы |
| neon green | `#00ff9c` | основной акцент |
| neon cyan | `#22d3ee` | ссылки |
| neon magenta | `#ff2fb9` | GIF/особое |

---

## 📜 Лицензия

MIT — делайте что хотите. Stay curious_
