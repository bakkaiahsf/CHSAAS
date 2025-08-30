"use client";

import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  Users,
  AlertTriangle,
  CheckCircle,
  Building2,
  MapPin,
  Calendar,
  Flag,
  Eye,
  TrendingUp,
  Shield,
  AlertCircle,
  Loader2,
  FileText,
  User,
  Globe,
  Clock,
  Zap,
  BarChart3,
  Target,
  UserCheck,
} from "lucide-react";

// Types based on official Companies House API structure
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

interface OfficerData {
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
  risk_flags: string[];
  risk_score?: number;
  anomaly_indicators: string[];
}

interface OfficersResponse {
  active_count: number;
  etag: string;
  kind: string;
  items_per_page: number;
  start_index: number;
  total_results: number;
  company_number: string;
  officers: OfficerData[];
  uk_statistics: {
    average_directors_per_company: number;
    average_appointments_per_director: number;
    typical_director_tenure_years: number;
    common_risk_indicators: string[];
    anomaly_thresholds: {
      high_appointment_count: number;
      recent_appointment_days: number;
      short_tenure_months: number;
      multiple_former_names: number;
    };
  };
  data_quality: {
    total_officers_with_dob: number;
    total_officers_with_nationality: number;
    total_corporate_officers: number;
    total_with_anomalies: number;
  };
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

interface DirectorDetailsProps {
  companyNumber: string;
  companyName: string;
}

export default function DirectorDetails({ companyNumber, companyName }: DirectorDetailsProps) {
  const { data: session } = useSession();
  const router = useRouter();
  const [officersData, setOfficersData] = useState<OfficersResponse | null>(null);
  const [selectedOfficer, setSelectedOfficer] = useState<OfficerData | null>(null);
  const [officerRisk, setOfficerRisk] = useState<OfficerRiskAssessment | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingRisk, setIsLoadingRisk] = useState(false);
  const [error, setError] = useState("");
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("overview");

  const loadDirectors = useCallback(async () => {
    if (!session || !companyNumber) {
      console.log('Missing session or company number:', { session: !!session, companyNumber });
      setError('Authentication or company information missing');
      return;
    }

    console.log('Loading directors for company:', companyNumber);
    setIsLoading(true);
    setError("");
    
    try {
      const response = await fetch(`/api/company/${companyNumber}/officers`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        credentials: 'same-origin', // Include session cookies
      });
      
      console.log('Directors API response status:', response.status, response.statusText);
      console.log('Request URL:', `/api/company/${companyNumber}/officers`);
      
      if (!response.ok) {
        let errorMessage = `HTTP ${response.status}: ${response.statusText}`;
        try {
          const errorData = await response.json();
          errorMessage = errorData.error || errorMessage;
          console.log('Error response data:', errorData);
        } catch (parseError) {
          console.warn('Could not parse error response:', parseError);
          // Try to get response as text for debugging
          try {
            const errorText = await response.text();
            console.log('Error response text:', errorText);
          } catch (textError) {
            console.warn('Could not get response text:', textError);
          }
        }
        throw new Error(errorMessage);
      }
      
      const data: OfficersResponse = await response.json();
      console.log('Successfully loaded officers data:', { 
        count: data.officers?.length || 0,
        active_count: data.active_count 
      });
      
      setOfficersData(data);
    } catch (error) {
      console.error('Error loading directors - Full error details:', error);
      
      // Provide more specific error messages
      let errorMessage = 'An error occurred while loading directors';
      
      if (error instanceof TypeError && error.message.includes('fetch')) {
        errorMessage = 'Network error: Unable to connect to the server. Please check your internet connection and try again.';
      } else if (error instanceof TypeError && error.message.includes('Failed to fetch')) {
        errorMessage = 'Connection failed: The server may be unavailable. Please try again in a moment.';
      } else if (error instanceof Error) {
        errorMessage = error.message;
      }
      
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  }, [companyNumber, session]);

  const loadOfficerRisk = useCallback(async (officerId: string) => {
    setIsLoadingRisk(true);
    
    try {
      const response = await fetch(`/api/officer/${officerId}/risk`);
      
      if (response.ok) {
        const riskData: OfficerRiskAssessment = await response.json();
        setOfficerRisk(riskData);
      }
    } catch (error) {
      console.error('Error loading officer risk:', error);
    } finally {
      setIsLoadingRisk(false);
    }
  }, []);

  const handleOfficerSelect = (officer: OfficerData) => {
    setSelectedOfficer(officer);
    setOfficerRisk(null);
    setIsDetailsOpen(true);
    setActiveTab("overview");
    loadOfficerRisk(officer.officer_id);
  };

  const formatAddress = (address?: Address) => {
    if (!address) return null;
    
    const parts = [
      address.care_of && `c/o ${address.care_of}`,
      address.premises,
      address.address_line_1,
      address.address_line_2,
      address.locality,
      address.region,
      address.postal_code,
      address.country
    ].filter(Boolean);
    
    return parts.join(', ');
  };

  const formatDateOfBirth = (dob?: { day?: number; month: number; year: number }) => {
    if (!dob) return null;
    
    const monthNames = [
      'January', 'February', 'March', 'April', 'May', 'June',
      'July', 'August', 'September', 'October', 'November', 'December'
    ];
    
    if (dob.day) {
      return `${dob.day} ${monthNames[dob.month - 1]} ${dob.year}`;
    } else {
      return `${monthNames[dob.month - 1]} ${dob.year}`;
    }
  };

  const getRiskColor = (riskLevel: string | undefined) => {
    switch (riskLevel) {
      case 'Low': return 'text-green-600';
      case 'Medium': return 'text-yellow-600';
      case 'High': return 'text-red-600';
      default: return 'text-gray-600';
    }
  };

  const getRiskBadgeVariant = (riskLevel: string | undefined) => {
    switch (riskLevel) {
      case 'Low': return 'bg-green-100 text-green-800 border-green-200';
      case 'Medium': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'High': return 'bg-red-100 text-red-800 border-red-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getRoleColor = (role: string) => {
    if (role.toLowerCase().includes('director')) {
      return 'bg-blue-100 text-blue-800 border-blue-200';
    } else if (role.toLowerCase().includes('secretary')) {
      return 'bg-purple-100 text-purple-800 border-purple-200';
    } else {
      return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  if (!session) {
    return (
      <div className="flex justify-center items-center h-32">
        <p className="text-gray-600">Please sign in to view director details.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Directors Overview */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5" />
                Directors & Officers
              </CardTitle>
              <p className="text-sm text-gray-600 mt-1">
                {companyName} - Company #{companyNumber}
              </p>
            </div>
            <Button 
              onClick={loadDirectors} 
              disabled={isLoading}
              className="gap-2 bg-blue-600 hover:bg-blue-700 text-white font-medium px-6 py-2"
              size="lg"
            >
              {isLoading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Loading Directors...
                </>
              ) : (
                <>
                  <Eye className="h-4 w-4" />
                  View Full Details
                </>
              )}
            </Button>
          </div>
        </CardHeader>
        
        {error && (
          <CardContent>
            <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
              <div className="flex items-center gap-2">
                <AlertCircle className="h-4 w-4 text-red-500" />
                <span className="text-red-700 text-sm">{error}</span>
              </div>
            </div>
          </CardContent>
        )}
        
        {/* Call to Action - Show when no data loaded yet */}
        {!officersData && !isLoading && !error && (
          <CardContent>
            <div className="text-center py-8">
              <Users className="h-12 w-12 mx-auto mb-4 text-gray-300" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">Ready to Load Director Details</h3>
              <p className="text-gray-500 mb-4">
                Click &ldquo;View Full Details&rdquo; above to load comprehensive director information including risk analysis and anomaly detection.
              </p>
              <div className="flex justify-center">
                <Button 
                  onClick={loadDirectors} 
                  disabled={isLoading}
                  className="gap-2 bg-blue-600 hover:bg-blue-700 text-white"
                >
                  <Eye className="h-4 w-4" />
                  Load Director Details Now
                </Button>
              </div>
            </div>
          </CardContent>
        )}
      </Card>

      {/* Directors List */}
      {officersData && (
        <div className="space-y-6">
          {/* Statistics Overview */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Card>
              <CardContent className="p-4 text-center">
                <Users className="h-6 w-6 mx-auto text-blue-500 mb-2" />
                <div className="text-2xl font-bold text-gray-900">{officersData.total_results}</div>
                <div className="text-sm text-gray-600">Total Officers</div>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-4 text-center">
                <UserCheck className="h-6 w-6 mx-auto text-green-500 mb-2" />
                <div className="text-2xl font-bold text-gray-900">{officersData.active_count}</div>
                <div className="text-sm text-gray-600">Active</div>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-4 text-center">
                <AlertTriangle className="h-6 w-6 mx-auto text-yellow-500 mb-2" />
                <div className="text-2xl font-bold text-gray-900">{officersData.data_quality.total_with_anomalies}</div>
                <div className="text-sm text-gray-600">With Anomalies</div>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-4 text-center">
                <Building2 className="h-6 w-6 mx-auto text-purple-500 mb-2" />
                <div className="text-2xl font-bold text-gray-900">{officersData.data_quality.total_corporate_officers}</div>
                <div className="text-sm text-gray-600">Corporate Officers</div>
              </CardContent>
            </Card>
          </div>

          {/* Directors List */}
          <Card>
            <CardHeader>
              <CardTitle>Officers & Directors ({officersData.officers.length})</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {officersData.officers.map((officer) => (
                  <div
                    key={officer.officer_id}
                    className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                    style={{ minHeight: '80px' }} // Ensure minimum height for buttons
                  >
                    <div className="flex-1">
                      <div className="flex items-center gap-3">
                        <User className="h-5 w-5 text-gray-500" />
                        <div>
                          <h3 className="font-semibold text-gray-900">{officer.name}</h3>
                          <div className="flex items-center gap-2 mt-1">
                            <Badge className={getRoleColor(officer.officer_role)}>
                              {officer.officer_role}
                            </Badge>
                            {officer.nationality && (
                              <div className="flex items-center gap-1">
                                <Flag className="h-3 w-3 text-gray-400" />
                                <span className="text-xs text-gray-600">{officer.nationality}</span>
                              </div>
                            )}
                            {officer.appointed_on && (
                              <div className="flex items-center gap-1">
                                <Calendar className="h-3 w-3 text-gray-400" />
                                <span className="text-xs text-gray-600">
                                  Since {new Date(officer.appointed_on).toLocaleDateString()}
                                </span>
                              </div>
                            )}
                          </div>
                          
                          {/* Risk Indicators */}
                          <div className="flex items-center gap-2 mt-2">
                            {officer.risk_flags.length > 0 && (
                              <Badge variant="outline" className="bg-red-50 text-red-700 border-red-200">
                                {officer.risk_flags.length} Risk Flag{officer.risk_flags.length > 1 ? 's' : ''}
                              </Badge>
                            )}
                            {officer.anomaly_indicators.length > 0 && (
                              <Badge variant="outline" className="bg-yellow-50 text-yellow-700 border-yellow-200">
                                {officer.anomaly_indicators.length} Anomal{officer.anomaly_indicators.length > 1 ? 'ies' : 'y'}
                              </Badge>
                            )}
                            {officer.identification && (
                              <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
                                Corporate Officer
                              </Badge>
                            )}
                            {officer.is_pre_1992_appointment && (
                              <Badge variant="outline" className="bg-gray-50 text-gray-700 border-gray-200">
                                Pre-1992
                              </Badge>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-3 min-w-0">
                      {/* Risk score display */}
                      <div className="text-center flex-shrink-0">
                        <div className={`text-lg font-bold ${getRiskColor(
                          (officer.risk_score || 0) < 34 ? 'Low' : (officer.risk_score || 0) < 67 ? 'Medium' : 'High'
                        )}`}>
                          {officer.risk_score || 0}%
                        </div>
                        <div className="text-xs text-gray-500">Risk Score</div>
                      </div>
                      
                      {/* View Risk Profile button - Task 5 implementation - Show for high risk officers */}
                      {(officer.risk_flags.length > 0 || officer.anomaly_indicators.length > 0 || (officer.risk_score && officer.risk_score > 30)) && (
                        <Button
                          variant="default"
                          size="sm"
                          onClick={() => router.push(`/officer/${officer.officer_id}`)}
                          className="gap-2 bg-blue-600 hover:bg-blue-700 text-white flex-shrink-0"
                        >
                          <Shield className="h-4 w-4" />
                          View Risk Profile
                        </Button>
                      )}

                      {/* Always show View Details button */}
                      <Sheet open={isDetailsOpen} onOpenChange={setIsDetailsOpen}>
                        <SheetTrigger asChild>
                          <Button
                            variant="default"
                            size="sm"
                            onClick={() => handleOfficerSelect(officer)}
                            className="gap-2 bg-blue-600 hover:bg-blue-700 text-white flex-shrink-0"
                          >
                            <Eye className="h-4 w-4" />
                            View Details
                          </Button>
                        </SheetTrigger>
                        <SheetContent className="w-[800px] sm:max-w-[800px]">
                          <SheetHeader>
                            <SheetTitle className="flex items-center gap-2">
                              <User className="h-5 w-5" />
                              Director Details
                            </SheetTitle>
                            <SheetDescription>
                              Comprehensive officer information and risk analysis
                            </SheetDescription>
                          </SheetHeader>

                          <div className="mt-6 h-[calc(100vh-120px)] overflow-y-auto">
                            {selectedOfficer && (
                              <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
                                <TabsList className="grid w-full grid-cols-3">
                                  <TabsTrigger value="overview">Overview</TabsTrigger>
                                  <TabsTrigger value="risk">Risk Analysis</TabsTrigger>
                                  <TabsTrigger value="analysis">AI Insights</TabsTrigger>
                                </TabsList>

                                <TabsContent value="overview" className="space-y-6">
                                  {/* Officer Header */}
                                  <Card>
                                    <CardContent className="pt-6">
                                      <div className="flex items-start justify-between">
                                        <div>
                                          <h2 className="text-2xl font-bold text-gray-900">
                                            {selectedOfficer.name}
                                          </h2>
                                          <div className="flex items-center gap-2 mt-2">
                                            <Badge className={getRoleColor(selectedOfficer.officer_role)}>
                                              {selectedOfficer.officer_role}
                                            </Badge>
                                            {selectedOfficer.person_number && (
                                              <span className="text-sm text-gray-500">
                                                Person #{selectedOfficer.person_number}
                                              </span>
                                            )}
                                          </div>
                                        </div>
                                        {selectedOfficer.risk_score !== undefined && (
                                          <div className="text-center">
                                            <div className={`text-3xl font-bold ${getRiskColor(
                                              selectedOfficer.risk_score < 34 ? 'Low' : selectedOfficer.risk_score < 67 ? 'Medium' : 'High'
                                            )}`}>
                                              {selectedOfficer.risk_score}%
                                            </div>
                                            <Badge className={getRiskBadgeVariant(
                                              selectedOfficer.risk_score < 34 ? 'Low' : selectedOfficer.risk_score < 67 ? 'Medium' : 'High'
                                            )}>
                                              {selectedOfficer.risk_score < 34 ? 'Low' : selectedOfficer.risk_score < 67 ? 'Medium' : 'High'} Risk
                                            </Badge>
                                          </div>
                                        )}
                                      </div>
                                    </CardContent>
                                  </Card>

                                  {/* Personal Details */}
                                  <Card>
                                    <CardHeader>
                                      <CardTitle>Personal Information</CardTitle>
                                    </CardHeader>
                                    <CardContent className="grid grid-cols-2 gap-6">
                                      {selectedOfficer.date_of_birth && (
                                        <div>
                                          <p className="text-sm text-gray-500 mb-1">Date of Birth</p>
                                          <div className="flex items-center gap-2">
                                            <Calendar className="h-4 w-4 text-gray-400" />
                                            <p className="font-medium text-gray-900">
                                              {formatDateOfBirth(selectedOfficer.date_of_birth)}
                                            </p>
                                          </div>
                                        </div>
                                      )}
                                      
                                      {selectedOfficer.nationality && (
                                        <div>
                                          <p className="text-sm text-gray-500 mb-1">Nationality</p>
                                          <div className="flex items-center gap-2">
                                            <Flag className="h-4 w-4 text-gray-400" />
                                            <p className="font-medium text-gray-900">{selectedOfficer.nationality}</p>
                                          </div>
                                        </div>
                                      )}
                                      
                                      {selectedOfficer.country_of_residence && (
                                        <div>
                                          <p className="text-sm text-gray-500 mb-1">Country of Residence</p>
                                          <div className="flex items-center gap-2">
                                            <Globe className="h-4 w-4 text-gray-400" />
                                            <p className="font-medium text-gray-900">{selectedOfficer.country_of_residence}</p>
                                          </div>
                                        </div>
                                      )}
                                      
                                      {selectedOfficer.occupation && (
                                        <div>
                                          <p className="text-sm text-gray-500 mb-1">Occupation</p>
                                          <div className="flex items-center gap-2">
                                            <FileText className="h-4 w-4 text-gray-400" />
                                            <p className="font-medium text-gray-900">{selectedOfficer.occupation}</p>
                                          </div>
                                        </div>
                                      )}
                                      
                                      {selectedOfficer.appointed_on && (
                                        <div className="col-span-2">
                                          <p className="text-sm text-gray-500 mb-1">Appointment Date</p>
                                          <div className="flex items-center gap-2">
                                            <Clock className="h-4 w-4 text-gray-400" />
                                            <p className="font-medium text-gray-900">
                                              {new Date(selectedOfficer.appointed_on).toLocaleDateString('en-GB', {
                                                day: 'numeric',
                                                month: 'long',
                                                year: 'numeric'
                                              })}
                                            </p>
                                          </div>
                                        </div>
                                      )}
                                    </CardContent>
                                  </Card>

                                  {/* Address Information */}
                                  {(selectedOfficer.address || selectedOfficer.principal_office_address) && (
                                    <Card>
                                      <CardHeader>
                                        <CardTitle className="flex items-center gap-2">
                                          <MapPin className="h-5 w-5" />
                                          Address Information
                                        </CardTitle>
                                      </CardHeader>
                                      <CardContent className="space-y-4">
                                        {selectedOfficer.address && (
                                          <div>
                                            <h4 className="font-medium text-gray-900 mb-2">Service Address</h4>
                                            <p className="text-gray-700">{formatAddress(selectedOfficer.address)}</p>
                                          </div>
                                        )}
                                        {selectedOfficer.principal_office_address && (
                                          <div>
                                            <h4 className="font-medium text-gray-900 mb-2">Principal Office Address</h4>
                                            <p className="text-gray-700">{formatAddress(selectedOfficer.principal_office_address)}</p>
                                          </div>
                                        )}
                                      </CardContent>
                                    </Card>
                                  )}

                                  {/* Former Names */}
                                  {selectedOfficer.former_names && selectedOfficer.former_names.length > 0 && (
                                    <Card>
                                      <CardHeader>
                                        <CardTitle>Former Names</CardTitle>
                                      </CardHeader>
                                      <CardContent>
                                        <div className="space-y-2">
                                          {selectedOfficer.former_names.map((name, index) => (
                                            <div key={index} className="p-3 bg-gray-50 rounded-lg">
                                              <p className="font-medium text-gray-900">
                                                {name.forenames ? `${name.forenames} ` : ''}{name.surname}
                                              </p>
                                            </div>
                                          ))}
                                        </div>
                                      </CardContent>
                                    </Card>
                                  )}

                                  {/* Corporate Officer Details */}
                                  {selectedOfficer.identification && (
                                    <Card>
                                      <CardHeader>
                                        <CardTitle className="flex items-center gap-2">
                                          <Building2 className="h-5 w-5" />
                                          Corporate Officer Information
                                        </CardTitle>
                                      </CardHeader>
                                      <CardContent className="grid grid-cols-2 gap-4">
                                        {selectedOfficer.identification.identification_type && (
                                          <div>
                                            <p className="text-sm text-gray-500 mb-1">Identification Type</p>
                                            <p className="font-medium text-gray-900">
                                              {selectedOfficer.identification.identification_type.toUpperCase()}
                                            </p>
                                          </div>
                                        )}
                                        {selectedOfficer.identification.legal_form && (
                                          <div>
                                            <p className="text-sm text-gray-500 mb-1">Legal Form</p>
                                            <p className="font-medium text-gray-900">{selectedOfficer.identification.legal_form}</p>
                                          </div>
                                        )}
                                        {selectedOfficer.identification.legal_authority && (
                                          <div>
                                            <p className="text-sm text-gray-500 mb-1">Legal Authority</p>
                                            <p className="font-medium text-gray-900">{selectedOfficer.identification.legal_authority}</p>
                                          </div>
                                        )}
                                        {selectedOfficer.identification.place_registered && (
                                          <div>
                                            <p className="text-sm text-gray-500 mb-1">Place Registered</p>
                                            <p className="font-medium text-gray-900">{selectedOfficer.identification.place_registered}</p>
                                          </div>
                                        )}
                                        {selectedOfficer.identification.registration_number && (
                                          <div className="col-span-2">
                                            <p className="text-sm text-gray-500 mb-1">Registration Number</p>
                                            <p className="font-medium text-gray-900">{selectedOfficer.identification.registration_number}</p>
                                          </div>
                                        )}
                                      </CardContent>
                                    </Card>
                                  )}
                                </TabsContent>

                                <TabsContent value="risk" className="space-y-6">
                                  {/* Risk Flags */}
                                  {selectedOfficer.risk_flags.length > 0 && (
                                    <Card>
                                      <CardHeader>
                                        <CardTitle className="flex items-center gap-2">
                                          <AlertTriangle className="h-5 w-5" />
                                          Risk Flags ({selectedOfficer.risk_flags.length})
                                        </CardTitle>
                                      </CardHeader>
                                      <CardContent>
                                        <ul className="space-y-2">
                                          {selectedOfficer.risk_flags.map((flag, index) => (
                                            <li key={index} className="flex items-start gap-2">
                                              <AlertCircle className="h-4 w-4 text-red-500 mt-0.5 flex-shrink-0" />
                                              <span className="text-gray-700">{flag}</span>
                                            </li>
                                          ))}
                                        </ul>
                                      </CardContent>
                                    </Card>
                                  )}

                                  {/* Anomaly Indicators */}
                                  {selectedOfficer.anomaly_indicators.length > 0 && (
                                    <Card>
                                      <CardHeader>
                                        <CardTitle className="flex items-center gap-2">
                                          <Target className="h-5 w-5" />
                                          Anomaly Indicators ({selectedOfficer.anomaly_indicators.length})
                                        </CardTitle>
                                      </CardHeader>
                                      <CardContent>
                                        <ul className="space-y-3">
                                          {selectedOfficer.anomaly_indicators.map((indicator, index) => (
                                            <li key={index} className="flex items-start gap-2">
                                              <Zap className="h-4 w-4 text-yellow-500 mt-0.5 flex-shrink-0" />
                                              <span className="text-gray-700">{indicator}</span>
                                            </li>
                                          ))}
                                        </ul>
                                      </CardContent>
                                    </Card>
                                  )}

                                  {/* UK Benchmarking */}
                                  <Card>
                                    <CardHeader>
                                      <CardTitle className="flex items-center gap-2">
                                        <BarChart3 className="h-5 w-5" />
                                        UK Benchmarking
                                      </CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                      <div className="space-y-4">
                                        <div className="p-4 bg-blue-50 rounded-lg">
                                          <h4 className="font-medium text-blue-900 mb-2">Statistical Context</h4>
                                          <div className="grid grid-cols-2 gap-4 text-sm">
                                            <div>
                                              <p className="text-blue-700">UK Average Directors per Company</p>
                                              <p className="font-semibold text-blue-900">{officersData.uk_statistics.average_directors_per_company}</p>
                                            </div>
                                            <div>
                                              <p className="text-blue-700">Average Appointments per Director</p>
                                              <p className="font-semibold text-blue-900">{officersData.uk_statistics.average_appointments_per_director}</p>
                                            </div>
                                            <div>
                                              <p className="text-blue-700">Typical Director Tenure</p>
                                              <p className="font-semibold text-blue-900">{officersData.uk_statistics.typical_director_tenure_years} years</p>
                                            </div>
                                          </div>
                                        </div>
                                      </div>
                                    </CardContent>
                                  </Card>
                                </TabsContent>

                                <TabsContent value="analysis" className="space-y-6">
                                  {isLoadingRisk ? (
                                    <div className="flex justify-center items-center h-32">
                                      <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
                                    </div>
                                  ) : officerRisk ? (
                                    <>
                                      {/* AI Risk Summary */}
                                      <Card>
                                        <CardHeader>
                                          <CardTitle className="flex items-center gap-2">
                                            <Shield className="h-5 w-5" />
                                            AI Risk Assessment
                                          </CardTitle>
                                        </CardHeader>
                                        <CardContent>
                                          <div className="text-center space-y-4">
                                            <div>
                                              <div className={`text-4xl font-bold ${getRiskColor(officerRisk.risk_level)}`}>
                                                {officerRisk.risk_score}%
                                              </div>
                                              <Badge className={getRiskBadgeVariant(officerRisk.risk_level)}>
                                                {officerRisk.risk_level} Risk
                                              </Badge>
                                            </div>
                                            <p className="text-gray-700 leading-relaxed">{officerRisk.ai_summary}</p>
                                          </div>
                                        </CardContent>
                                      </Card>

                                      {/* AI Analysis Details */}
                                      {(officerRisk.anomalies.length > 0 || officerRisk.red_flags.length > 0 || officerRisk.recommendations.length > 0) && (
                                        <div className="space-y-6">
                                          {officerRisk.anomalies.length > 0 && (
                                            <Card>
                                              <CardHeader>
                                                <CardTitle className="flex items-center gap-2">
                                                  <TrendingUp className="h-5 w-5" />
                                                  Statistical Anomalies
                                                </CardTitle>
                                              </CardHeader>
                                              <CardContent>
                                                <ul className="space-y-3">
                                                  {officerRisk.anomalies.map((anomaly, index) => (
                                                    <li key={index} className="flex items-start gap-2">
                                                      <CheckCircle className="h-4 w-4 text-blue-500 mt-0.5 flex-shrink-0" />
                                                      <span className="text-gray-700">{anomaly}</span>
                                                    </li>
                                                  ))}
                                                </ul>
                                              </CardContent>
                                            </Card>
                                          )}

                                          {officerRisk.uk_comparison && (
                                            <Card>
                                              <CardHeader>
                                                <CardTitle className="flex items-center gap-2">
                                                  <BarChart3 className="h-5 w-5" />
                                                  UK Comparison
                                                </CardTitle>
                                              </CardHeader>
                                              <CardContent>
                                                <p className="text-gray-700">{officerRisk.uk_comparison}</p>
                                              </CardContent>
                                            </Card>
                                          )}

                                          {officerRisk.recommendations.length > 0 && (
                                            <Card>
                                              <CardHeader>
                                                <CardTitle className="flex items-center gap-2">
                                                  <Users className="h-5 w-5" />
                                                  Recommendations
                                                </CardTitle>
                                              </CardHeader>
                                              <CardContent>
                                                <ul className="space-y-3">
                                                  {officerRisk.recommendations.map((rec, index) => (
                                                    <li key={index} className="flex items-start gap-2">
                                                      <TrendingUp className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />
                                                      <span className="text-gray-700">{rec}</span>
                                                    </li>
                                                  ))}
                                                </ul>
                                              </CardContent>
                                            </Card>
                                          )}
                                        </div>
                                      )}
                                    </>
                                  ) : (
                                    <Card>
                                      <CardContent className="text-center py-12">
                                        <Shield className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                                        <p className="text-gray-500">AI risk analysis not available</p>
                                      </CardContent>
                                    </Card>
                                  )}
                                </TabsContent>
                              </Tabs>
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
          
          {/* UK Statistics Context */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="h-5 w-5" />
                UK Compliance Context
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h4 className="font-medium text-gray-900 mb-3">Benchmarks</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Average Directors per Company:</span>
                      <span className="font-medium">{officersData.uk_statistics.average_directors_per_company}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Average Appointments per Director:</span>
                      <span className="font-medium">{officersData.uk_statistics.average_appointments_per_director}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Typical Director Tenure:</span>
                      <span className="font-medium">{officersData.uk_statistics.typical_director_tenure_years} years</span>
                    </div>
                  </div>
                </div>
                
                <div>
                  <h4 className="font-medium text-gray-900 mb-3">Data Quality Summary</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Officers with Date of Birth:</span>
                      <span className="font-medium">{officersData.data_quality.total_officers_with_dob}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Officers with Nationality:</span>
                      <span className="font-medium">{officersData.data_quality.total_officers_with_nationality}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Corporate Officers:</span>
                      <span className="font-medium">{officersData.data_quality.total_corporate_officers}</span>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}