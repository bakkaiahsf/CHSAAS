Task 5: Director Risk Profile

Navigation Order:

User navigates /officer/{officer_id}.

Risk dial + history appears.

Integration Endpoints:

GET /api/officer/{officer_id}

GET /api/officer/{officer_id}/appointments

External:

Disqualified directors API (CH)

OpenSanctions API (for sanctions/PEP checks).

AI Capabilities:

AI explains risk: “+15 risk because of dissolved companies in last 2 years.”

Guardrails:

Risk must be scored formulaically (not AI guessing). AI only interprets the score.