Task 4: View More Detail

Navigation Order:

User clicks “Search' on the company house retrives company inofmration 
there button called View full Details button when user click on it should load 

List of directors loads with flags.

User clicks “view Full Details”.

Integration Endpoints:

GET /api/company/{company_number}/officers

Calls CH Officers API: https://api.company-information.service.gov.uk/company/{company_number}/officers

GET /api/officer/{officer_id}/risk → internal scoring API.  shuld list directors and theri reltionships assessmens 

AI Capabilities:

Highlights anomalies: “This director has 15 active appointments vs UK average of 3.”

Guardrails:

AI cannot make personal judgments (“corrupt”, “fraudulent”), only risk-related insights.