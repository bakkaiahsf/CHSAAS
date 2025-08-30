Task 6: Relationship Graph

Navigation Order:

User clicks “Graph” tab.

System loads nodes + edges (company, directors, PSCs).

Integration Endpoints:

GET /api/graph?company_number={id}&depth=2 → returns graph JSON.

AI Capabilities:

“I see this director is connected to 6 other companies. Would you like me to cluster them?”

Guardrails:

AI suggestions must match nodes in DB, no imaginary connections.