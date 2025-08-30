Task 1: User Login → Dashboard

Navigation Order:

User goes to /login → enters email + password.

Redirect to /dashboard.

Integration Endpoints:

POST /api/auth/login → validate user

GET /api/dashboard → fetch user data (recent searches, watchlist). ## Authuntication and marketing page implmented ### 

AI Capabilities:

AI checks last searches and alerts user: “Since your last login, 2 directors you were tracking have resigned.”

Guardrails:

AI must only comment on companies in user’s history/watchlist, not random external companies.

Task 2: Company Search

Navigation Order:

User types in search bar → “Tesco”.

System calls Company House API.

Results dropdown appears → user clicks a company.

Integration Endpoints:

GET /api/search?q=Tesco → calls Companies House Search API.

External API: https://api.company-information.service.gov.uk/search/companies?q=Tesco

AI Capabilities:

Suggests: “Tesco PLC has 27 active officers, 15 subsidiaries. Do you want full group view or just company?”

Guardrails:

AI suggestions must only be based on retrieved CH data, not hallucinations.