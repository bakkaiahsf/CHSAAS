import { openai } from "@ai-sdk/openai";
import { generateText } from "ai";

interface CompanyReportData {
  // Company Basic Information
  company: {
    number: string;
    name: string;
    status: string;
    incorporation_date: string;
    company_type: string;
    registered_office_address: {
      address_line_1?: string;
      locality?: string;
      postal_code?: string;
    };
    sic_codes: string[];
    last_synced?: string;
  };
  
  // Financial & Compliance Data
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
  
  // Risk Assessment
  risk_assessment?: {
    risk_score: number;
    risk_level: 'Low' | 'Medium' | 'High';
    ai_summary: string;
    risk_factors: string[];
    industry_comparison: string;
    data_sources: string[];
    last_updated: string;
  };
  
  // Directors & Officers
  officers: Array<{
    officer_id: string;
    name: string;
    officer_role: string;
    nationality?: string;
    appointed_on?: string;
    resigned_on?: string;
    date_of_birth?: string;
    country_of_residence?: string;
    occupation?: string;
    address?: {
      address_line_1?: string;
      locality?: string;
      postal_code?: string;
    };
    risk_score?: number;
    risk_flags?: string[];
    anomaly_indicators?: string[];
    appointments_history?: Array<{
      company_number: string;
      company_name: string;
      role: string;
      appointed_on: string;
      resigned_on?: string;
      status: string;
    }>;
  }>;
  
  // AI Analysis Insights
  ai_analysis?: {
    insights: string[];
    suggestions: string[];
    riskFactors: string[];
    recommendations: Array<{
      action: string;
      reason: string;
    }>;
    groupViewSuggestion?: {
      suggested: boolean;
      reason: string;
    };
    disclaimer: string;
  };
  
  // Additional Metadata
  report_metadata: {
    generated_at: string;
    data_sources: string[];
    completeness_score: number;
    confidence_level: string;
  };
}

interface ReportGenerationOptions {
  include_risk_analysis?: boolean;
  include_officer_details?: boolean;
  include_ai_insights?: boolean;
  include_financial_data?: boolean;
  detailed_officer_history?: boolean;
  format?: 'comprehensive' | 'summary' | 'executive';
}

export class CompanyReportService {
  constructor() {
    // AI SDK is configured globally via environment variables
  }
  
  /**
   * Aggregate comprehensive company data for report generation
   */
  async aggregateCompanyData(
    companyNumber: string,
    options: ReportGenerationOptions = {}
  ): Promise<CompanyReportData> {
    const defaultOptions: ReportGenerationOptions = {
      include_risk_analysis: true,
      include_officer_details: true,
      include_ai_insights: true,
      include_financial_data: true,
      detailed_officer_history: false,
      format: 'comprehensive',
    };
    
    const reportOptions = { ...defaultOptions, ...options };
    
    try {
      // Fetch company profile data
      const companyResponse = await fetch(`${process.env.NEXT_PUBLIC_APP_URL}/api/company/${companyNumber}`);
      const companyData = await companyResponse.json();
      
      // Initialize report data structure
      const reportData: CompanyReportData = {
        company: {
          number: companyData.company_number,
          name: companyData.company_name,
          status: companyData.company_status,
          incorporation_date: companyData.incorporation_date,
          company_type: companyData.company_type,
          registered_office_address: companyData.registered_office_address,
          sic_codes: companyData.sic_codes || [],
          last_synced: companyData.last_synced,
        },
        officers: [],
        report_metadata: {
          generated_at: new Date().toISOString(),
          data_sources: ['Companies House API', 'BRITS-AI Risk Engine'],
          completeness_score: 0,
          confidence_level: 'High',
        },
      };
      
      // Add financial and compliance data
      if (reportOptions.include_financial_data) {
        reportData.accounts = companyData.accounts;
        reportData.returns = companyData.returns;
        reportData.report_metadata.data_sources.push('Companies House Filing Records');
      }
      
      // Fetch and include risk assessment
      if (reportOptions.include_risk_analysis) {
        try {
          const riskResponse = await fetch(`${process.env.NEXT_PUBLIC_APP_URL}/api/company/${companyNumber}/risk`);
          if (riskResponse.ok) {
            reportData.risk_assessment = await riskResponse.json();
            reportData.report_metadata.data_sources.push('AI Risk Analysis Engine');
          }
        } catch (error) {
          console.warn('Risk assessment data unavailable:', error);
        }
      }
      
      // Fetch and include officer details
      if (reportOptions.include_officer_details) {
        try {
          const officersResponse = await fetch(`${process.env.NEXT_PUBLIC_APP_URL}/api/company/${companyNumber}/officers`);
          if (officersResponse.ok) {
            const officersData = await officersResponse.json();
            reportData.officers = officersData.officers || [];
            
            // Enhance officer data with risk scores and appointments history
            if (reportOptions.detailed_officer_history) {
              for (const officer of reportData.officers) {
                try {
                  // Fetch individual officer appointments history
                  const appointmentsResponse = await fetch(`${process.env.NEXT_PUBLIC_APP_URL}/api/officer/${officer.officer_id}/appointments`);
                  if (appointmentsResponse.ok) {
                    const appointmentsData = await appointmentsResponse.json();
                    officer.appointments_history = appointmentsData.appointments || [];
                  }
                } catch (error) {
                  console.warn(`Officer appointments data unavailable for ${officer.officer_id}:`, error);
                }
              }
            }
            
            reportData.report_metadata.data_sources.push('Officer Registry Data');
          }
        } catch (error) {
          console.warn('Officers data unavailable:', error);
        }
      }
      
      // Generate AI insights for the report
      if (reportOptions.include_ai_insights) {
        try {
          const aiAnalysis = await this.generateReportInsights(reportData, reportOptions);
          reportData.ai_analysis = aiAnalysis;
          reportData.report_metadata.data_sources.push('AI Business Analysis Engine');
        } catch (error) {
          console.warn('AI analysis unavailable:', error);
        }
      }
      
      // Calculate data completeness score
      reportData.report_metadata.completeness_score = this.calculateCompletenessScore(reportData);
      
      return reportData;
      
    } catch (error) {
      console.error('Error aggregating company data:', error);
      throw new Error(`Failed to aggregate company data: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }
  
  /**
   * Generate AI-powered insights specifically for business analyst reports
   */
  private async generateReportInsights(
    reportData: CompanyReportData,
    _options: ReportGenerationOptions
  ): Promise<CompanyReportData['ai_analysis']> {
    const prompt = `You are a senior business analyst generating comprehensive insights for a company report. Analyze the following company data and provide detailed business analysis insights:

Company: ${reportData.company.name} (${reportData.company.number})
Status: ${reportData.company.status}
Industry: ${reportData.company.sic_codes.join(', ')}
Officers: ${reportData.officers.length} listed
Risk Level: ${reportData.risk_assessment?.risk_level || 'Unknown'}
Risk Score: ${reportData.risk_assessment?.risk_score || 'N/A'}%

Provide analysis in the following format:
1. Key Business Insights (strategic observations about the company)
2. Risk Analysis Summary (business risk factors and implications)
3. Operational Recommendations (actionable advice for stakeholders)
4. Compliance & Regulatory Observations
5. Market Position Assessment
6. Due Diligence Considerations

Focus on business-critical information that would be valuable for investors, partners, or compliance officers.`;

    try {
      const response = await generateText({
        model: openai(process.env.OPENAI_MODEL || "gpt-4o-mini"),
        system: 'You are an expert business analyst providing comprehensive company analysis for professional reports. Focus on actionable insights and business implications.',
        prompt: prompt,
        temperature: 0.3,
      });
      
      const content = response.text || '';
      
      // Parse the structured response (simplified parsing)
      const sections = content.split(/\d+\.\s+/).filter(Boolean);
      
      return {
        insights: this.extractListItems(sections[0] || ''),
        riskFactors: this.extractListItems(sections[1] || ''),
        recommendations: this.extractRecommendations(sections[2] || ''),
        suggestions: this.extractListItems(sections[3] || ''),
        groupViewSuggestion: {
          suggested: reportData.officers.length > 5,
          reason: reportData.officers.length > 5 
            ? 'Company has multiple officers - network analysis recommended for comprehensive due diligence'
            : 'Limited officer structure - individual analysis sufficient',
        },
        disclaimer: 'This analysis is generated using AI and should be verified with official documentation and professional due diligence processes. Information is based on publicly available data and may not reflect real-time changes.',
      };
      
    } catch (error) {
      console.error('Error generating AI insights:', error);
      // Return fallback analysis
      return {
        insights: ['Analysis unavailable - please review company data manually'],
        suggestions: ['Verify all information with official sources'],
        riskFactors: reportData.risk_assessment?.risk_factors || [],
        recommendations: [
          {
            action: 'Conduct manual review',
            reason: 'AI analysis temporarily unavailable',
          },
        ],
        disclaimer: 'AI analysis unavailable. Please conduct manual review of all company information.',
      };
    }
  }
  
  /**
   * Extract list items from AI response text
   */
  private extractListItems(text: string): string[] {
    const lines = text.split('\n')
      .map(line => line.trim())
      .filter(line => line.startsWith('-') || line.startsWith('•') || line.match(/^\d+\./))
      .map(line => line.replace(/^[-•]\s*/, '').replace(/^\d+\.\s*/, ''));
    
    return lines.length > 0 ? lines : [text.trim()];
  }
  
  /**
   * Extract structured recommendations from AI response
   */
  private extractRecommendations(text: string): Array<{ action: string; reason: string }> {
    const lines = this.extractListItems(text);
    
    return lines.map(line => {
      const parts = line.split(':');
      if (parts.length >= 2) {
        return {
          action: parts[0].trim(),
          reason: parts.slice(1).join(':').trim(),
        };
      }
      return {
        action: line,
        reason: 'Review recommended based on analysis',
      };
    });
  }
  
  /**
   * Calculate data completeness score for the report
   */
  private calculateCompletenessScore(reportData: CompanyReportData): number {
    let score = 0;
    let maxScore = 0;
    
    // Basic company info (30 points)
    maxScore += 30;
    if (reportData.company.name) score += 10;
    if (reportData.company.incorporation_date) score += 10;
    if (reportData.company.registered_office_address.address_line_1) score += 10;
    
    // Financial data (25 points)
    maxScore += 25;
    if (reportData.accounts) score += 15;
    if (reportData.returns) score += 10;
    
    // Risk assessment (25 points)
    maxScore += 25;
    if (reportData.risk_assessment) {
      score += 15;
      if (reportData.risk_assessment.risk_factors.length > 0) score += 5;
      if (reportData.risk_assessment.ai_summary) score += 5;
    }
    
    // Officer data (20 points)
    maxScore += 20;
    if (reportData.officers.length > 0) {
      score += 10;
      const detailedOfficers = reportData.officers.filter(o => o.appointed_on && o.nationality);
      score += Math.min(detailedOfficers.length * 2, 10);
    }
    
    return Math.round((score / maxScore) * 100);
  }
  
  /**
   * Generate report summary for executive overview
   */
  generateExecutiveSummary(reportData: CompanyReportData): string {
    const company = reportData.company;
    const riskLevel = reportData.risk_assessment?.risk_level || 'Unknown';
    const officerCount = reportData.officers.length;
    const isCompliant = !reportData.accounts?.overdue && !reportData.returns?.overdue;
    
    return `Executive Summary: ${company.name} is a ${company.company_type} incorporated on ${new Date(company.incorporation_date).toLocaleDateString()} with ${riskLevel.toLowerCase()} risk profile. The company currently has ${officerCount} officers and maintains ${isCompliant ? 'compliant' : 'non-compliant'} filing status. ${reportData.ai_analysis?.insights[0] || 'Additional analysis available in detailed report.'}`;
  }
}

// Export singleton instance
export const reportService = new CompanyReportService();