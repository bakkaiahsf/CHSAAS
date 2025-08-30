"use client";

import { useSession } from "@/lib/auth-client";
import { useSearchParams, useRouter } from "next/navigation";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import CompanyProfile from "@/components/company-profile";
import { 
  Building2, 
  AlertCircle, 
  CheckCircle, 
  Users,
  FileText,
  Shield,
  Activity,
  Clock,
  AlertTriangle,
  Filter,
  Download,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  ChevronDown,
  Search
} from "lucide-react";


export default function DashboardPage() {
  const { data: session, isPending } = useSession();
  const searchParams = useSearchParams();
  const router = useRouter();
  
  // Get active tab from URL params or default to overview
  const activeTab = searchParams?.get('tab') || 'overview';

  // Redirect to marketing page if not authenticated
  useEffect(() => {
    if (!isPending && !session) {
      router.push('/');
    }
  }, [session, isPending, router]);

  if (isPending) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  // Show loading while redirecting unauthenticated users
  if (!session) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Redirecting...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50/50">
      <div className="container mx-auto px-4 py-8">
        {/* Dashboard Header */}
        <div className="mb-8">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                BRITS-AI Dashboard
              </h1>
              <p className="text-gray-600 mt-1">Welcome back, {session.user.name}</p>
            </div>
            <div className="flex items-center gap-3">
              <Badge variant="outline" className="bg-green-50 border-green-200 text-green-700">
                <Activity className="w-3 h-3 mr-1" />
                System Operational
              </Badge>
            </div>
          </div>
        </div>

        <Tabs value={activeTab} className="space-y-8">
          <TabsList className="grid w-full grid-cols-5 h-auto p-1 bg-gray-200 border shadow-sm rounded-lg">
            <TabsTrigger 
              value="overview" 
              className="flex items-center gap-2 px-4 py-3 rounded-md data-[state=active]:bg-white data-[state=active]:text-gray-900 data-[state=active]:shadow-sm text-gray-600"
            >
              Overview
            </TabsTrigger>
            <TabsTrigger 
              value="search" 
              className="flex items-center gap-2 px-4 py-3 rounded-md data-[state=active]:bg-white data-[state=active]:text-gray-900 data-[state=active]:shadow-sm text-gray-600"
            >
              <Search className="h-4 w-4" />
              Company Search
            </TabsTrigger>
            <TabsTrigger 
              value="network" 
              className="flex items-center gap-2 px-4 py-3 rounded-md data-[state=active]:bg-white data-[state=active]:text-gray-900 data-[state=active]:shadow-sm text-gray-600"
            >
              Network Graph
            </TabsTrigger>
            <TabsTrigger 
              value="risk" 
              className="flex items-center gap-2 px-4 py-3 rounded-md data-[state=active]:bg-white data-[state=active]:text-gray-900 data-[state=active]:shadow-sm text-gray-600"
            >
              Risk Assessment
            </TabsTrigger>
            <TabsTrigger 
              value="evidence" 
              className="flex items-center gap-2 px-4 py-3 rounded-md data-[state=active]:bg-white data-[state=active]:text-gray-900 data-[state=active]:shadow-sm text-gray-600"
            >
              Evidence
            </TabsTrigger>
          </TabsList>

          <TabsContent value="search" className="space-y-6">
            <CompanyProfile />
          </TabsContent>

          <TabsContent value="overview" className="space-y-6">
            {/* Company Header with Status */}
            <div className="flex items-center justify-between p-4 bg-white border border-gray-200 rounded-lg">
              <div className="flex items-center gap-4">
                <Building2 className="h-8 w-8 text-gray-700" />
                <div>
                  <h2 className="text-xl font-semibold text-gray-900">Company #87654321</h2>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-green-500" />
                  <span className="text-sm font-medium text-green-700">Active</span>
                </div>
                <div className="flex items-center gap-2">
                  <AlertCircle className="h-4 w-4 text-red-500" />
                  <span className="text-sm font-medium text-red-700">Risk Alert</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-500">
                  <Clock className="h-4 w-4" />
                  <span>Last refreshed: 29 Aug 2025, 19:39</span>
                </div>
                <Button variant="outline" size="sm" className="gap-2">
                  <Activity className="h-4 w-4" />
                  Refresh
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Company Information */}
              <Card className="lg:col-span-2 bg-white border border-gray-200">
                <CardHeader className="pb-4">
                  <CardTitle className="text-lg font-medium text-gray-900">Company Information</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="grid grid-cols-2 gap-6">
                    <div>
                      <p className="text-sm text-gray-500 mb-1">Incorporation Date</p>
                      <p className="font-semibold text-gray-900">15/03/1985</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500 mb-1">Nature of Business</p>
                      <p className="font-semibold text-gray-900">Banking and financial services</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500 mb-1">Employees</p>
                      <p className="font-semibold text-gray-900">235,000</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500 mb-1">Total Assets</p>
                      <p className="font-semibold text-gray-900">£2.98 trillion</p>
                    </div>
                  </div>
                  
                  <div>
                    <p className="text-sm text-gray-500 mb-1">Registered Address</p>
                    <p className="font-semibold text-gray-900">8 Canada Square, London, E14 5HQ</p>
                  </div>

                  <div>
                    <p className="text-sm text-gray-500 mb-2">SIC Codes</p>
                    <div className="flex gap-2">
                      <Badge variant="secondary" className="bg-gray-100 text-gray-700">64191</Badge>
                      <Badge variant="secondary" className="bg-gray-100 text-gray-700">64922</Badge>
                      <Badge variant="secondary" className="bg-gray-100 text-gray-700">66120</Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Risk Summary */}
              <Card className="bg-white border border-gray-200">
                <CardHeader className="pb-4">
                  <CardTitle className="flex items-center gap-2 text-lg font-medium text-gray-900">
                    <AlertTriangle className="h-5 w-5" />
                    Risk Summary
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="text-center">
                    <div className="text-3xl font-bold text-gray-900">3%</div>
                    <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
                      <div className="bg-gray-400 h-2 rounded-full" style={{width: '3%'}}></div>
                    </div>
                    <p className="text-sm text-gray-500 mt-2">Overall Risk Score</p>
                  </div>

                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">Financial Health</span>
                      <Badge className="bg-green-100 text-green-800 border-green-200">Good</Badge>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">Compliance Status</span>
                      <Badge className="bg-green-100 text-green-800 border-green-200">Compliant</Badge>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">Regulatory Risk</span>
                      <Badge className="bg-yellow-100 text-yellow-800 border-yellow-200">Medium</Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Statistics Cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <Card className="bg-white border border-gray-200 hover:shadow-md transition-shadow">
                <CardContent className="p-6 text-center">
                  <div className="mb-3">
                    <Users className="h-8 w-8 mx-auto text-blue-500" />
                  </div>
                  <div className="text-2xl font-bold text-gray-900 mb-1">12</div>
                  <div className="text-sm text-gray-600">Directors</div>
                </CardContent>
              </Card>
              
              <Card className="bg-white border border-gray-200 hover:shadow-md transition-shadow">
                <CardContent className="p-6 text-center">
                  <div className="mb-3">
                    <FileText className="h-8 w-8 mx-auto text-green-500" />
                  </div>
                  <div className="text-2xl font-bold text-gray-900 mb-1">47</div>
                  <div className="text-sm text-gray-600">Filings</div>
                </CardContent>
              </Card>
              
              <Card className="bg-white border border-gray-200 hover:shadow-md transition-shadow">
                <CardContent className="p-6 text-center">
                  <div className="mb-3">
                    <Shield className="h-8 w-8 mx-auto text-yellow-500" />
                  </div>
                  <div className="text-2xl font-bold text-gray-900 mb-1">12</div>
                  <div className="text-sm text-gray-600">Charges</div>
                </CardContent>
              </Card>
              
              <Card className="bg-white border border-gray-200 hover:shadow-md transition-shadow">
                <CardContent className="p-6 text-center">
                  <div className="mb-3">
                    <AlertTriangle className="h-8 w-8 mx-auto text-red-500" />
                  </div>
                  <div className="text-2xl font-bold text-gray-900 mb-1">3</div>
                  <div className="text-sm text-gray-600">Alerts</div>
                </CardContent>
              </Card>
            </div>

          </TabsContent>

          <TabsContent value="evidence" className="space-y-6">
            <div className="text-center py-20">
              <div className="max-w-md mx-auto">
                <FileText className="h-16 w-16 mx-auto mb-4 text-gray-300" />
                <h3 className="text-xl font-semibold text-gray-900 mb-2">Evidence</h3>
                <p className="text-gray-500">
                  Supporting documents, filings, and evidence related to this company will be displayed here.
                </p>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="network" className="space-y-6">
            <div className="grid grid-cols-12 gap-6 h-[800px]">
              {/* Filters Panel - Left Side */}
              <Card className="col-span-3 bg-white border border-gray-200">
                <CardHeader className="pb-4">
                  <CardTitle className="flex items-center gap-2 text-lg font-medium">
                    <Filter className="h-5 w-5" />
                    Filters
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  {/* Edge Types */}
                  <div>
                    <h4 className="font-medium text-gray-900 mb-3">Edge Types</h4>
                    <div className="space-y-2">
                      {[
                        { label: "Ownership", checked: true },
                        { label: "Directorship", checked: true },
                        { label: "Subsidiary", checked: true },
                        { label: "Financial", checked: true }
                      ].map((filter, index) => (
                        <label key={index} className="flex items-center gap-2 cursor-pointer">
                          <input 
                            type="checkbox" 
                            checked={filter.checked} 
                            className="w-4 h-4 rounded border-gray-300"
                            readOnly 
                          />
                          <span className="text-sm text-gray-700">{filter.label}</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  {/* Time Range */}
                  <div>
                    <h4 className="font-medium text-gray-900 mb-3">Time Range</h4>
                    <div className="relative">
                      <select className="w-full p-2 border border-gray-300 rounded-md text-sm bg-white">
                        <option>All Time</option>
                        <option>Last Year</option>
                        <option>Last 5 Years</option>
                        <option>Last 10 Years</option>
                      </select>
                      <ChevronDown className="absolute right-2 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                    </div>
                  </div>

                  {/* View Controls */}
                  <div>
                    <h4 className="font-medium text-gray-900 mb-3">View Controls</h4>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-700">Zoom: 100%</span>
                        <div className="flex gap-1">
                          <Button variant="outline" size="sm" className="h-8 w-8 p-0">
                            <ZoomIn className="h-3 w-3" />
                          </Button>
                          <Button variant="outline" size="sm" className="h-8 w-8 p-0">
                            <ZoomOut className="h-3 w-3" />
                          </Button>
                          <Button variant="outline" size="sm" className="h-8 w-8 p-0">
                            <RotateCcw className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Legend */}
                  <div>
                    <h4 className="font-medium text-gray-900 mb-3">Legend</h4>
                    <div className="space-y-2">
                      {[
                        { color: "bg-red-500", label: "High Risk" },
                        { color: "bg-yellow-500", label: "Medium Risk" },
                        { color: "bg-green-500", label: "Low Risk" },
                        { color: "bg-blue-500", label: "Target Company" }
                      ].map((item, index) => (
                        <div key={index} className="flex items-center gap-2">
                          <div className={`w-3 h-3 rounded-full ${item.color}`}></div>
                          <span className="text-sm text-gray-700">{item.label}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Network Graph - Center */}
              <Card className="col-span-6 bg-white border border-gray-200">
                <CardHeader className="pb-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="text-lg font-medium">Network Graph</CardTitle>
                      <p className="text-sm text-gray-500 mt-1">Interactive visualization of company relationships</p>
                    </div>
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm" className="gap-2">
                        <Download className="h-4 w-4" />
                        PNG
                      </Button>
                      <Button variant="outline" size="sm" className="gap-2">
                        <Download className="h-4 w-4" />
                        SVG
                      </Button>
                      <Button variant="outline" size="sm" className="gap-2">
                        <Download className="h-4 w-4" />
                        PDF
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="h-full">
                  {/* Network Visualization Area */}
                  <div className="relative w-full h-[600px] bg-gray-50 rounded-lg border-2 border-dashed border-gray-300 flex items-center justify-center">
                    {/* Placeholder for actual network graph */}
                    <div className="text-center">
                      <Activity className="h-16 w-16 mx-auto mb-4 text-gray-300" />
                      <p className="text-gray-500 font-medium">Network visualization will render here</p>
                      <p className="text-sm text-gray-400 mt-2">Interactive company relationship graph</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Entity Details - Right Side */}
              <Card className="col-span-3 bg-white border border-gray-200">
                <CardHeader className="pb-4">
                  <CardTitle className="text-lg font-medium">Entity Details</CardTitle>
                  <p className="text-sm text-gray-500">Click on a node to view details</p>
                </CardHeader>
                <CardContent>
                  <div className="text-center py-12">
                    <Building2 className="h-12 w-12 mx-auto mb-3 text-gray-300" />
                    <p className="text-sm text-gray-500 font-medium">Select a node to view</p>
                    <p className="text-sm text-gray-400">detailed information</p>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="risk" className="space-y-6">
            <div className="text-center py-20">
              <div className="max-w-md mx-auto">
                <Shield className="h-16 w-16 mx-auto mb-4 text-gray-300" />
                <h3 className="text-xl font-semibold text-gray-900 mb-2">Risk Assessment</h3>
                <p className="text-gray-500">
                  Comprehensive risk analysis and assessment tools will be available here to help you evaluate company compliance.
                </p>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}