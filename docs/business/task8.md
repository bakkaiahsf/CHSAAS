Task 8: Watchlist + Alerts

Navigation Order:

User clicks “Watch this Company”.

DB saves watchlist entry.

Cron job checks for updates daily.

Integration Endpoints:

POST /api/watchlist/add

GET /api/watchlist

Background worker calls CH API daily.

AI Capabilities:

Summarize updates: “3 directors resigned across your watchlist last week.”

Guardrails:

AI can only summarise verified updates from DB.