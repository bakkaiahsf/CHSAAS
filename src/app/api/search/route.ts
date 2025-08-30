import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { companies, searchHistory } from "@/lib/schema";
import { eq } from "drizzle-orm";
import { nanoid } from "nanoid";

// Companies House API configuration
const COMPANIES_HOUSE_API_BASE = "https://api.company-information.service.gov.uk";

interface CompaniesHouseSearchResult {
  company_number: string;
  title: string;
  company_status: string;
  address_snippet: string;
  company_type: string;
  date_of_creation: string;
  description?: string;
  address?: {
    postal_code?: string;
    country?: string;
    locality?: string;
    address_line_1?: string;
    address_line_2?: string;
  };
}

interface CompaniesHouseSearchResponse {
  items: CompaniesHouseSearchResult[];
  total_results: number;
  start_index: number;
  items_per_page: number;
}

export async function GET(req: NextRequest) {
  try {
    // Get the session from better-auth
    const session = await auth.api.getSession({
      headers: req.headers,
    });

    if (!session?.session || !session?.user) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const userId = session.user.id;
    const { searchParams } = new URL(req.url);
    const query = searchParams.get("q");

    if (!query || query.trim().length === 0) {
      return NextResponse.json(
        { error: "Search query is required" },
        { status: 400 }
      );
    }

    // Validate API key exists
    const apiKey = process.env.COMPANIES_HOUSE_API_KEY;
    if (!apiKey) {
      console.error("COMPANIES_HOUSE_API_KEY environment variable is not set");
      return NextResponse.json(
        { error: "API configuration error" },
        { status: 500 }
      );
    }

    // Call Companies House API
    const searchUrl = `${COMPANIES_HOUSE_API_BASE}/search/companies?q=${encodeURIComponent(query)}`;
    
    const response = await fetch(searchUrl, {
      headers: {
        "Authorization": `Basic ${Buffer.from(`${apiKey}:`).toString("base64")}`,
        "Accept": "application/json",
        "User-Agent": "ComplianceApp/1.0",
      },
    });

    if (!response.ok) {
      console.error(`Companies House API error: ${response.status} ${response.statusText}`);
      
      if (response.status === 401) {
        return NextResponse.json(
          { error: "Invalid API credentials" },
          { status: 500 }
        );
      }
      
      if (response.status === 429) {
        return NextResponse.json(
          { error: "Rate limit exceeded. Please try again later." },
          { status: 429 }
        );
      }

      return NextResponse.json(
        { error: "Failed to search companies" },
        { status: 500 }
      );
    }

    const data: CompaniesHouseSearchResponse = await response.json();

    // Format the response to match our expected structure
    const formattedResults = data.items?.map((company: CompaniesHouseSearchResult) => ({
      company_number: company.company_number,
      title: company.title,
      company_status: company.company_status,
      address: company.address || {
        address_line_1: company.address_snippet,
      },
      company_type: company.company_type,
      date_of_creation: company.date_of_creation,
      description: company.description || company.address_snippet,
    })) || [];

    // Store search in history for analytics and user experience
    try {
      await db.insert(searchHistory).values({
        id: nanoid(),
        userId: userId,
        searchQuery: query.trim(),
        searchedAt: new Date(),
      });
    } catch (error) {
      // Don't fail the request if search history fails
      console.warn("Failed to store search history:", error);
    }

    // Check if any companies already exist in our database and update/store them
    for (const company of formattedResults) {
      try {
        const existingCompany = await db
          .select()
          .from(companies)
          .where(eq(companies.companyNumber, company.company_number))
          .limit(1);

        if (existingCompany.length === 0) {
          // Insert new company
          await db.insert(companies).values({
            companyNumber: company.company_number,
            name: company.title,
            status: company.company_status,
            incorporationDate: company.date_of_creation ? company.date_of_creation : null,
            sicCodes: null, // Will be populated when fetching full company details
            lastSynced: new Date(),
          });
        } else {
          // Update existing company with latest info
          await db
            .update(companies)
            .set({
              name: company.title,
              status: company.company_status,
              lastSynced: new Date(),
            })
            .where(eq(companies.companyNumber, company.company_number));
        }
      } catch (error) {
        // Don't fail the request if database updates fail
        console.warn(`Failed to update company ${company.company_number}:`, error);
      }
    }

    const searchResponse = {
      query: query.trim(),
      results: formattedResults,
      total_results: data.total_results || 0,
      items_per_page: data.items_per_page || formattedResults.length,
      start_index: data.start_index || 0,
    };

    return NextResponse.json(searchResponse);

  } catch (error) {
    console.error("Search API error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}