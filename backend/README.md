# LifeLedger API

NestJS microservices: one HTTP gateway and 15 services over TCP.

| Process | Code | Port | Owns | Calls |
| --- | --- | --- | --- | --- |
| Gateway (REST, JWT, validation) | `src/main.ts`, `src/gateway` | 3000 | nothing | all |
| Identity | `src/auth`, `src/users` | 4001 | `users` | none |
| Sessions | `src/sessions` | 4002 | `poker_sessions` | none |
| Bankroll | `src/bankroll` | 4003 | `bankroll_transactions` | sessions |
| Journal | `src/daybook` | 4004 | `daybook_entries` | sessions |
| Stats | `src/stats` | 4005 | nothing | all domain services |
| Finance | `src/finance` | 4006 | `finance_records` | bankroll |
| Household | `src/household` | 4007 | `household_items`, `household_logs` | finance |
| Health | `src/health` | 4008 | `health_logs` | finance |
| Transport | `src/transport` | 4009 | `transport_logs` | finance |
| Business | `src/business` | 4010 | `business_clients`, `business_projects`, `business_activities` | finance, time |
| Learning | `src/learning` | 4011 | `learning_logs` | time |
| Social | `src/social` | 4012 | `social_contacts`, `social_activities` | finance |
| Assets | `src/assets` | 4013 | `assets`, `asset_maintenance` | finance |
| Time | `src/time` | 4014 | `time_entries` | none |
| Goals | `src/goals` | 4015 | `goals`, `development_reflections` | none |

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
