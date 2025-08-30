 [Frontend: Next.js]
        |
        v
 [Backend: Node.js API Layer]
        |
   ------------------------------
   | Companies House API        |
   |  - Company Profile         |
   |  - Officers / Appointments |
   |  - PSCs                    |
   |  - Disqualified Directors  |
   ------------------------------
        |
   ------------------------------
   | Sanctions API (OFSI/FCDO)  |
   ------------------------------
        |
   ------------------------------
   | DB (Postgres / Supabase)   |
   |  - companies               |
   |  - officers                |
   |  - pscs                    |
   |  - disqualifications       |
   |  - sanctions_entities      |
   |  - edges (graph links)     |
   ------------------------------
        |
        v
 [Risk Engine + Graph Builder]
        |
        v
 [Next.js UI Components]
   - Search
   - Company Profile
   - Director Profile
   - Risk Score Panel
   - Graph Visualisation
