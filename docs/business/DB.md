Stores cached company info from Companies House.

Users

Stores compliance officers (logins).

Users (
  id UUID PK,
  email VARCHAR UNIQUE,
  password_hash VARCHAR,
  role ENUM('admin','user'),
  created_at TIMESTAMP
)

Companies (
  company_number VARCHAR PK,
  name VARCHAR,
  status VARCHAR,
  incorporation_date DATE,
  sic_codes TEXT,
  last_synced TIMESTAMP
)

3. Officers

Stores directors/PSCs linked to companies.

Officers (
  officer_id VARCHAR PK,
  name VARCHAR,
  date_of_birth DATE NULL,
  nationality VARCHAR,
  risk_score INT,
  last_checked TIMESTAMP
)

4. Appointments

Links officers to companies.

Appointments (
  id UUID PK,
  officer_id VARCHAR FK -> Officers,
  company_number VARCHAR FK -> Companies,
  role VARCHAR,
  appointed_on DATE,
  resigned_on DATE NULL
)

5. Risk_Reports

Stores risk profile snapshots for audit & PDF export.

Risk_Reports (
  id UUID PK,
  company_number VARCHAR FK -> Companies,
  officer_id VARCHAR FK -> Officers NULL,
  risk_score INT,
  report_json JSONB,
  created_at TIMESTAMP
)

6. Watchlist

Stores which companies a user is tracking.

Watchlist (
  id UUID PK,
  user_id UUID FK -> Users,
  company_number VARCHAR FK -> Companies,
  created_at TIMESTAMP
)

7. Sanctions

Stores runtime-fetched sanctions/PEP data.

Sanctions (
  id UUID PK,
  source VARCHAR,   -- e.g., OpenSanctions
  entity_name VARCHAR,
  entity_type ENUM('person','company'),
  risk_flag BOOLEAN,
  last_synced TIMESTAMP
)

8. Documentation_Urls

Stores source links for audit trails.

Documentation_Urls (
  id UUID PK,
  entity_type ENUM('company','officer'),
  entity_id VARCHAR,
  source_url TEXT,
  added_at TIMESTAMP
)
