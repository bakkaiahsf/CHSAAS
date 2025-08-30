"use client";

import { useState, useEffect, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import { useSession } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  ArrowLeft,
  AlertTriangle,
  CheckCircle,
  Building2,
  Calendar,
  Flag,
  Shield,
  AlertCircle,
  Loader2,
  Zap,
  BarChart3,
  UserCheck,
  TrendingUp,
} from "lucide-react";

// Risk Dial Component
interface RiskDialProps {
  score: number;
  level: 'Low' | 'Medium' | 'High';
  size?: 'sm' | 'md' | 'lg';
  animated?: boolean;
}

function RiskDial({ score, level, size = 'lg', animated = true }: RiskDialProps) {
  const [displayScore, setDisplayScore] = useState(0);
  
  useEffect(() => {
    if (animated) {
      const timer = setTimeout(() => setDisplayScore(score), 100);
      return () => clearTimeout(timer);
    } else {
      setDisplayScore(score);
    }
  }, [score, animated]);

  const getColor = (level: string) => {
    switch (level) {
      case 'Low': return '#10b981';
      case 'Medium': return '#f59e0b';  
      case 'High': return '#ef4444';
      default: return '#6b7280';
    }
  };

  const sizes = {
    sm: { dial: 120, stroke: 8, text: 'text-2xl' },
    md: { dial: 200, stroke: 12, text: 'text-4xl' },
    lg: { dial: 280, stroke: 16, text: 'text-6xl' }
  };

  const { dial, stroke, text } = sizes[size];
  const radius = (dial - stroke) / 2;
  const circumference = radius * 2 * Math.PI;
  const strokeDasharray = `${displayScore / 100 * circumference} ${circumference}`;

  return (
    <div className="flex flex-col items-center">
      <div className="relative">
        <svg width={dial} height={dial} className="transform -rotate-90">
          {/* Background circle */}
          <circle
            cx={dial / 2}
            cy={dial / 2}
            r={radius}
            stroke="#e5e7eb"
            strokeWidth={stroke}
            fill="transparent"
          />
          {/* Progress circle */}
          <circle
            cx={dial / 2}
            cy={dial / 2}
            r={radius}
            stroke={getColor(level)}
            strokeWidth={stroke}
            strokeLinecap="round"
            strokeDasharray={strokeDasharray}
            fill="transparent"
            className={animated ? "transition-all duration-1000 ease-out" : ""}
          />
        </svg>
        {/* Score text overlay */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <div className={`${text} font-bold`} style={{ color: getColor(level) }}>
            {displayScore}%
          </div>
          <div className="text-sm text-gray-500 mt-1">{level} Risk</div>
        </div>
      </div>
    </div>
  );
}

// Types for API responses
interface OfficerData {
  officer_id: string;
  person_number?: string;
  name: string;
  officer_role: string;
  appointed_on?: string;
  nationality?: string;
  country_of_residence?: string;
  occupation?: string;
  date_of_birth?: {
    day?: number;
    month: number;
    year: number;
  };
  risk_flags: string[];
  risk_score?: number;
  anomaly_indicators: string[];
}

interface AppointmentData {
  company_number: string;
  company_name: string;
  role: string;
  appointed_on?: string;
  resigned_on?: string;
  status: 'active' | 'resigned';
  company_status?: string;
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

export default function OfficerProfilePage() {
  const params = useParams();
  const router = useRouter();
  const { data: session } = useSession();
  const officer_id = params.officer_id as string;

  const [officer, setOfficer] = useState<OfficerData | null>(null);
  const [appointments, setAppointments] = useState<AppointmentData[]>([]);
  const [riskAssessment, setRiskAssessment] = useState<OfficerRiskAssessment | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingRisk, setIsLoadingRisk] = useState(true);
  const [error, setError] = useState("");
  const [activeTab, setActiveTab] = useState("overview");

  const loadOfficerData = useCallback(async () => {
    setIsLoading(true);
    try {
      // Load basic officer data
      const officerResponse = await fetch(`/api/officer/${officer_id}`);
      if (officerResponse.ok) {
        const officerData = await officerResponse.json();
        setOfficer({
          officer_id: officerData.officer_id,
          name: officerData.name,
          officer_role: officerData.officer_role,
          appointed_on: officerData.appointed_on,
          nationality: officerData.nationality,
          country_of_residence: officerData.country_of_residence,
          occupation: officerData.occupation,
          date_of_birth: officerData.date_of_birth,
          risk_flags: [], // These will be populated from risk assessment
          anomaly_indicators: [],
        });
      }

      // Load appointments data
      const appointmentsResponse = await fetch(`/api/officer/${officer_id}/appointments`);
      if (appointmentsResponse.ok) {
        const appointmentsData = await appointmentsResponse.json();
        const formattedAppointments = appointmentsData.appointments.map((app: {
          company_number: string;
          company_name: string;
          role: string;
          appointed_on?: string;
          resigned_on?: string;
          status: string;
          company_status?: string;
        }) => ({
          company_number: app.company_number,
          company_name: app.company_name,
          role: app.role,
          appointed_on: app.appointed_on,
          resigned_on: app.resigned_on,
          status: app.status,
          company_status: app.company_status
        }));
        setAppointments(formattedAppointments);
      }
    } catch (error) {
      console.error('Error loading officer data:', error);
      setError('Failed to load officer information');
    } finally {
      setIsLoading(false);
    }
  }, [officer_id]);

  const loadRiskAssessment = useCallback(async () => {
    setIsLoadingRisk(true);
    try {
      const response = await fetch(`/api/officer/${officer_id}/risk`);
      if (response.ok) {
        const data = await response.json();
        setRiskAssessment(data);
      }
    } catch (error) {
      console.error('Error loading risk assessment:', error);
    } finally {
      setIsLoadingRisk(false);
    }
  }, [officer_id]);

  useEffect(() => {
    if (officer_id && session) {
      loadOfficerData();
      loadRiskAssessment();
    }
  }, [officer_id, session, loadOfficerData, loadRiskAssessment]);

  if (!session) {
    return (
      <div className="flex justify-center items-center h-64">
        <p className="text-gray-600">Please sign in to view officer profiles.</p>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
      </div>
    );
  }

  if (error || !officer) {
    return (
      <div className="flex flex-col items-center justify-center h-64 space-y-4">
        <AlertCircle className="h-12 w-12 text-red-500" />
        <p className="text-red-700 font-medium">Failed to load officer profile</p>
        <p className="text-red-600 text-sm">{error}</p>
        <Button onClick={() => router.back()} variant="outline">
          <ArrowLeft className="h-4 w-4 mr-2" />
          Go Back
        </Button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-4 mb-4">
            <Button onClick={() => router.back()} variant="outline" size="sm">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back
            </Button>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">{officer.name}</h1>
              <p className="text-gray-600">Officer Risk Profile</p>
            </div>
          </div>
        </div>

        {/* Risk Dashboard */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
          {/* Risk Dial */}
          <div className="lg:col-span-1">
            <Card>
              <CardHeader>
                <CardTitle className="text-center">Risk Assessment</CardTitle>
              </CardHeader>
              <CardContent className="flex justify-center py-8">
                {riskAssessment ? (
                  <RiskDial 
                    score={riskAssessment.risk_score} 
                    level={riskAssessment.risk_level}
                    animated={true}
                  />
                ) : isLoadingRisk ? (
                  <div className="flex justify-center">
                    <Loader2 className="h-12 w-12 animate-spin text-blue-600" />
                  </div>
                ) : (
                  <div className="text-center text-gray-500">
                    Risk data not available
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Quick Stats */}
          <div className="lg:col-span-2">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <Card>
                <CardContent className="p-4 text-center">
                  <Building2 className="h-6 w-6 mx-auto text-blue-500 mb-2" />
                  <div className="text-2xl font-bold text-gray-900">
                    {riskAssessment?.appointment_analysis.total_appointments || 0}
                  </div>
                  <div className="text-sm text-gray-600">Total Appointments</div>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="p-4 text-center">
                  <UserCheck className="h-6 w-6 mx-auto text-green-500 mb-2" />
                  <div className="text-2xl font-bold text-gray-900">
                    {riskAssessment?.appointment_analysis.active_appointments || 0}
                  </div>
                  <div className="text-sm text-gray-600">Active</div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4 text-center">
                  <AlertTriangle className="h-6 w-6 mx-auto text-red-500 mb-2" />
                  <div className="text-2xl font-bold text-gray-900">
                    {riskAssessment?.red_flags.length || 0}
                  </div>
                  <div className="text-sm text-gray-600">Risk Flags</div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4 text-center">
                  <Zap className="h-6 w-6 mx-auto text-yellow-500 mb-2" />
                  <div className="text-2xl font-bold text-gray-900">
                    {riskAssessment?.anomalies.length || 0}
                  </div>
                  <div className="text-sm text-gray-600">Anomalies</div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>

        {/* Detailed Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="appointments">Appointments</TabsTrigger>
            <TabsTrigger value="risk">Risk Analysis</TabsTrigger>
            <TabsTrigger value="insights">AI Insights</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            {/* Officer Details */}
            <Card>
              <CardHeader>
                <CardTitle>Officer Information</CardTitle>
              </CardHeader>
              <CardContent className="grid grid-cols-2 gap-6">
                <div>
                  <p className="text-sm text-gray-500 mb-1">Role</p>
                  <p className="font-medium text-gray-900">{officer.officer_role}</p>
                </div>
                {officer.nationality && (
                  <div>
                    <p className="text-sm text-gray-500 mb-1">Nationality</p>
                    <div className="flex items-center gap-2">
                      <Flag className="h-4 w-4 text-gray-400" />
                      <p className="font-medium text-gray-900">{officer.nationality}</p>
                    </div>
                  </div>
                )}
                {officer.appointed_on && (
                  <div>
                    <p className="text-sm text-gray-500 mb-1">First Appointment</p>
                    <div className="flex items-center gap-2">
                      <Calendar className="h-4 w-4 text-gray-400" />
                      <p className="font-medium text-gray-900">
                        {new Date(officer.appointed_on).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="appointments" className="space-y-6">
            {/* Appointment History */}
            <Card>
              <CardHeader>
                <CardTitle>Appointment History</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {appointments.map((appointment, index) => (
                    <div key={index} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                      <div>
                        <h3 className="font-semibold text-gray-900">{appointment.company_name}</h3>
                        <p className="text-sm text-gray-600">Company #{appointment.company_number}</p>
                        <div className="flex items-center gap-4 mt-1">
                          <Badge className="bg-blue-100 text-blue-800">{appointment.role}</Badge>
                          <span className="text-sm text-gray-500">
                            Since {appointment.appointed_on ? new Date(appointment.appointed_on).toLocaleDateString() : 'Unknown'}
                          </span>
                        </div>
                      </div>
                      <Badge 
                        className={appointment.status === 'active' 
                          ? 'bg-green-100 text-green-800' 
                          : 'bg-gray-100 text-gray-800'
                        }
                      >
                        {appointment.status}
                      </Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="risk" className="space-y-6">
            {riskAssessment ? (
              <>
                {/* Risk Summary */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Shield className="h-5 w-5" />
                      Risk Assessment Summary
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-gray-700 leading-relaxed">{riskAssessment.ai_summary}</p>
                  </CardContent>
                </Card>

                {/* Risk Factors */}
                {riskAssessment.red_flags.length > 0 && (
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <AlertTriangle className="h-5 w-5" />
                        Risk Flags ({riskAssessment.red_flags.length})
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ul className="space-y-2">
                        {riskAssessment.red_flags.map((flag, index) => (
                          <li key={index} className="flex items-start gap-2">
                            <AlertCircle className="h-4 w-4 text-red-500 mt-0.5 flex-shrink-0" />
                            <span className="text-gray-700">{flag}</span>
                          </li>
                        ))}
                      </ul>
                    </CardContent>
                  </Card>
                )}

                {/* UK Comparison */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <BarChart3 className="h-5 w-5" />
                      UK Benchmarking
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-gray-700">{riskAssessment.uk_comparison}</p>
                  </CardContent>
                </Card>
              </>
            ) : (
              <Card>
                <CardContent className="text-center py-12">
                  <Shield className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                  <p className="text-gray-500">Risk assessment not available</p>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="insights" className="space-y-6">
            {riskAssessment ? (
              <>
                {/* AI Anomalies */}
                {riskAssessment.anomalies.length > 0 && (
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Zap className="h-5 w-5" />
                        AI-Detected Anomalies
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ul className="space-y-3">
                        {riskAssessment.anomalies.map((anomaly, index) => (
                          <li key={index} className="flex items-start gap-2">
                            <CheckCircle className="h-4 w-4 text-blue-500 mt-0.5 flex-shrink-0" />
                            <span className="text-gray-700">{anomaly}</span>
                          </li>
                        ))}
                      </ul>
                    </CardContent>
                  </Card>
                )}

                {/* Recommendations */}
                {riskAssessment.recommendations.length > 0 && (
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <TrendingUp className="h-5 w-5" />
                        Recommendations
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ul className="space-y-3">
                        {riskAssessment.recommendations.map((rec, index) => (
                          <li key={index} className="flex items-start gap-2">
                            <TrendingUp className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />
                            <span className="text-gray-700">{rec}</span>
                          </li>
                        ))}
                      </ul>
                    </CardContent>
                  </Card>
                )}
              </>
            ) : (
              <Card>
                <CardContent className="text-center py-12">
                  <Zap className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                  <p className="text-gray-500">AI insights not available</p>
                </CardContent>
              </Card>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}