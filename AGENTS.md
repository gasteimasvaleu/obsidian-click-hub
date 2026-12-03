# Project Architecture Rules

- Keep primary and secondary navigation definitions in `App.tsx` and `tubelight-navbar.tsx`, while home feature cards remain page-level content, so each navigation surface has a single source of truth.
- The light violet theme lives in global `:root` tokens in `src/index.css`; admin routes use the same light tokens (no `.dark` wrapper), so one token set drives every screen.
- Profile appearance updates shared user accent and glow variables; light page/navigation scopes reference those variables, while feature category, status, artwork, and admin colors stay independent, so personalization reaches all accent-driven UI without erasing meaningful colors.
- User-facing pages share the Bíblia page width: outer `container px-4 max-w-[58rem]` (or `px-4` wrapper + inner `max-w-4xl`); `PlataformaLayout` caps children at `max-w-[58rem]`, so every screen has identical side margins on desktop/tablet.
- The Bible study chat (`/estudo`) persists threads in `bible_studies`/`bible_study_messages` and the `bible-study-chat` Edge Function loads history and saves both turns server-side, so the client never sends history it could forge.
- The Rosary page (`/terco`) keeps prayer order and mysteries in plain TS (`src/lib/terco/`, vitest-tested) and narration as pre-generated MP3s in `public/terco/`, so the 3D scene only draws state and audio works offline in the native app.
- The Liturgy page (`/liturgia`) reads `daily_liturgy` first and calls the `daily-liturgy` Edge Function on a miss, which fetches the public liturgy API, adds an AI family reflection and caches the day server-side, so each day is fetched once.
- Every user's WhatsApp lives in `subscribers.phone` (non-subscribers get a `pending` row via `update_my_whatsapp`), and `WhatsAppGate` inside `ProtectedRoute` blocks the app until it is set, so the landing lookup (`verificar-usuarios-app`, secret header) can match all accounts.
- The secret-protected landing lookup matches names server-side from Auth metadata and linked profiles using function-local, tested normalization; responses contain only matching input values, so app identities never leave the function.
