import { NextRequest, NextResponse } from 'next/server';
import { reportService } from '@/lib/report-service';
import { pdfGenerator } from '@/lib/pdf-generator';
import { auth } from '@/lib/auth';
import { headers } from 'next/headers';

interface ReportRequestBody {
  format?: 'pdf' | 'json';
  reportType?: 'comprehensive' | 'executive' | 'summary';
  includeRiskAnalysis?: boolean;
  includeOfficerDetails?: boolean;
  includeAIInsights?: boolean;
  includeFinancialData?: boolean;
  detailedOfficerHistory?: boolean;
}

export async function GET(
  request: NextRequest,
  { params }: { params: { companyNumber: string } }
) {
  try {
    // Check authentication  
    const session = await auth.api.getSession({
      headers: await headers()
    });
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const format = searchParams.get('format') || 'json';
    const reportType = searchParams.get('type') || 'comprehensive';

    const companyNumber = params.companyNumber;

    // Validate company number format
    if (!companyNumber || typeof companyNumber !== 'string') {
      return NextResponse.json(
        { error: 'Invalid company number provided' },
        { status: 400 }
      );
    }

    // Configure report options based on query parameters
    const reportOptions = {
      include_risk_analysis: searchParams.get('includeRisk') !== 'false',
      include_officer_details: searchParams.get('includeOfficers') !== 'false',
      include_ai_insights: searchParams.get('includeAI') !== 'false',
      include_financial_data: searchParams.get('includeFinancial') !== 'false',
      detailed_officer_history: searchParams.get('detailedHistory') === 'true',
      format: reportType as 'comprehensive' | 'summary' | 'executive',
    };

    // Aggregate company data for report
    console.log(`Generating ${reportType} report for company ${companyNumber}`);
    const reportData = await reportService.aggregateCompanyData(companyNumber, reportOptions);

    // Return data based on requested format
    switch (format) {
      case 'pdf':
        // Generate PDF report
        const pdfBuffer = await pdfGenerator.generateCompanyReportPDF(reportData, {
          format: reportType as 'comprehensive' | 'executive' | 'summary',
        });

        // Set appropriate headers for PDF download
        const headers = new Headers({
          'Content-Type': 'application/pdf',
          'Content-Disposition': `attachment; filename="${reportData.company.name}_Report_${new Date().toISOString().split('T')[0]}.pdf"`,
          'Content-Length': pdfBuffer.byteLength.toString(),
        });

        return new NextResponse(pdfBuffer, { headers });

      case 'json':
      default:
        return NextResponse.json({
          success: true,
          data: reportData,
          metadata: {
            generated_at: new Date().toISOString(),
            report_type: reportType,
            format: format,
            company_number: companyNumber,
            options: reportOptions,
          },
        });
    }

  } catch (error) {
    console.error('Error generating company report:', error);
    
    // Handle specific error types
    if (error instanceof Error) {
      if (error.message.includes('Company not found')) {
        return NextResponse.json(
          { error: 'Company not found' },
          { status: 404 }
        );
      }
      
      if (error.message.includes('Rate limit')) {
        return NextResponse.json(
          { error: 'API rate limit exceeded. Please try again later.' },
          { status: 429 }
        );
      }
    }

    return NextResponse.json(
      { 
        error: 'Failed to generate company report',
        details: error instanceof Error ? error.message : 'Unknown error occurred'
      },
      { status: 500 }
    );
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: { companyNumber: string } }
) {
  try {
    // Check authentication  
    const session = await auth.api.getSession({
      headers: await headers()
    });
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const companyNumber = params.companyNumber;
    const body: ReportRequestBody = await request.json();

    // Validate company number
    if (!companyNumber || typeof companyNumber !== 'string') {
      return NextResponse.json(
        { error: 'Invalid company number provided' },
        { status: 400 }
      );
    }

    // Configure report options from request body
    const reportOptions = {
      include_risk_analysis: body.includeRiskAnalysis !== false,
      include_officer_details: body.includeOfficerDetails !== false,
      include_ai_insights: body.includeAIInsights !== false,
      include_financial_data: body.includeFinancialData !== false,
      detailed_officer_history: body.detailedOfficerHistory === true,
      format: body.reportType || 'comprehensive' as 'comprehensive' | 'summary' | 'executive',
    };

    console.log(`Generating custom report for company ${companyNumber} with options:`, reportOptions);

    // Generate comprehensive report data
    const reportData = await reportService.aggregateCompanyData(companyNumber, reportOptions);

    // Handle different output formats
    switch (body.format) {
      case 'pdf':
        const pdfBuffer = await pdfGenerator.generateCompanyReportPDF(reportData, {
          format: body.reportType || 'comprehensive',
        });

        const headers = new Headers({
          'Content-Type': 'application/pdf',
          'Content-Disposition': `attachment; filename="${reportData.company.name}_Custom_Report_${new Date().toISOString().split('T')[0]}.pdf"`,
        });

        return new NextResponse(pdfBuffer, { headers });

      case 'json':
      default:
        return NextResponse.json({
          success: true,
          data: reportData,
          metadata: {
            generated_at: new Date().toISOString(),
            report_type: body.reportType || 'comprehensive',
            custom_options: reportOptions,
            company_number: companyNumber,
            user_id: session.user.id,
          },
        });
    }

  } catch (error) {
    console.error('Error generating custom company report:', error);
    
    return NextResponse.json(
      { 
        error: 'Failed to generate custom company report',
        details: error instanceof Error ? error.message : 'Unknown error occurred'
      },
      { status: 500 }
    );
  }
}

// Additional endpoint for report preview/metadata
export async function HEAD(
  request: NextRequest,
  { params }: { params: { companyNumber: string } }
) {
  try {
    const session = await auth.api.getSession({
      headers: await headers()
    });
    if (!session) {
      return new NextResponse(null, { status: 401 });
    }

    const companyNumber = params.companyNumber;

    // Quick validation to check if company exists
    const response = await fetch(`${process.env.NEXT_PUBLIC_APP_URL}/api/company/${companyNumber}`);
    
    if (!response.ok) {
      return new NextResponse(null, { status: 404 });
    }

    const companyData = await response.json();

    // Return metadata headers
    return new NextResponse(null, {
      headers: {
        'X-Company-Name': encodeURIComponent(companyData.company_name || ''),
        'X-Company-Status': companyData.company_status || '',
        'X-Report-Available': 'true',
        'X-Estimated-Size': '500KB', // Rough estimate
        'X-Generation-Time': '5-15 seconds', // Rough estimate
      },
    });

  } catch (error) {
    console.error('Error checking report availability:', error);
    return new NextResponse(null, { status: 500 });
  }
}