import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";

// Companies House API configuration
const COMPANIES_HOUSE_API_BASE = "https://api.company-information.service.gov.uk";

interface CompanyProfile {
  company_number: string;
  company_name: string;
  company_status: string;
  incorporation_date: string;
  company_type: string;
  registered_office_address: {
    address_line_1?: string;
    locality?: string;
    postal_code?: string;
  };
  sic_codes: string[];
  accounts?: {
    last_accounts?: {
      period_end_on: string;
      type: string;
    };
    next_due?: string;
    overdue?: boolean;
  };
  returns?: {
    last_made_up_to?: string;
    next_due?: string;
    overdue?: boolean;
  };
  links: {
    companies_house: string;
  };
  last_synced?: string;
}

export async function GET(
  req: NextRequest,
  { params }: { params: { companyNumber: string } }
) {
  try {
    // Get the session from better-auth
    const headersList = await headers();
    const session = await auth.api.getSession({
      headers: headersList,
    });

    if (!session?.session || !session?.user) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const { companyNumber } = params;

    if (!companyNumber || companyNumber.trim().length === 0) {
      return NextResponse.json(
        { error: "Company number is required" },
        { status: 400 }
      );
    }

    const cleanCompanyNumber = companyNumber.trim().toUpperCase();

    // Validate API key exists
    const apiKey = process.env.COMPANIES_HOUSE_API_KEY;
    if (!apiKey) {
      console.error("COMPANIES_HOUSE_API_KEY environment variable is not set");
      return NextResponse.json(
        { error: "API configuration error" },
        { status: 500 }
      );
    }

    // Call Companies House Company Profile API
    const companyUrl = `${COMPANIES_HOUSE_API_BASE}/company/${cleanCompanyNumber}`;
    
    console.log(`Fetching company profile from: ${companyUrl}`);
    
    const response = await fetch(companyUrl, {
      headers: {
        "Authorization": `Basic ${Buffer.from(`${apiKey}:`).toString("base64")}`,
        "Accept": "application/json",
        "User-Agent": "BRITS-AI/1.0",
      },
    });

    if (!response.ok) {
      console.error(`Companies House Company API error: ${response.status} ${response.statusText}`);
      
      if (response.status === 401) {
        return NextResponse.json(
          { error: "Invalid API credentials" },
          { status: 500 }
        );
      }
      
      if (response.status === 404) {
        return NextResponse.json(
          { error: "Company not found" },
          { status: 404 }
        );
      }
      
      if (response.status === 429) {
        return NextResponse.json(
          { error: "Rate limit exceeded. Please try again later." },
          { status: 429 }
        );
      }

      return NextResponse.json(
        { error: "Failed to fetch company profile" },
        { status: 500 }
      );
    }

    const companyData = await response.json();
    
    console.log(`Successfully fetched company profile for ${cleanCompanyNumber}`);

    // Transform to our standard format
    const profile: CompanyProfile = {
      company_number: companyData.company_number,
      company_name: companyData.company_name,
      company_status: companyData.company_status,
      incorporation_date: companyData.date_of_creation,
      company_type: companyData.type,
      registered_office_address: {
        address_line_1: companyData.registered_office_address?.address_line_1,
        locality: companyData.registered_office_address?.locality,
        postal_code: companyData.registered_office_address?.postal_code,
      },
      sic_codes: companyData.sic_codes || [],
      accounts: companyData.accounts ? {
        last_accounts: companyData.accounts.last_accounts ? {
          period_end_on: companyData.accounts.last_accounts.period_end_on,
          type: companyData.accounts.last_accounts.type,
        } : undefined,
        next_due: companyData.accounts.next_due,
        overdue: companyData.accounts.overdue,
      } : undefined,
      returns: companyData.confirmation_statement ? {
        last_made_up_to: companyData.confirmation_statement.last_made_up_to,
        next_due: companyData.confirmation_statement.next_due,
        overdue: companyData.confirmation_statement.overdue,
      } : undefined,
      links: {
        companies_house: `https://beta.companieshouse.gov.uk/company/${cleanCompanyNumber}`,
      },
      last_synced: new Date().toISOString(),
    };

    return NextResponse.json(profile);

  } catch (error) {
    console.error("Company Profile API error:", error);
    return NextResponse.json(
      { error: "Internal server error occurred while fetching company profile" },
      { status: 500 }
    );
  }
}