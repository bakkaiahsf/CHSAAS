import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { openai } from "@ai-sdk/openai";
import { generateText } from "ai";
import { headers } from "next/headers";

interface CompanyData {
  company_number: string;
  title: string;
  company_status?: string;
  company_type?: string;
  date_of_creation?: string;
  address?: {
    address_line_1?: string;
    locality?: string;
    postal_code?: string;
  };
  officers_count?: number;
  subsidiaries_count?: number;
  description?: string;
}

interface AIAnalysis {
  insights: string[];
  suggestions: string[];
  riskFactors: string[];
  recommendations: {
    action: string;
    reason: string;
  }[];
  groupViewSuggestion?: {
    suggested: boolean;
    reason: string;
  };
}

export async function POST(req: NextRequest) {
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

    const body = await req.json();
    const companyData: CompanyData = body.companyData;

    if (!companyData || !companyData.company_number) {
      return NextResponse.json(
        { error: "Company data is required" },
        { status: 400 }
      );
    }

    // Prepare the AI prompt with strict guardrails
    const systemPrompt = `You are a UK compliance analyst. Analyze ONLY the provided company data from Companies House and provide insights based EXCLUSIVELY on the given information. 

STRICT GUARDRAILS:
- Base your response ONLY on the provided data
- Do not hallucinate or assume information not present
- Do not use external knowledge about the company
- If information is missing, clearly state it's not available in the data
- Focus on factual analysis of the provided data points

ANALYSIS FOCUS:
- Company status and incorporation details
- Risk factors based on available data
- Compliance monitoring suggestions
- Group structure recommendations if subsidiaries/officers data exists
- Due diligence recommendations

Provide your analysis in the following JSON format:
{
  "insights": ["Array of key insights based on the data"],
  "suggestions": ["Array of actionable suggestions for the user"],
  "riskFactors": ["Array of risk factors identified from the data"],
  "recommendations": [{"action": "specific action", "reason": "reason based on data"}],
  "groupViewSuggestion": {"suggested": boolean, "reason": "reason if group view is recommended"}
}`;

    const userPrompt = `Analyze this company data from Companies House:

Company Name: ${companyData.title}
Company Number: ${companyData.company_number}
Status: ${companyData.company_status}
${companyData.company_type ? `Type: ${companyData.company_type}` : ''}
${companyData.date_of_creation ? `Incorporation Date: ${companyData.date_of_creation}` : ''}
${companyData.address ? `Address: ${companyData.address.address_line_1}${companyData.address.locality ? ', ' + companyData.address.locality : ''}${companyData.address.postal_code ? ' ' + companyData.address.postal_code : ''}` : ''}
${companyData.officers_count ? `Officers Count: ${companyData.officers_count}` : ''}
${companyData.subsidiaries_count ? `Subsidiaries Count: ${companyData.subsidiaries_count}` : ''}
${companyData.description ? `Description: ${companyData.description}` : ''}

Provide analysis based ONLY on this data.`;

    // Call AI SDK
    const aiResponse = await generateText({
      model: openai(process.env.OPENAI_MODEL || "gpt-4o-mini"),
      system: systemPrompt,
      prompt: userPrompt,
      temperature: 0.3, // Lower temperature for more consistent, factual responses
    });

    const aiContent = aiResponse.text;
    
    // Parse the JSON response from OpenAI
    let analysis: AIAnalysis;
    try {
      analysis = JSON.parse(aiContent);
    } catch (parseError) {
      console.error("Failed to parse AI response:", parseError);
      // Fallback to enhanced analysis if JSON parsing fails
      const status = companyData.company_status || '';
      const isActive = status.toLowerCase().includes('active');
      const isDissolved = status.toLowerCase().includes('dissolved');
      const incorporationAge = companyData.date_of_creation ? 
        Math.floor((new Date().getTime() - new Date(companyData.date_of_creation).getTime()) / (1000 * 3600 * 24 * 365)) : null;
      
      analysis = {
        insights: [
          `${companyData.title} is ${isActive ? 'an active' : isDissolved ? 'a dissolved' : 'a'} ${status ? status.toLowerCase() : 'company with unknown status'} company`,
          companyData.company_type ? `Registered as ${companyData.company_type.toLowerCase()}` : "Company type not specified in available data",
          incorporationAge !== null ? `Company has been incorporated for ${incorporationAge} year${incorporationAge !== 1 ? 's' : ''}` : "Incorporation date not available",
          companyData.address ? "Company address is available for verification" : "No address information in search data"
        ].filter(Boolean),
        suggestions: [
          isActive ? "Consider monitoring for compliance and filing updates" : "Review company dissolution details if relevant",
          "Obtain full company profile for officers and filing history",
          companyData.officers_count ? `Review ${companyData.officers_count} active officers` : "Check current officers and their appointments"
        ].filter(Boolean),
        riskFactors: [
          ...(!isActive && status ? [`Company status: ${status}`] : []),
          ...(incorporationAge !== null && incorporationAge < 1 ? ["Recently incorporated company - limited trading history"] : []),
          ...(!companyData.address ? ["Limited address information available"] : [])
        ],
        recommendations: [
          {
            action: "Conduct detailed due diligence",
            reason: "Basic search data provides limited information for comprehensive risk assessment"
          },
          {
            action: isActive ? "Monitor filing compliance" : "Verify dissolution status",
            reason: `Company is currently ${status ? status.toLowerCase() : 'status unknown'}`
          }
        ],
        groupViewSuggestion: {
          suggested: companyData.subsidiaries_count ? companyData.subsidiaries_count > 0 : false,
          reason: companyData.subsidiaries_count ? 
            `Company may have ${companyData.subsidiaries_count} subsidiaries` : 
            "No subsidiary information available in current data"
        }
      };
    }

    // Add disclaimer to the response
    const responseWithDisclaimer = {
      ...analysis,
      disclaimer: "This analysis is based solely on the provided Companies House data and does not include external information or assumptions."
    };

    return NextResponse.json(responseWithDisclaimer);

  } catch (error) {
    console.error("AI Analysis API error:", error);
    return NextResponse.json(
      { error: "Internal server error during AI analysis" },
      { status: 500 }
    );
  }
}