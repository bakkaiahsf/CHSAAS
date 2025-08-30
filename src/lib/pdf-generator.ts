import jsPDF from 'jspdf';
// import html2canvas from 'html2canvas'; // Reserved for future chart rendering

interface CompanyReportData {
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
  risk_assessment?: {
    risk_score: number;
    risk_level: 'Low' | 'Medium' | 'High';
    ai_summary: string;
    risk_factors: string[];
    industry_comparison: string;
    data_sources: string[];
    last_updated: string;
  };
  officers: Array<{
    officer_id: string;
    name: string;
    officer_role: string;
    nationality?: string;
    appointed_on?: string;
    resigned_on?: string;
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
  report_metadata: {
    generated_at: string;
    data_sources: string[];
    completeness_score: number;
    confidence_level: string;
  };
}

interface PDFGenerationOptions {
  format?: 'comprehensive' | 'executive' | 'summary';
  includeCharts?: boolean;
  includeLogos?: boolean;
  pageOrientation?: 'portrait' | 'landscape';
  fontSize?: 'small' | 'medium' | 'large';
}

export class PDFReportGenerator {
  private pdf: jsPDF;
  private pageWidth: number;
  private pageHeight: number;
  private margin: number = 20;
  private currentY: number = 20;
  private lineHeight: number = 7;
  
  constructor(options: PDFGenerationOptions = {}) {
    this.pdf = new jsPDF({
      orientation: options.pageOrientation || 'portrait',
      unit: 'mm',
      format: 'a4',
    });
    
    this.pageWidth = this.pdf.internal.pageSize.getWidth();
    this.pageHeight = this.pdf.internal.pageSize.getHeight();
  }
  
  /**
   * Generate comprehensive company report PDF
   */
  async generateCompanyReportPDF(reportData: CompanyReportData, _pdfOptions: PDFGenerationOptions = {}): Promise<ArrayBuffer> {
    try {
      // Add header with company branding
      this.addReportHeader(reportData);
      
      // Add executive summary
      this.addExecutiveSummary(reportData);
      
      // Add company overview section
      this.addCompanyOverview(reportData);
      
      // Add risk analysis section
      if (reportData.risk_assessment) {
        this.addRiskAnalysisSection(reportData.risk_assessment);
      }
      
      // Add officers and directors section
      if (reportData.officers && reportData.officers.length > 0) {
        this.addOfficersSection(reportData.officers);
      }
      
      // Add AI insights section
      if (reportData.ai_analysis) {
        this.addAIInsightsSection(reportData.ai_analysis);
      }
      
      // Add financial and compliance section
      this.addFinancialSection(reportData);
      
      // Add footer with disclaimers
      this.addReportFooter(reportData);
      
      return this.pdf.output('arraybuffer') as ArrayBuffer;
      
    } catch (error) {
      console.error('Error generating PDF report:', error);
      throw new Error(`PDF generation failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }
  
  /**
   * Add professional report header
   */
  private addReportHeader(reportData: CompanyReportData): void {
    // Company logo placeholder (can be customized with actual logo)
    this.pdf.setFillColor(59, 130, 246); // Blue color
    this.pdf.rect(this.margin, 10, 40, 20, 'F');
    
    // BRITS-AI logo text
    this.pdf.setTextColor(255, 255, 255);
    this.pdf.setFontSize(14);
    this.pdf.setFont('helvetica', 'bold');
    this.pdf.text('BRITS-AI', this.margin + 5, 22);
    
    // Report title
    this.pdf.setTextColor(0, 0, 0);
    this.pdf.setFontSize(22);
    this.pdf.setFont('helvetica', 'bold');
    this.pdf.text('COMPANY ANALYSIS REPORT', this.margin + 50, 20);
    
    // Company name
    this.pdf.setFontSize(16);
    this.pdf.setFont('helvetica', 'normal');
    this.pdf.text(reportData.company.name, this.margin + 50, 28);
    
    // Report metadata
    this.pdf.setFontSize(10);
    this.pdf.setTextColor(102, 102, 102);
    const reportDate = new Date(reportData.report_metadata.generated_at).toLocaleDateString('en-GB');
    this.pdf.text(`Generated: ${reportDate}`, this.pageWidth - 60, 20);
    this.pdf.text(`Company #: ${reportData.company.number}`, this.pageWidth - 60, 26);
    
    // Add separator line
    this.pdf.setDrawColor(200, 200, 200);
    this.pdf.line(this.margin, 35, this.pageWidth - this.margin, 35);
    
    this.currentY = 45;
  }
  
  /**
   * Add executive summary section
   */
  private addExecutiveSummary(reportData: CompanyReportData): void {
    this.addSectionTitle('Executive Summary');
    
    const summary = this.generateExecutiveSummaryText(reportData);
    this.addParagraph(summary);
    
    // Add key metrics box
    this.addKeyMetricsBox(reportData);
    
    this.addSpacing(10);
  }
  
  /**
   * Add company overview section
   */
  private addCompanyOverview(reportData: CompanyReportData): void {
    this.addSectionTitle('Company Overview');
    
    // Basic company information
    this.addSubsectionTitle('Company Details');
    
    const companyInfo = [
      `Company Name: ${reportData.company.name}`,
      `Company Number: ${reportData.company.number}`,
      `Status: ${reportData.company.status}`,
      `Company Type: ${reportData.company.company_type}`,
      `Incorporation Date: ${new Date(reportData.company.incorporation_date).toLocaleDateString('en-GB')}`,
    ];
    
    companyInfo.forEach(info => {
      this.addBulletPoint(info);
    });
    
    // Registered address
    this.addSubsectionTitle('Registered Address');
    const address = reportData.company.registered_office_address;
    const fullAddress = [
      address.address_line_1,
      address.locality,
      address.postal_code,
    ].filter(Boolean).join(', ');
    this.addParagraph(fullAddress);
    
    // SIC codes
    if (reportData.company.sic_codes && reportData.company.sic_codes.length > 0) {
      this.addSubsectionTitle('Business Activities (SIC Codes)');
      this.addParagraph(reportData.company.sic_codes.join(', '));
    }
    
    this.addSpacing(10);
  }
  
  /**
   * Add risk analysis section
   */
  private addRiskAnalysisSection(riskAssessment: CompanyReportData['risk_assessment']): void {
    if (!riskAssessment) return;
    
    this.checkPageBreak(80);
    this.addSectionTitle('Risk Analysis');
    
    // Risk score with visual indicator
    this.addRiskScoreDisplay(riskAssessment);
    
    // AI summary
    this.addSubsectionTitle('Risk Assessment Summary');
    this.addParagraph(riskAssessment.ai_summary);
    
    // Risk factors
    if (riskAssessment.risk_factors && riskAssessment.risk_factors.length > 0) {
      this.addSubsectionTitle('Identified Risk Factors');
      riskAssessment.risk_factors.forEach((factor: string) => {
        this.addBulletPoint(factor);
      });
    }
    
    // Industry comparison
    if (riskAssessment.industry_comparison) {
      this.addSubsectionTitle('Industry Context');
      this.addParagraph(riskAssessment.industry_comparison);
    }
    
    this.addSpacing(10);
  }
  
  /**
   * Add officers and directors section
   */
  private addOfficersSection(officers: CompanyReportData['officers']): void {
    this.checkPageBreak(60);
    this.addSectionTitle('Officers & Directors');
    
    this.addParagraph(`Total Officers: ${officers.length}`);
    
    officers.slice(0, 10).forEach((officer: CompanyReportData['officers'][0], index: number) => { // Limit to first 10 officers
      this.checkPageBreak(25);
      
      this.pdf.setFontSize(11);
      this.pdf.setFont('helvetica', 'bold');
      this.pdf.text(`${index + 1}. ${officer.name}`, this.margin, this.currentY);
      this.currentY += this.lineHeight;
      
      this.pdf.setFontSize(9);
      this.pdf.setFont('helvetica', 'normal');
      
      const officerDetails = [
        `Role: ${officer.officer_role}`,
        officer.nationality ? `Nationality: ${officer.nationality}` : null,
        officer.appointed_on ? `Appointed: ${new Date(officer.appointed_on).toLocaleDateString('en-GB')}` : null,
        officer.risk_score !== undefined ? `Risk Score: ${officer.risk_score}%` : null,
      ].filter(Boolean);
      
      officerDetails.forEach(detail => {
        this.pdf.text(`  • ${detail}`, this.margin + 5, this.currentY);
        this.currentY += this.lineHeight - 1;
      });
      
      this.currentY += 3;
    });
    
    if (officers.length > 10) {
      this.addParagraph(`... and ${officers.length - 10} additional officers. Full details available in supplementary documentation.`);
    }
    
    this.addSpacing(10);
  }
  
  /**
   * Add AI insights section
   */
  private addAIInsightsSection(aiAnalysis: CompanyReportData['ai_analysis']): void {
    if (!aiAnalysis) return;
    
    this.checkPageBreak(60);
    this.addSectionTitle('AI-Generated Business Insights');
    
    // Key insights
    if (aiAnalysis.insights && aiAnalysis.insights.length > 0) {
      this.addSubsectionTitle('Key Business Insights');
      aiAnalysis.insights.slice(0, 5).forEach((insight: string) => {
        this.addBulletPoint(insight);
      });
    }
    
    // Recommendations
    if (aiAnalysis.recommendations && aiAnalysis.recommendations.length > 0) {
      this.addSubsectionTitle('Recommendations');
      aiAnalysis.recommendations.slice(0, 3).forEach((rec: { action: string; reason: string }) => {
        this.addBulletPoint(`${rec.action}: ${rec.reason}`);
      });
    }
    
    // Disclaimer
    this.addSubsectionTitle('AI Analysis Disclaimer');
    this.pdf.setFontSize(8);
    this.pdf.setTextColor(102, 102, 102);
    this.addParagraph(aiAnalysis.disclaimer || 'This analysis is AI-generated and should be verified with professional due diligence.');
    this.pdf.setTextColor(0, 0, 0);
    
    this.addSpacing(10);
  }
  
  /**
   * Add financial and compliance section
   */
  private addFinancialSection(reportData: CompanyReportData): void {
    this.checkPageBreak(50);
    this.addSectionTitle('Financial & Compliance Status');
    
    // Accounts information
    if (reportData.accounts) {
      this.addSubsectionTitle('Accounts Filing');
      const accounts = reportData.accounts;
      
      if (accounts.last_accounts) {
        this.addBulletPoint(`Last Filed: ${new Date(accounts.last_accounts.period_end_on).toLocaleDateString('en-GB')} (${accounts.last_accounts.type})`);
      }
      
      if (accounts.next_due) {
        const isOverdue = accounts.overdue;
        this.addBulletPoint(`Next Due: ${new Date(accounts.next_due).toLocaleDateString('en-GB')}${isOverdue ? ' (OVERDUE)' : ''}`);
      }
    }
    
    // Returns information
    if (reportData.returns) {
      this.addSubsectionTitle('Confirmation Statement');
      const returns = reportData.returns;
      
      if (returns.last_made_up_to) {
        this.addBulletPoint(`Last Made Up To: ${new Date(returns.last_made_up_to).toLocaleDateString('en-GB')}`);
      }
      
      if (returns.next_due) {
        const isOverdue = returns.overdue;
        this.addBulletPoint(`Next Due: ${new Date(returns.next_due).toLocaleDateString('en-GB')}${isOverdue ? ' (OVERDUE)' : ''}`);
      }
    }
    
    this.addSpacing(10);
  }
  
  /**
   * Add report footer with disclaimers
   */
  private addReportFooter(reportData: CompanyReportData): void {
    // Move to new page for footer
    this.pdf.addPage();
    this.currentY = this.margin;
    
    this.addSectionTitle('Data Sources & Disclaimers');
    
    this.addSubsectionTitle('Data Sources');
    reportData.report_metadata.data_sources.forEach((source: string) => {
      this.addBulletPoint(source);
    });
    
    this.addSubsectionTitle('Report Completeness');
    this.addParagraph(`Data Completeness Score: ${reportData.report_metadata.completeness_score}%`);
    this.addParagraph(`Confidence Level: ${reportData.report_metadata.confidence_level}`);
    
    this.addSubsectionTitle('Legal Disclaimer');
    const disclaimer = `This report is generated using publicly available data and AI analysis tools. The information contained herein is provided for informational purposes only and should not be construed as financial, legal, or investment advice. Users should conduct their own due diligence and consult with appropriate professionals before making any business decisions based on this information. BRITS-AI disclaims all warranties and shall not be liable for any damages arising from the use of this report.`;
    
    this.pdf.setFontSize(8);
    this.pdf.setTextColor(102, 102, 102);
    this.addParagraph(disclaimer);
    
    // Add footer with page numbers and generation info
    const pageCount = this.pdf.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
      this.pdf.setPage(i);
      this.pdf.setFontSize(8);
      this.pdf.setTextColor(102, 102, 102);
      this.pdf.text(
        `Page ${i} of ${pageCount} | Generated by BRITS-AI | ${new Date().toLocaleDateString('en-GB')}`,
        this.margin,
        this.pageHeight - 10
      );
    }
  }
  
  /**
   * Helper methods for PDF formatting
   */
  private addSectionTitle(title: string): void {
    this.checkPageBreak(20);
    this.pdf.setFontSize(16);
    this.pdf.setFont('helvetica', 'bold');
    this.pdf.setTextColor(59, 130, 246); // Blue color
    this.pdf.text(title, this.margin, this.currentY);
    this.currentY += this.lineHeight + 5;
    this.pdf.setTextColor(0, 0, 0);
  }
  
  private addSubsectionTitle(title: string): void {
    this.checkPageBreak(15);
    this.pdf.setFontSize(12);
    this.pdf.setFont('helvetica', 'bold');
    this.pdf.text(title, this.margin, this.currentY);
    this.currentY += this.lineHeight + 2;
  }
  
  private addParagraph(text: string): void {
    this.pdf.setFontSize(10);
    this.pdf.setFont('helvetica', 'normal');
    
    const maxWidth = this.pageWidth - (this.margin * 2);
    const lines = this.pdf.splitTextToSize(text, maxWidth);
    
    lines.forEach((line: string) => {
      this.checkPageBreak(10);
      this.pdf.text(line, this.margin, this.currentY);
      this.currentY += this.lineHeight;
    });
    
    this.currentY += 3;
  }
  
  private addBulletPoint(text: string): void {
    this.pdf.setFontSize(10);
    this.pdf.setFont('helvetica', 'normal');
    
    const maxWidth = this.pageWidth - (this.margin * 2) - 10;
    const lines = this.pdf.splitTextToSize(text, maxWidth);
    
    this.checkPageBreak(10);
    this.pdf.text('•', this.margin + 2, this.currentY);
    
    lines.forEach((line: string, index: number) => {
      if (index > 0) this.checkPageBreak(8);
      this.pdf.text(line, this.margin + 8, this.currentY);
      this.currentY += this.lineHeight;
    });
    
    this.currentY += 1;
  }
  
  private addSpacing(amount: number): void {
    this.currentY += amount;
  }
  
  private checkPageBreak(requiredSpace: number): void {
    if (this.currentY + requiredSpace > this.pageHeight - 30) {
      this.pdf.addPage();
      this.currentY = this.margin;
    }
  }
  
  private addKeyMetricsBox(reportData: CompanyReportData): void {
    this.checkPageBreak(40);
    
    // Draw box
    this.pdf.setDrawColor(200, 200, 200);
    this.pdf.setFillColor(248, 249, 250);
    this.pdf.rect(this.margin, this.currentY, this.pageWidth - (this.margin * 2), 35, 'FD');
    
    const startY = this.currentY + 8;
    const colWidth = (this.pageWidth - (this.margin * 2)) / 4;
    
    // Risk Score
    this.pdf.setFontSize(8);
    this.pdf.setTextColor(102, 102, 102);
    this.pdf.text('RISK LEVEL', this.margin + 5, startY);
    
    this.pdf.setFontSize(14);
    this.pdf.setFont('helvetica', 'bold');
    const riskLevel = reportData.risk_assessment?.risk_level || 'Unknown';
    const riskColor = riskLevel === 'Low' ? [34, 197, 94] : riskLevel === 'Medium' ? [251, 191, 36] : [239, 68, 68];
    this.pdf.setTextColor(riskColor[0], riskColor[1], riskColor[2]);
    this.pdf.text(riskLevel, this.margin + 5, startY + 8);
    
    // Officers Count
    this.pdf.setTextColor(102, 102, 102);
    this.pdf.setFontSize(8);
    this.pdf.text('OFFICERS', this.margin + 5 + colWidth, startY);
    
    this.pdf.setTextColor(0, 0, 0);
    this.pdf.setFontSize(14);
    this.pdf.text(reportData.officers.length.toString(), this.margin + 5 + colWidth, startY + 8);
    
    // Company Status
    this.pdf.setTextColor(102, 102, 102);
    this.pdf.setFontSize(8);
    this.pdf.text('STATUS', this.margin + 5 + (colWidth * 2), startY);
    
    this.pdf.setTextColor(0, 0, 0);
    this.pdf.setFontSize(14);
    this.pdf.text(reportData.company.status, this.margin + 5 + (colWidth * 2), startY + 8);
    
    // Completeness Score
    this.pdf.setTextColor(102, 102, 102);
    this.pdf.setFontSize(8);
    this.pdf.text('DATA QUALITY', this.margin + 5 + (colWidth * 3), startY);
    
    this.pdf.setTextColor(0, 0, 0);
    this.pdf.setFontSize(14);
    this.pdf.text(`${reportData.report_metadata.completeness_score}%`, this.margin + 5 + (colWidth * 3), startY + 8);
    
    this.currentY += 40;
    this.pdf.setTextColor(0, 0, 0);
    this.pdf.setFont('helvetica', 'normal');
  }
  
  private addRiskScoreDisplay(riskAssessment: CompanyReportData['risk_assessment']): void {
    if (!riskAssessment) return;
    
    this.checkPageBreak(25);
    
    // Draw risk score gauge
    const centerX = this.margin + 30;
    const centerY = this.currentY + 15;
    const radius = 12;
    
    // Background circle
    this.pdf.setDrawColor(200, 200, 200);
    this.pdf.setFillColor(248, 249, 250);
    this.pdf.circle(centerX, centerY, radius, 'FD');
    
    // Risk score arc (simplified)
    const riskScore = riskAssessment.risk_score || 0;
    const riskLevel = riskAssessment.risk_level || 'Unknown';
    
    // Risk score text
    this.pdf.setFontSize(12);
    this.pdf.setFont('helvetica', 'bold');
    const riskColor = riskLevel === 'Low' ? [34, 197, 94] : riskLevel === 'Medium' ? [251, 191, 36] : [239, 68, 68];
    this.pdf.setTextColor(riskColor[0], riskColor[1], riskColor[2]);
    this.pdf.text(`${riskScore}%`, centerX - 8, centerY + 2);
    
    // Risk level label
    this.pdf.setFontSize(10);
    this.pdf.setTextColor(0, 0, 0);
    this.pdf.setFont('helvetica', 'normal');
    this.pdf.text(`Overall Risk Score: ${riskLevel}`, this.margin + 60, centerY);
    
    this.currentY += 30;
  }
  
  private generateExecutiveSummaryText(reportData: CompanyReportData): string {
    const company = reportData.company;
    const riskLevel = reportData.risk_assessment?.risk_level || 'Unknown';
    const officerCount = reportData.officers.length;
    const incorporationYear = new Date(company.incorporation_date).getFullYear();
    const isCompliant = !reportData.accounts?.overdue && !reportData.returns?.overdue;
    
    return `${company.name} is a ${company.company_type.toLowerCase()} incorporated in ${incorporationYear} and currently maintains ${company.status.toLowerCase()} status. The company operates with ${officerCount} registered officers and demonstrates a ${riskLevel.toLowerCase()} risk profile based on our comprehensive analysis. Filing compliance is ${isCompliant ? 'up to date' : 'showing overdue items that require attention'}. This report provides detailed analysis of corporate structure, risk factors, and business insights to support informed decision-making and due diligence processes.`;
  }
}

// Export singleton instance
export const pdfGenerator = new PDFReportGenerator();