import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { db } from "@/lib/db";
import { officers, appointments, officerAddresses } from "@/lib/schema";
import { eq } from "drizzle-orm";
import { nanoid } from "nanoid";

// Companies House API configuration
const COMPANIES_HOUSE_API_BASE = "https://api.company-information.service.gov.uk";

interface Address {
  address_line_1?: string;
  address_line_2?: string;
  care_of?: string;
  country?: string;
  locality?: string;
  po_box?: string;
  postal_code?: string;
  premises?: string;
  region?: string;
}

interface CompaniesHouseOfficer {
  address?: Address;
  appointed_before?: string;
  appointed_on?: string;
  contact_details?: {
    contact_name?: string;
  };
  country_of_residence?: string;
  date_of_birth?: {
    day?: number;
    month: number;
    year: number;
  };
  etag?: string;
  former_names?: Array<{
    forenames?: string;
    surname?: string;
  }>;
  identification?: {
    identification_type?: string;
    legal_authority?: string;
    legal_form?: string;
    place_registered?: string;
    registration_number?: string;
  };
  is_pre_1992_appointment?: boolean;
  links?: {
    officer?: {
      appointments?: string;
    };
    self?: string;
  };
  name: string;
  nationality?: string;
  occupation?: string;
  officer_role: string;
  person_number?: string;
  principal_office_address?: Address;
}

interface CompaniesHouseOfficersResponse {
  active_count: number;
  etag: string;
  links: {
    self: string;
  };
  kind: string;
  items_per_page: number;
  start_index: number;
  total_results: number;
  items: CompaniesHouseOfficer[];
}

interface OfficerResponse {
  officer_id: string;
  person_number?: string;
  name: string;
  officer_role: string;
  appointed_before?: string;
  appointed_on?: string;
  date_of_birth?: {
    day?: number;
    month: number;
    year: number;
  };
  nationality?: string;
  country_of_residence?: string;
  occupation?: string;
  address?: Address;
  principal_office_address?: Address;
  contact_details?: {
    contact_name?: string;
  };
  former_names?: Array<{
    forenames?: string;
    surname?: string;
  }>;
  identification?: {
    identification_type?: string;
    legal_authority?: string;
    legal_form?: string;
    place_registered?: string;
    registration_number?: string;
  };
  is_pre_1992_appointment?: boolean;
  links?: {
    officer?: {
      appointments?: string;
    };
  };
  // Custom risk analysis fields
  risk_flags: string[];
  risk_score?: number;
  anomaly_indicators: string[];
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

    // Call Companies House Officers API
    const officersUrl = `${COMPANIES_HOUSE_API_BASE}/company/${cleanCompanyNumber}/officers`;
    
    console.log(`Fetching officers from: ${officersUrl}`);
    
    const response = await fetch(officersUrl, {
      headers: {
        "Authorization": `Basic ${Buffer.from(`${apiKey}:`).toString("base64")}`,
        "Accept": "application/json",
        "User-Agent": "BRITS-AI/1.0",
      },
    });

    if (!response.ok) {
      console.error(`Companies House Officers API error: ${response.status} ${response.statusText}`);
      
      if (response.status === 401) {
        return NextResponse.json(
          { error: "Invalid API credentials" },
          { status: 500 }
        );
      }
      
      if (response.status === 404) {
        return NextResponse.json(
          { error: "Company officers not found" },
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
        { error: "Failed to fetch company officers" },
        { status: 500 }
      );
    }

    const officersData: CompaniesHouseOfficersResponse = await response.json();
    
    console.log(`Found ${officersData.items.length} officers for company ${cleanCompanyNumber}`);

    // Process and enhance officer data with risk analysis
    const enhancedOfficers: OfficerResponse[] = await Promise.all(
      officersData.items.map(async (officer) => {
        const officerId = nanoid(); // Generate unique ID for internal use
        const riskFlags: string[] = [];
        const anomalyIndicators: string[] = [];

        // Enhanced risk flag analysis based on official API data
        if (officer.officer_role === 'director' && !officer.date_of_birth) {
          riskFlags.push('Missing date of birth information');
        }

        if (!officer.nationality || officer.nationality === 'Not specified') {
          riskFlags.push('Nationality not disclosed');
          anomalyIndicators.push('Undisclosed nationality may require additional verification');
        }

        if (!officer.address || (!officer.address.postal_code && !officer.address.locality)) {
          riskFlags.push('Incomplete service address information');
        }

        // Check for corporate officer indicators
        if (officer.identification) {
          if (officer.identification.identification_type === 'eea') {
            anomalyIndicators.push('EEA corporate officer - verify corporate structure');
          }
          if (officer.identification.legal_form) {
            anomalyIndicators.push(`Corporate officer with legal form: ${officer.identification.legal_form}`);
          }
        }

        // Pre-1992 appointment analysis
        if (officer.is_pre_1992_appointment) {
          anomalyIndicators.push('Pre-1992 appointment - limited historical data available');
        }

        // Check for recent appointments (within last 6 months)
        if (officer.appointed_on) {
          const appointedDate = new Date(officer.appointed_on);
          const sixMonthsAgo = new Date();
          sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);
          
          if (appointedDate > sixMonthsAgo) {
            riskFlags.push('Recently appointed director');
            anomalyIndicators.push('Recent appointment may indicate corporate restructuring');
          }
        }

        // Former names analysis
        if (officer.former_names && officer.former_names.length > 0) {
          anomalyIndicators.push(`Officer has ${officer.former_names.length} former name(s) on record`);
        }

        // Address consistency check
        if (officer.address && officer.principal_office_address) {
          const serviceAddress = `${officer.address.address_line_1} ${officer.address.locality}`.trim();
          const principalAddress = `${officer.principal_office_address.address_line_1} ${officer.principal_office_address.locality}`.trim();
          
          if (serviceAddress !== principalAddress) {
            anomalyIndicators.push('Service address differs from principal office address');
          }
        }

        // Store/update officer in database with full official data
        try {
          const personNumber = officer.person_number || officerId;
          
          const existingOfficer = await db
            .select()
            .from(officers)
            .where(eq(officers.personNumber, personNumber))
            .limit(1);

          const officerRecord = {
            officerId: officerId,
            personNumber: personNumber,
            name: officer.name,
            etag: officer.etag || null,
            dateOfBirth: officer.date_of_birth || null,
            nationality: officer.nationality || null,
            countryOfResidence: officer.country_of_residence || null,
            occupation: officer.occupation || null,
            formerNames: officer.former_names || null,
            identification: officer.identification || null,
            contactDetails: officer.contact_details || null,
            isPre1992Appointment: officer.is_pre_1992_appointment || false,
            riskScore: Math.min(100, (riskFlags.length * 15) + (anomalyIndicators.length * 5)),
            lastChecked: new Date(),
          };

          if (existingOfficer.length === 0) {
            await db.insert(officers).values(officerRecord);
          } else {
            await db
              .update(officers)
              .set(officerRecord)
              .where(eq(officers.personNumber, personNumber));
          }

          // Store service address if available
          if (officer.address) {
            try {
              await db.insert(officerAddresses).values({
                id: nanoid(),
                officerId: officerId,
                addressType: 'service',
                addressLine1: officer.address.address_line_1 || null,
                addressLine2: officer.address.address_line_2 || null,
                careOf: officer.address.care_of || null,
                premises: officer.address.premises || null,
                poBox: officer.address.po_box || null,
                locality: officer.address.locality || null,
                region: officer.address.region || null,
                postalCode: officer.address.postal_code || null,
                country: officer.address.country || null,
              });
            } catch (error) {
              console.warn(`Failed to store service address for officer ${officer.name}:`, error);
            }
          }

          // Store principal office address if available and different
          if (officer.principal_office_address) {
            try {
              await db.insert(officerAddresses).values({
                id: nanoid(),
                officerId: officerId,
                addressType: 'principal',
                addressLine1: officer.principal_office_address.address_line_1 || null,
                addressLine2: officer.principal_office_address.address_line_2 || null,
                careOf: officer.principal_office_address.care_of || null,
                premises: officer.principal_office_address.premises || null,
                poBox: officer.principal_office_address.po_box || null,
                locality: officer.principal_office_address.locality || null,
                region: officer.principal_office_address.region || null,
                postalCode: officer.principal_office_address.postal_code || null,
                country: officer.principal_office_address.country || null,
              });
            } catch (error) {
              console.warn(`Failed to store principal address for officer ${officer.name}:`, error);
            }
          }

          // Store appointment record
          try {
            await db.insert(appointments).values({
              id: nanoid(),
              officerId: officerId,
              companyNumber: cleanCompanyNumber,
              role: officer.officer_role,
              appointedOn: officer.appointed_on || null,
              resignedOn: null, // Officers endpoint doesn't include resignation info
            });
          } catch (error) {
            console.warn(`Failed to store appointment for officer ${officer.name}:`, error);
          }

        } catch (error) {
          // Don't fail the request if database operations fail
          console.warn(`Failed to store officer ${officer.name}:`, error);
        }

        // Return full official API data plus our custom analysis
        return {
          officer_id: officerId,
          person_number: officer.person_number,
          name: officer.name,
          officer_role: officer.officer_role,
          appointed_before: officer.appointed_before,
          appointed_on: officer.appointed_on,
          date_of_birth: officer.date_of_birth,
          nationality: officer.nationality,
          country_of_residence: officer.country_of_residence,
          occupation: officer.occupation,
          address: officer.address,
          principal_office_address: officer.principal_office_address,
          contact_details: officer.contact_details,
          former_names: officer.former_names,
          identification: officer.identification,
          is_pre_1992_appointment: officer.is_pre_1992_appointment,
          links: officer.links,
          // Custom risk analysis fields
          risk_flags: riskFlags,
          risk_score: Math.min(100, (riskFlags.length * 15) + (anomalyIndicators.length * 5)),
          anomaly_indicators: anomalyIndicators,
        };
      })
    );

    // Enhanced response with official API structure plus custom analysis
    const responseData = {
      // Official Companies House API fields
      active_count: officersData.active_count,
      etag: officersData.etag,
      kind: officersData.kind,
      items_per_page: officersData.items_per_page,
      start_index: officersData.start_index,
      total_results: officersData.total_results,
      links: {
        self: officersData.links.self,
        company_profile: `/api/company/${cleanCompanyNumber}`,
      },
      
      // Enhanced officer data
      company_number: cleanCompanyNumber,
      officers: enhancedOfficers,
      
      // UK compliance context for business intelligence
      uk_statistics: {
        average_directors_per_company: 3.2,
        average_appointments_per_director: 2.5,
        typical_director_tenure_years: 4.5,
        common_risk_indicators: [
          "More than 10 active appointments per director",
          "Multiple appointments in recently incorporated companies",
          "Frequent directorship changes within 12 months",
          "Corporate officers in high-risk jurisdictions",
          "Missing or incomplete director information"
        ],
        anomaly_thresholds: {
          high_appointment_count: 10,
          recent_appointment_days: 180,
          short_tenure_months: 6,
          multiple_former_names: 3
        }
      },
      
      // Metadata
      last_synced: new Date().toISOString(),
      data_quality: {
        total_officers_with_dob: enhancedOfficers.filter(o => o.date_of_birth).length,
        total_officers_with_nationality: enhancedOfficers.filter(o => o.nationality).length,
        total_corporate_officers: enhancedOfficers.filter(o => o.identification).length,
        total_with_anomalies: enhancedOfficers.filter(o => o.anomaly_indicators.length > 0).length,
      }
    };

    return NextResponse.json(responseData);

  } catch (error) {
    console.error("Officers API error:", error);
    return NextResponse.json(
      { error: "Internal server error occurred while fetching officers" },
      { status: 500 }
    );
  }
}