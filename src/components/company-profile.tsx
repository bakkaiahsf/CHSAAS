"use client";

import { useState, useCallback } from "react";
import { useSession } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import DirectorDetails from "@/components/director-details";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  Building2,
  Search,
  AlertCircle,
  CheckCircle,
  Users,
  FileText,
  Shield,
  AlertTriangle,
  TrendingUp,
  Calendar,
  MapPin,
  ExternalLink,
  Loader2,
  Eye,
  BarChart3,
  Zap,
  Download,
} from "lucide-react";

interface CompanySearchResult {
  company_number: string;
  title: string;
  company_status?: string;
  address?: {
    address_line_1?: string;
    locality?: string;
    postal_code?: string;
  };
  company_type?: string;
  date_of_creation?: string;
  description?: string;
}

interface SearchResponse {
  query: string;
  results: CompanySearchResult[];
  total_results: number;
}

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

interface RiskAssessment {
  company_number: string;
  risk_score: number;
  risk_level: 'Low' | 'Medium' | 'High';
  ai_summary: string;
  risk_factors: string[];
  industry_comparison: string;
  data_sources: string[];
  last_updated: string;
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
  disclaimer: string;
}

export default function CompanyProfile() {
  const { data: session } = useSession();
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<CompanySearchResult[]>([]);
  const [selectedCompany, setSelectedCompany] = useState<CompanyProfile | null>(null);
  const [riskAssessment, setRiskAssessment] = useState<RiskAssessment | null>(null);
  const [aiAnalysis, setAiAnalysis] = useState<AIAnalysis | null>(null);
  const [isSearching, setIsSearching] = useState(false);
  const [isLoadingProfile, setIsLoadingProfile] = useState(false);
  const [isLoadingRisk, setIsLoadingRisk] = useState(false);
  const [isLoadingAnalysis, setIsLoadingAnalysis] = useState(false);
  const [searchError, setSearchError] = useState("");
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("overview");
  const [isGeneratingReport, setIsGeneratingReport] = useState(false);

  const handleSearch = useCallback(async () => {
    if (!searchQuery.trim() || !session) return;

    setIsSearching(true);
    setSearchError("");
    
    try {
      const response = await fetch(`/api/search?q=${encodeURIComponent(searchQuery.trim())}`);
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Search failed');
      }
      
      const data: SearchResponse = await response.json();
      setSearchResults(data.results || []);
    } catch (error) {
      console.error('Search error:', error);
      setSearchError(error instanceof Error ? error.message : 'An error occurred during search');
    } finally {
      setIsSearching(false);
    }
  }, [searchQuery, session]);

  const handleDownloadReport = useCallback(async (companyNumber: string, format: 'pdf' | 'json' = 'pdf') => {
    if (!session) return;

    setIsGeneratingReport(true);
    
    try {
      const params = new URLSearchParams({
        format: format,
        type: 'comprehensive',
        includeRisk: 'true',
        includeOfficers: 'true',
        includeAI: 'true',
        includeFinancial: 'true',
      });

      const response = await fetch(`/api/company/${companyNumber}/report?${params}`, {
        method: 'GET',
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: 'Failed to generate report' }));
        throw new Error(errorData.error || 'Report generation failed');
      }

      if (format === 'pdf') {
        // Handle PDF download
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        
        // Get filename from response headers or use default
        const contentDisposition = response.headers.get('Content-Disposition');
        let filename = `Company_Report_${companyNumber}_${new Date().toISOString().split('T')[0]}.pdf`;
        
        if (contentDisposition && contentDisposition.includes('filename=')) {
          const filenameMatch = contentDisposition.match(/filename[^;=\n]*=((['"]).*?\2|[^;\n]*)/);
          if (filenameMatch && filenameMatch[1]) {
            filename = filenameMatch[1].replace(/['"]/g, '');
          }
        }
        
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);
        
        console.log('PDF report downloaded successfully');
        
      } else {
        // Handle JSON download
        const data = await response.json();
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `Company_Data_${companyNumber}_${new Date().toISOString().split('T')[0]}.json`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);
        
        console.log('JSON report downloaded successfully');
      }

    } catch (error) {
      console.error('Error generating report:', error);
      // You might want to show a toast notification here
      alert(`Error generating report: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setIsGeneratingReport(false);
    }
  }, [session]);

  const handleSelectCompany = async (companyNumber: string) => {
    setIsLoadingProfile(true);
    setIsLoadingRisk(true);
    setIsLoadingAnalysis(true);
    setSelectedCompany(null);
    setRiskAssessment(null);
    setAiAnalysis(null);
    setIsProfileOpen(true);

    try {
      // Load company profile
      const profileResponse = await fetch(`/api/company/${companyNumber}`);
      if (profileResponse.ok) {
        const profileData: CompanyProfile = await profileResponse.json();
        setSelectedCompany(profileData);
      }
    } catch (error) {
      console.error('Error loading company profile:', error);
    } finally {
      setIsLoadingProfile(false);
    }

    try {
      // Load risk assessment
      const riskResponse = await fetch(`/api/company/${companyNumber}/risk`);
      if (riskResponse.ok) {
        const riskData: RiskAssessment = await riskResponse.json();
        setRiskAssessment(riskData);
      }
    } catch (error) {
      console.error('Error loading risk assessment:', error);
    } finally {
      setIsLoadingRisk(false);
    }

    try {
      // Load AI analysis
      const companyData = searchResults.find(c => c.company_number === companyNumber);
      if (companyData) {
        const analysisResponse = await fetch('/api/search/analyze', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ companyData }),
        });
        
        if (analysisResponse.ok) {
          const analysisData: AIAnalysis = await analysisResponse.json();
          setAiAnalysis(analysisData);
        }
      }
    } catch (error) {
      console.error('Error loading AI analysis:', error);
    } finally {
      setIsLoadingAnalysis(false);
    }
  };

  const getRiskColor = (riskLevel: string) => {
    switch (riskLevel) {
      case 'Low': return 'text-green-600';
      case 'Medium': return 'text-yellow-600';
      case 'High': return 'text-red-600';
      default: return 'text-gray-600';
    }
  };

  const getRiskBadgeVariant = (riskLevel: string) => {
    switch (riskLevel) {
      case 'Low': return 'bg-green-100 text-green-800 border-green-200';
      case 'Medium': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'High': return 'bg-red-100 text-red-800 border-red-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getStatusBadgeVariant = (status: string | undefined) => {
    if (!status) {
      return 'bg-gray-100 text-gray-800 border-gray-200';
    }
    const lowerStatus = status.toLowerCase();
    if (lowerStatus.includes('active')) {
      return 'bg-green-100 text-green-800 border-green-200';
    } else if (lowerStatus.includes('dissolved')) {
      return 'bg-red-100 text-red-800 border-red-200';
    } else {
      return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  if (!session) {
    return (
      <div className="flex justify-center items-center h-64">
        <p className="text-gray-600">Please sign in to access company profiles.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Search Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Search className="h-5 w-5" />
            Company Search
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4">
            <div className="flex-1">
              <Input
                placeholder="Search for companies by name or number..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
              />
            </div>
            <Button 
              onClick={handleSearch} 
              disabled={isSearching || !searchQuery.trim()}
              className="min-w-[100px]"
            >
              {isSearching ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                  Searching
                </>
              ) : (
                <>
                  <Search className="h-4 w-4 mr-2" />
                  Search
                </>
              )}
            </Button>
          </div>
          
          {searchError && (
            <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-md">
              <div className="flex items-center gap-2">
                <AlertCircle className="h-4 w-4 text-red-500" />
                <span className="text-red-700 text-sm">{searchError}</span>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Search Results */}
      {searchResults.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Search Results ({searchResults.length})</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {searchResults.map((company) => (
                <div
                  key={company.company_number}
                  className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  <div className="flex-1">
                    <div className="flex items-center gap-3">
                      <Building2 className="h-5 w-5 text-gray-500" />
                      <div>
                        <h3 className="font-semibold text-gray-900">{company.title}</h3>
                        <p className="text-sm text-gray-600">
                          {company.company_number} {company.company_type && `• ${company.company_type}`}
                        </p>
                        {company.address && (
                          <p className="text-sm text-gray-500">
                            {company.address.address_line_1}
                            {company.address.locality && `, ${company.address.locality}`}
                            {company.address.postal_code && ` ${company.address.postal_code}`}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Badge className={getStatusBadgeVariant(company.company_status)}>
                      {company.company_status || 'Unknown Status'}
                    </Badge>
                    <Sheet open={isProfileOpen} onOpenChange={setIsProfileOpen}>
                      <SheetTrigger asChild>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleSelectCompany(company.company_number)}
                          className="gap-2"
                        >
                          <Eye className="h-4 w-4" />
                          View Profile
                        </Button>
                      </SheetTrigger>
                      <SheetContent className="w-[800px] sm:max-w-[800px]">
                        <SheetHeader>
                          <div className="flex items-center justify-between">
                            <div>
                              <SheetTitle className="flex items-center gap-2">
                                <Building2 className="h-5 w-5" />
                                Company Profile
                              </SheetTitle>
                              <SheetDescription>
                                Comprehensive company information and risk analysis
                              </SheetDescription>
                            </div>
                            <div className="flex items-center gap-2">
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => selectedCompany && handleDownloadReport(selectedCompany.company_number, 'json')}
                                disabled={!selectedCompany || isGeneratingReport}
                                className="gap-2 border-blue-200 text-blue-700 hover:bg-blue-50 hover:border-blue-300"
                              >
                                <Download className="h-4 w-4" />
                                Raw Data
                              </Button>
                              <Button
                                variant="default"
                                size="sm"
                                onClick={() => selectedCompany && handleDownloadReport(selectedCompany.company_number, 'pdf')}
                                disabled={!selectedCompany || isGeneratingReport}
                                className="gap-2 bg-blue-600 hover:bg-blue-700 text-white shadow-md hover:shadow-lg transition-all duration-200 font-semibold"
                              >
                                {isGeneratingReport ? (
                                  <>
                                    <Loader2 className="h-4 w-4 animate-spin" />
                                    Generating PDF...
                                  </>
                                ) : (
                                  <>
                                    <Download className="h-4 w-4" />
                                    Download Complete PDF Report
                                  </>
                                )}
                              </Button>
                            </div>
                          </div>
                        </SheetHeader>

                        <div className="mt-6 h-[calc(100vh-120px)] overflow-y-auto">
                          {isLoadingProfile ? (
                            <div className="flex justify-center items-center h-32">
                              <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
                            </div>
                          ) : selectedCompany ? (
                            <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
                              <TabsList className="grid w-full grid-cols-4">
                                <TabsTrigger value="overview">Overview</TabsTrigger>
                                <TabsTrigger value="directors">Directors</TabsTrigger>
                                <TabsTrigger value="risk">Risk Analysis</TabsTrigger>
                                <TabsTrigger value="insights">AI Insights</TabsTrigger>
                              </TabsList>

                              <TabsContent value="overview" className="space-y-6">
                                {/* Company Header */}
                                <Card>
                                  <CardContent className="pt-6">
                                    <div className="flex items-start justify-between">
                                      <div>
                                        <h2 className="text-2xl font-bold text-gray-900">
                                          {selectedCompany.company_name}
                                        </h2>
                                        <p className="text-gray-600 mt-1">
                                          Company #{selectedCompany.company_number}
                                        </p>
                                      </div>
                                      <Badge className={getStatusBadgeVariant(selectedCompany.company_status)}>
                                        {selectedCompany.company_status}
                                      </Badge>
                                    </div>
                                  </CardContent>
                                </Card>

                                {/* Company Details */}
                                <Card>
                                  <CardHeader>
                                    <CardTitle>Company Information</CardTitle>
                                  </CardHeader>
                                  <CardContent className="grid grid-cols-2 gap-6">
                                    <div>
                                      <p className="text-sm text-gray-500 mb-1">Company Type</p>
                                      <p className="font-medium text-gray-900">{selectedCompany.company_type}</p>
                                    </div>
                                    <div>
                                      <p className="text-sm text-gray-500 mb-1">Incorporation Date</p>
                                      <div className="flex items-center gap-2">
                                        <Calendar className="h-4 w-4 text-gray-400" />
                                        <p className="font-medium text-gray-900">
                                          {new Date(selectedCompany.incorporation_date).toLocaleDateString()}
                                        </p>
                                      </div>
                                    </div>
                                    <div className="col-span-2">
                                      <p className="text-sm text-gray-500 mb-1">Registered Address</p>
                                      <div className="flex items-start gap-2">
                                        <MapPin className="h-4 w-4 text-gray-400 mt-1" />
                                        <p className="font-medium text-gray-900">
                                          {selectedCompany.registered_office_address.address_line_1}
                                          {selectedCompany.registered_office_address.locality && 
                                            `, ${selectedCompany.registered_office_address.locality}`}
                                          {selectedCompany.registered_office_address.postal_code && 
                                            ` ${selectedCompany.registered_office_address.postal_code}`}
                                        </p>
                                      </div>
                                    </div>
                                    {selectedCompany.sic_codes && selectedCompany.sic_codes.length > 0 && (
                                      <div className="col-span-2">
                                        <p className="text-sm text-gray-500 mb-2">SIC Codes</p>
                                        <div className="flex flex-wrap gap-2">
                                          {selectedCompany.sic_codes.map((code) => (
                                            <Badge key={code} variant="secondary" className="bg-gray-100 text-gray-700">
                                              {code}
                                            </Badge>
                                          ))}
                                        </div>
                                      </div>
                                    )}
                                  </CardContent>
                                </Card>

                                {/* Filing Information */}
                                {(selectedCompany.accounts || selectedCompany.returns) && (
                                  <Card>
                                    <CardHeader>
                                      <CardTitle className="flex items-center gap-2">
                                        <FileText className="h-5 w-5" />
                                        Filing Information
                                      </CardTitle>
                                    </CardHeader>
                                    <CardContent className="space-y-4">
                                      {selectedCompany.accounts && (
                                        <div>
                                          <h4 className="font-medium text-gray-900 mb-2">Accounts</h4>
                                          <div className="grid grid-cols-2 gap-4 text-sm">
                                            {selectedCompany.accounts.last_accounts && (
                                              <div>
                                                <p className="text-gray-500">Last Filed</p>
                                                <p className="font-medium">
                                                  {new Date(selectedCompany.accounts.last_accounts.period_end_on).toLocaleDateString()}
                                                  <span className="text-gray-500 ml-1">
                                                    ({selectedCompany.accounts.last_accounts.type})
                                                  </span>
                                                </p>
                                              </div>
                                            )}
                                            {selectedCompany.accounts.next_due && (
                                              <div>
                                                <p className="text-gray-500">Next Due</p>
                                                <div className="flex items-center gap-2">
                                                  <p className="font-medium">
                                                    {new Date(selectedCompany.accounts.next_due).toLocaleDateString()}
                                                  </p>
                                                  {selectedCompany.accounts.overdue && (
                                                    <Badge className="bg-red-100 text-red-800 border-red-200">
                                                      Overdue
                                                    </Badge>
                                                  )}
                                                </div>
                                              </div>
                                            )}
                                          </div>
                                        </div>
                                      )}
                                      {selectedCompany.returns && (
                                        <div>
                                          <h4 className="font-medium text-gray-900 mb-2">Returns</h4>
                                          <div className="grid grid-cols-2 gap-4 text-sm">
                                            {selectedCompany.returns.last_made_up_to && (
                                              <div>
                                                <p className="text-gray-500">Last Made Up To</p>
                                                <p className="font-medium">
                                                  {new Date(selectedCompany.returns.last_made_up_to).toLocaleDateString()}
                                                </p>
                                              </div>
                                            )}
                                            {selectedCompany.returns.next_due && (
                                              <div>
                                                <p className="text-gray-500">Next Due</p>
                                                <div className="flex items-center gap-2">
                                                  <p className="font-medium">
                                                    {new Date(selectedCompany.returns.next_due).toLocaleDateString()}
                                                  </p>
                                                  {selectedCompany.returns.overdue && (
                                                    <Badge className="bg-red-100 text-red-800 border-red-200">
                                                      Overdue
                                                    </Badge>
                                                  )}
                                                </div>
                                              </div>
                                            )}
                                          </div>
                                        </div>
                                      )}
                                    </CardContent>
                                  </Card>
                                )}

                                {/* External Links */}
                                <Card>
                                  <CardHeader>
                                    <CardTitle className="flex items-center gap-2">
                                      <ExternalLink className="h-5 w-5" />
                                      External Resources
                                    </CardTitle>
                                  </CardHeader>
                                  <CardContent>
                                    <Button
                                      variant="outline"
                                      className="w-full gap-2"
                                      onClick={() => window.open(selectedCompany.links.companies_house, '_blank')}
                                    >
                                      <ExternalLink className="h-4 w-4" />
                                      View on Companies House
                                    </Button>
                                  </CardContent>
                                </Card>
                              </TabsContent>

                              <TabsContent value="directors" className="space-y-6">
                                <DirectorDetails 
                                  companyNumber={selectedCompany.company_number}
                                  companyName={selectedCompany.company_name}
                                />
                              </TabsContent>

                              <TabsContent value="risk" className="space-y-6">
                                {isLoadingRisk ? (
                                  <div className="flex justify-center items-center h-32">
                                    <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
                                  </div>
                                ) : riskAssessment ? (
                                  <>
                                    {/* Risk Score */}
                                    <Card>
                                      <CardHeader>
                                        <CardTitle className="flex items-center gap-2">
                                          <Shield className="h-5 w-5" />
                                          Risk Assessment
                                        </CardTitle>
                                      </CardHeader>
                                      <CardContent>
                                        <div className="text-center space-y-4">
                                          <div>
                                            <div className={`text-4xl font-bold ${getRiskColor(riskAssessment.risk_level)}`}>
                                              {riskAssessment.risk_score}%
                                            </div>
                                            <Badge className={getRiskBadgeVariant(riskAssessment.risk_level)}>
                                              {riskAssessment.risk_level} Risk
                                            </Badge>
                                          </div>
                                          <div className="w-full bg-gray-200 rounded-full h-3">
                                            <div 
                                              className={`h-3 rounded-full ${
                                                riskAssessment.risk_level === 'Low' ? 'bg-green-500' :
                                                riskAssessment.risk_level === 'Medium' ? 'bg-yellow-500' : 'bg-red-500'
                                              }`}
                                              style={{width: `${Math.min(riskAssessment.risk_score, 100)}%`}}
                                            ></div>
                                          </div>
                                        </div>
                                      </CardContent>
                                    </Card>

                                    {/* AI Summary */}
                                    <Card>
                                      <CardHeader>
                                        <CardTitle>AI Risk Summary</CardTitle>
                                      </CardHeader>
                                      <CardContent>
                                        <p className="text-gray-700 leading-relaxed">{riskAssessment.ai_summary}</p>
                                      </CardContent>
                                    </Card>

                                    {/* Risk Factors */}
                                    {riskAssessment.risk_factors.length > 0 && (
                                      <Card>
                                        <CardHeader>
                                          <CardTitle className="flex items-center gap-2">
                                            <AlertTriangle className="h-5 w-5" />
                                            Risk Factors
                                          </CardTitle>
                                        </CardHeader>
                                        <CardContent>
                                          <ul className="space-y-2">
                                            {riskAssessment.risk_factors.map((factor, index) => (
                                              <li key={index} className="flex items-start gap-2">
                                                <AlertCircle className="h-4 w-4 text-amber-500 mt-0.5 flex-shrink-0" />
                                                <span className="text-gray-700">{factor}</span>
                                              </li>
                                            ))}
                                          </ul>
                                        </CardContent>
                                      </Card>
                                    )}

                                    {/* Industry Comparison */}
                                    <Card>
                                      <CardHeader>
                                        <CardTitle className="flex items-center gap-2">
                                          <BarChart3 className="h-5 w-5" />
                                          Industry Context
                                        </CardTitle>
                                      </CardHeader>
                                      <CardContent>
                                        <p className="text-gray-700">{riskAssessment.industry_comparison}</p>
                                      </CardContent>
                                    </Card>

                                    {/* Data Sources */}
                                    <Card>
                                      <CardHeader>
                                        <CardTitle>Data Sources</CardTitle>
                                      </CardHeader>
                                      <CardContent>
                                        <ul className="space-y-2">
                                          {riskAssessment.data_sources.map((source, index) => (
                                            <li key={index} className="flex items-center gap-2">
                                              <ExternalLink className="h-4 w-4 text-gray-400" />
                                              <span className="text-sm text-gray-600">{source}</span>
                                            </li>
                                          ))}
                                        </ul>
                                      </CardContent>
                                    </Card>
                                  </>
                                ) : (
                                  <Card>
                                    <CardContent className="text-center py-12">
                                      <AlertCircle className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                                      <p className="text-gray-500">Risk assessment not available</p>
                                    </CardContent>
                                  </Card>
                                )}
                              </TabsContent>

                              <TabsContent value="insights" className="space-y-6">
                                {isLoadingAnalysis ? (
                                  <div className="flex justify-center items-center h-32">
                                    <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
                                  </div>
                                ) : aiAnalysis ? (
                                  <>
                                    {/* AI Insights */}
                                    {aiAnalysis.insights.length > 0 && (
                                      <Card>
                                        <CardHeader>
                                          <CardTitle className="flex items-center gap-2">
                                            <Zap className="h-5 w-5" />
                                            Key Insights
                                          </CardTitle>
                                        </CardHeader>
                                        <CardContent>
                                          <ul className="space-y-3">
                                            {aiAnalysis.insights.map((insight, index) => (
                                              <li key={index} className="flex items-start gap-2">
                                                <CheckCircle className="h-4 w-4 text-blue-500 mt-0.5 flex-shrink-0" />
                                                <span className="text-gray-700">{insight}</span>
                                              </li>
                                            ))}
                                          </ul>
                                        </CardContent>
                                      </Card>
                                    )}

                                    {/* Suggestions */}
                                    {aiAnalysis.suggestions.length > 0 && (
                                      <Card>
                                        <CardHeader>
                                          <CardTitle className="flex items-center gap-2">
                                            <TrendingUp className="h-5 w-5" />
                                            Suggestions
                                          </CardTitle>
                                        </CardHeader>
                                        <CardContent>
                                          <ul className="space-y-3">
                                            {aiAnalysis.suggestions.map((suggestion, index) => (
                                              <li key={index} className="flex items-start gap-2">
                                                <TrendingUp className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />
                                                <span className="text-gray-700">{suggestion}</span>
                                              </li>
                                            ))}
                                          </ul>
                                        </CardContent>
                                      </Card>
                                    )}

                                    {/* Risk Factors */}
                                    {aiAnalysis.riskFactors.length > 0 && (
                                      <Card>
                                        <CardHeader>
                                          <CardTitle className="flex items-center gap-2">
                                            <AlertTriangle className="h-5 w-5" />
                                            AI-Identified Risk Factors
                                          </CardTitle>
                                        </CardHeader>
                                        <CardContent>
                                          <ul className="space-y-3">
                                            {aiAnalysis.riskFactors.map((factor, index) => (
                                              <li key={index} className="flex items-start gap-2">
                                                <AlertCircle className="h-4 w-4 text-red-500 mt-0.5 flex-shrink-0" />
                                                <span className="text-gray-700">{factor}</span>
                                              </li>
                                            ))}
                                          </ul>
                                        </CardContent>
                                      </Card>
                                    )}

                                    {/* Recommendations */}
                                    {aiAnalysis.recommendations.length > 0 && (
                                      <Card>
                                        <CardHeader>
                                          <CardTitle className="flex items-center gap-2">
                                            <Users className="h-5 w-5" />
                                            Action Recommendations
                                          </CardTitle>
                                        </CardHeader>
                                        <CardContent>
                                          <div className="space-y-4">
                                            {aiAnalysis.recommendations.map((rec, index) => (
                                              <div key={index} className="p-4 bg-blue-50 rounded-lg">
                                                <h4 className="font-medium text-blue-900 mb-1">{rec.action}</h4>
                                                <p className="text-sm text-blue-700">{rec.reason}</p>
                                              </div>
                                            ))}
                                          </div>
                                        </CardContent>
                                      </Card>
                                    )}

                                    {/* Group View Suggestion */}
                                    {aiAnalysis.groupViewSuggestion && (
                                      <Card>
                                        <CardHeader>
                                          <CardTitle className="flex items-center gap-2">
                                            <Building2 className="h-5 w-5" />
                                            Group Analysis
                                          </CardTitle>
                                        </CardHeader>
                                        <CardContent>
                                          <div className={`p-4 rounded-lg ${
                                            aiAnalysis.groupViewSuggestion.suggested 
                                              ? 'bg-green-50 border border-green-200' 
                                              : 'bg-gray-50 border border-gray-200'
                                          }`}>
                                            <div className="flex items-center gap-2 mb-2">
                                              {aiAnalysis.groupViewSuggestion.suggested ? (
                                                <CheckCircle className="h-4 w-4 text-green-600" />
                                              ) : (
                                                <AlertCircle className="h-4 w-4 text-gray-600" />
                                              )}
                                              <span className={`font-medium ${
                                                aiAnalysis.groupViewSuggestion.suggested ? 'text-green-900' : 'text-gray-900'
                                              }`}>
                                                {aiAnalysis.groupViewSuggestion.suggested 
                                                  ? 'Group view recommended' 
                                                  : 'Group view not recommended'
                                                }
                                              </span>
                                            </div>
                                            <p className={`text-sm ${
                                              aiAnalysis.groupViewSuggestion.suggested ? 'text-green-700' : 'text-gray-700'
                                            }`}>
                                              {aiAnalysis.groupViewSuggestion.reason}
                                            </p>
                                          </div>
                                        </CardContent>
                                      </Card>
                                    )}

                                    {/* Disclaimer */}
                                    <Card className="bg-gray-50">
                                      <CardContent className="pt-6">
                                        <div className="flex items-start gap-2">
                                          <AlertTriangle className="h-4 w-4 text-gray-400 mt-0.5 flex-shrink-0" />
                                          <p className="text-sm text-gray-600">{aiAnalysis.disclaimer}</p>
                                        </div>
                                      </CardContent>
                                    </Card>
                                  </>
                                ) : (
                                  <Card>
                                    <CardContent className="text-center py-12">
                                      <Zap className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                                      <p className="text-gray-500">AI analysis not available</p>
                                    </CardContent>
                                  </Card>
                                )}
                              </TabsContent>
                            </Tabs>
                          ) : (
                            <Card>
                              <CardContent className="text-center py-12">
                                <Building2 className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                                <p className="text-gray-500">Company profile not available</p>
                              </CardContent>
                            </Card>
                          )}
                        </div>
                      </SheetContent>
                    </Sheet>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Empty State */}
      {searchResults.length === 0 && !isSearching && searchQuery && !searchError && (
        <Card>
          <CardContent className="text-center py-12">
            <Search className="h-12 w-12 mx-auto mb-4 text-gray-300" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No results found</h3>
            <p className="text-gray-500">
              No companies match your search criteria. Try adjusting your search terms.
            </p>
          </CardContent>
        </Card>
      )}

      {/* Initial State */}
      {searchResults.length === 0 && !searchQuery && (
        <Card>
          <CardContent className="text-center py-12">
            <Building2 className="h-12 w-12 mx-auto mb-4 text-gray-300" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">Search for Companies</h3>
            <p className="text-gray-500 mb-6">
              Enter a company name or number to get started with comprehensive compliance analysis.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <CheckCircle className="h-4 w-4 text-green-500" />
                <span>Real-time Companies House data</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <CheckCircle className="h-4 w-4 text-green-500" />
                <span>AI-powered risk analysis</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <CheckCircle className="h-4 w-4 text-green-500" />
                <span>Comprehensive compliance insights</span>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}