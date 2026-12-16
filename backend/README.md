# Pocket Poker Tracker API

NestJS microservices: one HTTP gateway and five services over TCP.

| Process | Code | Port | Owns | Calls |
| --- | --- | --- | --- | --- |
| Gateway (REST, JWT, validation) | `src/main.ts`, `src/gateway` | 3000 | nothing | all |
| Identity | `src/auth`, `src/users` | 4001 | `users` | none |
| Sessions | `src/sessions` | 4002 | `poker_sessions` | none |
| Bankroll | `src/bankroll` | 4003 | `bankroll_transactions` | sessions |
| Journal | `src/daybook` | 4004 | `daybook_entries` | sessions |
| Stats | `src/stats` | 4005 | nothing | sessions, bankroll, journal |

- Balance = deposits − withdrawals + results of finished sessions (computed on read, never copied).
- The weekly daybook shows what was played each day; stats compare mood with results.
- `GET /health` reports every service (503 if one is down).

All amounts are Tanzanian shillings (TSh); no currency conversion is applied.

## Run

```bash
npm install
npm run start:dev   # all six processes, rebuild on change
npm start           # build, then run all six
npm test && npm run test:e2e
```

## Configuration (`.env`)

| Variable | Default |
| --- | --- |
| `JWT_SECRET` | dev value; **required** when `NODE_ENV=production` |
| `DB_HOST` `DB_PORT` `DB_USERNAME` `DB_PASSWORD` `DB_DATABASE` | local Postgres, `pocket_tracker` |
| `DB_SYNC` | `true`; set `false` in production and manage the schema yourself |
| `PORT`, `CORS_ORIGIN` (comma separated) | `3000`, `*` |
| `<SERVICE>_HOST`, `<SERVICE>_PORT` | `127.0.0.1`, ports above |

Services trust the `userId` sent by the gateway and have no authentication of their own.
Keep ports 4001–4005 on a private network.
