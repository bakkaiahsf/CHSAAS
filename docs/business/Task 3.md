Task 3: Company Profile Page

Navigation Order:

User lands on /company/{company_number}.

Show overview (status, incorporation date, SIC codes).

Side panel: risk score + AI summary.

Integration Endpoints:

GET /api/company/{company_number}

Calls CH Company Profile API: https://api.company-information.service.gov.uk/company/{company_number}

GET /api/company/{company_number}/risk → internal endpoint (combines data + AI risk score).

AI Capabilities:

Explain risk score breakdown in plain English.

Compare with industry peers.

Guardrails:

AI must include data source links (e.g., CH filing link)