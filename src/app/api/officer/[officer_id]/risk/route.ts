import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { officers, appointments, riskReports } from "@/lib/schema";
import { eq, desc } from "drizzle-orm";
import { nanoid } from "nanoid";

// OpenAI configuration
const OPENAI_API_BASE = "https://api.openai.com/v1";


interface AIRiskAnalysis {
  risk_score: number;
  risk_level: 'Low' | 'Medium' | 'High';
  summary: string;
  anomalies: string[];
  uk_comparison: string;
  red_flags: string[];
  recommendations: string[];
}

interface OfficerRiskAssessment {
  officer_id: string;
  risk_score: number;
  risk_level: 'Low' | 'Medium' | 'High';
  ai_summary: string;
  anomalies: string[];
  uk_comparison: string;
  red_flags: string[];
  recommendations: string[];
  appointment_analysis: {
    total_appointments: number;
    active_appointments: number;
    average_tenure_years: number;
    industries_involved: string[];
    geographic_spread: string[];
  };
  last_updated: string;
}

export async function GET(
  req: NextRequest,
  { params }: { params: { officer_id: string } }
) {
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

    const { officer_id } = params;

    if (!officer_id || officer_id.trim().length === 0) {
      return NextResponse.json(
        { error: "Officer ID is required" },
        { status: 400 }
      );
    }

    const cleanOfficerId = officer_id.trim();

    // Check if we have a recent risk report (less than 7 days old)
    const existingRiskReport = await db
      .select()
      .from(riskReports)
      .where(eq(riskReports.officerId, cleanOfficerId))
      .orderBy(desc(riskReports.createdAt))
      .limit(1);

    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    if (existingRiskReport.length > 0 && 
        existingRiskReport[0].createdAt > sevenDaysAgo &&
        existingRiskReport[0].reportJson) {
      // Return cached risk report
      const cachedReport = existingRiskReport[0].reportJson as OfficerRiskAssessment;
      return NextResponse.json(cachedReport);
    }

    // Validate API keys exist
    const openaiApiKey = process.env.OPENAI_API_KEY;
    const openaiModel = process.env.OPENAI_MODEL || "gpt-4o-mini";

    if (!openaiApiKey) {
      console.error("OPENAI_API_KEY environment variable is not set");
      return NextResponse.json(
        { error: "AI service configuration error" },
        { status: 500 }
      );
    }

    // Get officer data from database
    const officerData = await db
      .select()
      .from(officers)
      .where(eq(officers.officerId, cleanOfficerId))
      .limit(1);

    if (officerData.length === 0) {
      return NextResponse.json(
        { error: "Officer not found" },
        { status: 404 }
      );
    }

    const officer = officerData[0];

    // Get appointment history
    const appointmentHistory = await db
      .select()
      .from(appointments)
      .where(eq(appointments.officerId, cleanOfficerId));

    const totalAppointments = appointmentHistory.length;
    const activeAppointments = appointmentHistory.filter(app => !app.resignedOn).length;

    // Prepare AI prompt for officer risk analysis with strict guardrails
    const systemPrompt = `You are a UK compliance risk analyst specializing in director and officer assessments. Analyze ONLY the provided officer appointment data and provide a comprehensive risk assessment based EXCLUSIVELY on the given information.

STRICT GUARDRAILS:
- Base your analysis ONLY on the provided appointment and company data
- Do not hallucinate or assume information not present
- Do not use external knowledge about the person or companies
- NEVER make personal judgments about character ("corrupt", "fraudulent", "dishonest")
- Focus ONLY on risk-related insights based on patterns and statistics
- If information is missing, clearly state it's not available in the data
- All risk factors must be directly derivable from the provided data

RISK ANALYSIS FRAMEWORK:
1. Appointment Volume Risk (number of concurrent appointments)
2. Appointment Pattern Risk (frequency of appointments/resignations)  
3. Industry Concentration Risk (multiple appointments in same sector)
4. Tenure Analysis (length of appointments, frequent changes)
5. Geographic Risk (appointments across different jurisdictions)
6. Statistical Anomaly Detection (vs UK averages)

UK BENCHMARKS FOR COMPARISON:
- Average director has 2-3 active appointments
- Typical appointment tenure is 4-6 years
- Most directors operate within 1-2 industry sectors
- Frequent appointment changes (>1 per year) may indicate instability

SCORING METHODOLOGY:
- Low Risk (0-33): Standard appointment patterns within UK norms
- Medium Risk (34-66): Some concerning patterns or higher than average activity
- High Risk (67-100): Significant statistical anomalies requiring attention

Provide your analysis in the following JSON format:
{
  "risk_score": number (0-100),
  "risk_level": "Low" | "Medium" | "High",
  "summary": "Professional risk assessment summary based on appointment patterns",
  "anomalies": ["Array of statistical anomalies identified from the data"],
  "uk_comparison": "Comparison with UK averages and benchmarks",
  "red_flags": ["Array of specific risk indicators from the data"],
  "recommendations": ["Array of compliance monitoring recommendations"]
}`;

    // Calculate some statistics
    const averageTenureYears = appointmentHistory.length > 0 ? 
      appointmentHistory
        .filter(app => app.appointedOn && app.resignedOn)
        .map(app => {
          const appointed = new Date(app.appointedOn!);
          const resigned = new Date(app.resignedOn!);
          return (resigned.getTime() - appointed.getTime()) / (1000 * 3600 * 24 * 365);
        })
        .reduce((sum, years) => sum + years, 0) / appointmentHistory.filter(app => app.resignedOn).length : 0;

    const userPrompt = `Analyze this UK officer/director appointment data for risk assessment:

Officer Name: ${officer.name}
Nationality: ${officer.nationality || 'Not specified'}
Total Lifetime Appointments: ${totalAppointments}
Current Active Appointments: ${activeAppointments}
Average Tenure (completed appointments): ${averageTenureYears.toFixed(1)} years

Appointment History:
${appointmentHistory.map((app, index) => `
${index + 1}. Role: ${app.role}
   Company: ${app.companyNumber}
   Appointed: ${app.appointedOn || 'Date not specified'}
   ${app.resignedOn ? `Resigned: ${app.resignedOn}` : 'Currently Active'}
`).join('')}

Statistical Context:
- UK Average Active Appointments per Director: 2.5
- UK Average Appointment Tenure: 4.5 years
- Benchmark for High Volume Directors: >10 active appointments
- Benchmark for Frequent Changes: >2 appointment changes per year

Provide risk analysis based ONLY on this appointment pattern data and UK compliance standards.`;

    // Call OpenAI API for officer risk analysis
    const openaiResponse = await fetch(`${OPENAI_API_BASE}/chat/completions`, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${openaiApiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: openaiModel,
        messages: [
          {
            role: "system",
            content: systemPrompt
          },
          {
            role: "user",
            content: userPrompt
          }
        ],
        temperature: 0.2, // Lower temperature for more consistent analysis
        max_tokens: 2000,
      }),
    });

    if (!openaiResponse.ok) {
      console.error(`OpenAI API error: ${openaiResponse.status} ${openaiResponse.statusText}`);
      
      if (openaiResponse.status === 401) {
        return NextResponse.json(
          { error: "Invalid AI service credentials" },
          { status: 500 }
        );
      }
      
      if (openaiResponse.status === 429) {
        return NextResponse.json(
          { error: "AI service rate limit exceeded. Please try again later." },
          { status: 429 }
        );
      }

      return NextResponse.json(
        { error: "Failed to generate officer risk analysis" },
        { status: 500 }
      );
    }

    const aiResponse = await openaiResponse.json();
    
    if (!aiResponse.choices || aiResponse.choices.length === 0) {
      throw new Error("No response from AI service");
    }

    const aiContent = aiResponse.choices[0].message.content;
    
    // Parse the AI response
    let aiAnalysis: AIRiskAnalysis;
    try {
      aiAnalysis = JSON.parse(aiContent);
    } catch (parseError) {
      console.error("Failed to parse AI response:", parseError);
      
      // Fallback analysis based on available data
      let fallbackScore = 20; // Start with low risk
      const fallbackAnomalies: string[] = [];
      const fallbackRedFlags: string[] = [];
      
      if (activeAppointments > 10) {
        fallbackScore += 30;
        fallbackAnomalies.push(`High appointment volume: ${activeAppointments} active appointments vs UK average of 2.5`);
        fallbackRedFlags.push("Unusually high number of concurrent appointments");
      } else if (activeAppointments > 5) {
        fallbackScore += 15;
        fallbackAnomalies.push(`Above-average appointments: ${activeAppointments} active appointments`);
      }
      
      if (totalAppointments > 20) {
        fallbackScore += 20;
        fallbackAnomalies.push(`High lifetime appointments: ${totalAppointments} total appointments`);
      }
      
      if (averageTenureYears < 1 && averageTenureYears > 0) {
        fallbackScore += 25;
        fallbackRedFlags.push("Short average tenure indicating potential instability");
      }
      
      fallbackScore = Math.min(100, Math.max(0, fallbackScore));
      
      aiAnalysis = {
        risk_score: fallbackScore,
        risk_level: fallbackScore < 34 ? 'Low' : fallbackScore < 67 ? 'Medium' : 'High',
        summary: `Risk assessment based on appointment patterns: ${activeAppointments} active appointments, ${totalAppointments} lifetime total${averageTenureYears > 0 ? `, average tenure ${averageTenureYears.toFixed(1)} years` : ''}`,
        anomalies: fallbackAnomalies,
        uk_comparison: `This officer has ${activeAppointments} active appointments compared to the UK average of 2.5 appointments per director`,
        red_flags: fallbackRedFlags,
        recommendations: [
          "Monitor for any changes in appointment patterns",
          activeAppointments > 5 ? "Review capacity to fulfill multiple directorship duties" : "Standard monitoring appropriate",
          "Verify all appointments are properly declared and compliant"
        ]
      };
    }

    // Create the officer risk assessment response
    const officerRiskAssessment: OfficerRiskAssessment = {
      officer_id: cleanOfficerId,
      risk_score: aiAnalysis.risk_score,
      risk_level: aiAnalysis.risk_level,
      ai_summary: aiAnalysis.summary,
      anomalies: aiAnalysis.anomalies,
      uk_comparison: aiAnalysis.uk_comparison,
      red_flags: aiAnalysis.red_flags,
      recommendations: aiAnalysis.recommendations,
      appointment_analysis: {
        total_appointments: totalAppointments,
        active_appointments: activeAppointments,
        average_tenure_years: averageTenureYears,
        industries_involved: [], // Would need company data to determine industries
        geographic_spread: [], // Would need address data to determine geographic spread
      },
      last_updated: new Date().toISOString(),
    };

    // Store the risk report in the database
    try {
      await db.insert(riskReports).values({
        id: nanoid(),
        officerId: cleanOfficerId,
        riskScore: aiAnalysis.risk_score,
        reportJson: officerRiskAssessment,
        createdAt: new Date(),
      });
    } catch (error) {
      // Don't fail the request if database storage fails
      console.warn(`Failed to store officer risk report for ${cleanOfficerId}:`, error);
    }

    return NextResponse.json(officerRiskAssessment);

  } catch (error) {
    console.error("Officer Risk Analysis API error:", error);
    return NextResponse.json(
      { error: "Internal server error during officer risk analysis" },
      { status: 500 }
    );
  }
}