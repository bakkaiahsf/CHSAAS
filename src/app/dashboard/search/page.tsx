"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  Search, 
  Building2, 
  TrendingUp,
  AlertTriangle,
  FileText,
  ArrowRight,
  Loader2,
  MapPin,
  Calendar,
  Brain
} from "lucide-react";
import { useDebounce } from "@/hooks/useDebounce";
import { AIInsights } from "@/components/ai-insights";
import DirectorDetails from "@/components/director-details";

// TypeScript interfaces for API responses
interface CompanyResult {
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
  results: CompanyResult[];
  total_results: number;
  items_per_page: number;
  start_index: number;
}

interface SearchState {
  results: CompanyResult[];
  loading: boolean;
  error: string | null;
  hasSearched: boolean;
}

export default function SearchPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [searchState, setSearchState] = useState<SearchState>({
    results: [],
    loading: false,
    error: null,
    hasSearched: false,
  });
  const [showResults, setShowResults] = useState(false);
  const [selectedCompany, setSelectedCompany] = useState<CompanyResult | null>(null);
  const [recentSearches, setRecentSearches] = useState<CompanyResult[]>([]);
  const [showDirectorDetails, setShowDirectorDetails] = useState(false);
  const searchContainerRef = useRef<HTMLDivElement>(null);
  
  // Debounce search query to avoid API spam
  const debouncedSearchQuery = useDebounce(searchQuery, 500);

  const performSearch = useCallback(async (query: string) => {
    if (!query.trim()) {
      setSearchState({
        results: [],
        loading: false,
        error: null,
        hasSearched: false,
      });
      setShowResults(false);
      return;
    }

    setSearchState(prev => ({
      ...prev,
      loading: true,
      error: null,
    }));

    try {
      const response = await fetch(`/api/search?q=${encodeURIComponent(query)}`);
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Search failed');
      }

      const data: SearchResponse = await response.json();
      
      setSearchState({
        results: data.results,
        loading: false,
        error: null,
        hasSearched: true,
      });
      setShowResults(true);
    } catch (error) {
      console.error('Search error:', error);
      setSearchState({
        results: [],
        loading: false,
        error: error instanceof Error ? error.message : 'Failed to search companies',
        hasSearched: true,
      });
      setShowResults(true);
    }
  }, []);

  // Perform search when debounced query changes
  useEffect(() => {
    performSearch(debouncedSearchQuery);
  }, [debouncedSearchQuery, performSearch]);

  // Close search results when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchContainerRef.current && !searchContainerRef.current.contains(event.target as Node)) {
        setShowResults(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleCompanySelect = (company: CompanyResult) => {
    setSelectedCompany(company);
    setSearchQuery(company.title);
    setShowResults(false);
    
    // Add to recent searches if not already there
    setRecentSearches(prev => {
      const exists = prev.find(c => c.company_number === company.company_number);
      if (!exists) {
        return [company, ...prev.slice(0, 4)]; // Keep only 5 recent searches
      }
      return prev;
    });
  };

  const handleManualSearch = () => {
    if (searchQuery.trim()) {
      performSearch(searchQuery);
    }
  };

  const formatCompanyStatus = (status?: string) => {
    if (!status) return 'Unknown';
    const lowerStatus = status.toLowerCase();
    if (lowerStatus.includes('active')) return 'Active';
    if (lowerStatus.includes('dissolved')) return 'Dissolved';
    return status;
  };

  const getStatusBadgeStyle = (status?: string) => {
    const formattedStatus = formatCompanyStatus(status);
    if (formattedStatus === 'Active') {
      return "bg-green-100 text-green-800 border-green-200";
    } else if (formattedStatus === 'Dissolved') {
      return "bg-red-100 text-red-800 border-red-200";
    } else {
      return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  return (
    <div className="min-h-screen bg-gray-50/50">
      <div className="container mx-auto px-4 py-8">
        {/* Quick Search Header */}
        <div className="space-y-2 mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Quick Search</h1>
          <p className="text-gray-600">Search by company name or number</p>
        </div>

        {/* Search Input */}
        <div className="relative mb-8" ref={searchContainerRef}>
          <div className="flex gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
              <Input 
                placeholder="Enter company name or number..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 h-12 text-base border-2 focus:border-blue-500 rounded-lg"
                onKeyPress={(e) => e.key === 'Enter' && handleManualSearch()}
                onFocus={() => searchState.results.length > 0 && setShowResults(true)}
              />
              {searchState.loading && (
                <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                  <Loader2 className="h-5 w-5 text-gray-400 animate-spin" />
                </div>
              )}
            </div>
            <Button 
              onClick={handleManualSearch} 
              disabled={searchState.loading}
              size="lg"
              className="px-8 bg-black hover:bg-gray-800 text-white rounded-lg"
            >
              {searchState.loading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                "Search"
              )}
            </Button>
            <Button 
              variant="outline" 
              size="lg"
              className="px-6 border-2 border-gray-300 rounded-lg"
            >
              Advanced Search
            </Button>
          </div>

          {/* Search Results Dropdown */}
          {showResults && (
            <div className="absolute top-full left-0 right-0 z-50 mt-2">
              <Card className="bg-white border border-gray-200 shadow-lg max-h-96 overflow-hidden">
                {searchState.error ? (
                  <div className="p-4 text-center">
                    <AlertTriangle className="h-8 w-8 text-red-500 mx-auto mb-2" />
                    <p className="text-red-700 font-medium">Search Error</p>
                    <p className="text-red-600 text-sm mt-1">{searchState.error}</p>
                  </div>
                ) : searchState.results.length === 0 && searchState.hasSearched ? (
                  <div className="p-4 text-center">
                    <Building2 className="h-8 w-8 text-gray-400 mx-auto mb-2" />
                    <p className="text-gray-700 font-medium">No companies found</p>
                    <p className="text-gray-600 text-sm mt-1">Try adjusting your search terms</p>
                  </div>
                ) : (
                  <div className="max-h-80 overflow-y-auto">
                    {searchState.results.map((company) => (
                      <div
                        key={company.company_number}
                        className="p-4 border-b border-gray-100 last:border-b-0 hover:bg-gray-50 cursor-pointer transition-colors"
                        onClick={() => handleCompanySelect(company)}
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <Building2 className="h-4 w-4 text-gray-500" />
                              <h3 className="font-semibold text-gray-900 text-sm">
                                {company.title}
                              </h3>
                            </div>
                            <p className="text-xs text-gray-600 mb-2">
                              #{company.company_number}
                            </p>
                            {company.address && (
                              <div className="flex items-center gap-1 mb-1">
                                <MapPin className="h-3 w-3 text-gray-400" />
                                <p className="text-xs text-gray-600">
                                  {company.address.address_line_1}
                                  {company.address.locality && `, ${company.address.locality}`}
                                  {company.address.postal_code && ` ${company.address.postal_code}`}
                                </p>
                              </div>
                            )}
                            {company.date_of_creation && (
                              <div className="flex items-center gap-1">
                                <Calendar className="h-3 w-3 text-gray-400" />
                                <p className="text-xs text-gray-600">
                                  Incorporated: {new Date(company.date_of_creation).toLocaleDateString()}
                                </p>
                              </div>
                            )}
                          </div>
                          <div className="flex flex-col items-end gap-2">
                            <Badge className={getStatusBadgeStyle(company.company_status)}>
                              {formatCompanyStatus(company.company_status)}
                            </Badge>
                            {company.company_type && (
                              <p className="text-xs text-gray-500">
                                {company.company_type}
                              </p>
                            )}
                            <div className="flex items-center gap-1 mt-1">
                              <Brain className="h-3 w-3 text-purple-500" />
                              <p className="text-xs text-purple-600">AI insights available</p>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </Card>
            </div>
          )}
        </div>

        {/* Statistics Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-8">
          <Card className="bg-white border border-gray-200 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500 mb-1">Total Companies</p>
                <p className="text-2xl font-bold text-gray-900">4,856</p>
              </div>
              <Building2 className="h-8 w-8 text-gray-400" />
            </div>
          </Card>

          <Card className="bg-white border border-gray-200 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500 mb-1">Active Watchlist</p>
                <p className="text-2xl font-bold text-gray-900">23</p>
              </div>
              <TrendingUp className="h-8 w-8 text-blue-500" />
            </div>
          </Card>

          <Card className="bg-white border border-gray-200 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500 mb-1">Risk Alerts</p>
                <p className="text-2xl font-bold text-gray-900">7</p>
              </div>
              <AlertTriangle className="h-8 w-8 text-red-500" />
            </div>
          </Card>

          <Card className="bg-white border border-gray-200 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500 mb-1">Pending Reviews</p>
                <p className="text-2xl font-bold text-gray-900">12</p>
              </div>
              <FileText className="h-8 w-8 text-yellow-500" />
            </div>
          </Card>
        </div>

        {/* Selected Company or Recent Searches */}
        <div className="space-y-4">
          {selectedCompany ? (
            <div>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-semibold text-gray-900">Selected Company</h2>
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={() => setSelectedCompany(null)}
                >
                  Clear Selection
                </Button>
              </div>
              <Card className="bg-white border border-gray-200 p-6">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-3">
                      <Building2 className="h-6 w-6 text-gray-500" />
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900">
                          {selectedCompany.title}
                        </h3>
                        <p className="text-gray-600">#{selectedCompany.company_number}</p>
                      </div>
                    </div>
                    
                    {selectedCompany.address && (
                      <div className="flex items-start gap-2 mb-2">
                        <MapPin className="h-4 w-4 text-gray-400 mt-0.5" />
                        <div>
                          <p className="text-sm text-gray-700">
                            {selectedCompany.address.address_line_1}
                          </p>
                          {selectedCompany.address.locality && (
                            <p className="text-sm text-gray-700">
                              {selectedCompany.address.locality}
                              {selectedCompany.address.postal_code && ` ${selectedCompany.address.postal_code}`}
                            </p>
                          )}
                        </div>
                      </div>
                    )}
                    
                    {selectedCompany.date_of_creation && (
                      <div className="flex items-center gap-2 mb-2">
                        <Calendar className="h-4 w-4 text-gray-400" />
                        <p className="text-sm text-gray-700">
                          Incorporated: {new Date(selectedCompany.date_of_creation).toLocaleDateString()}
                        </p>
                      </div>
                    )}
                  </div>
                  
                  <div className="flex flex-col items-end gap-2">
                    <Badge className={getStatusBadgeStyle(selectedCompany.company_status)}>
                      {formatCompanyStatus(selectedCompany.company_status)}
                    </Badge>
                    {selectedCompany.company_type && (
                      <p className="text-sm text-gray-600">
                        {selectedCompany.company_type}
                      </p>
                    )}
                    <Button 
                      className="bg-black hover:bg-gray-800 text-white mt-2"
                      onClick={() => setShowDirectorDetails(true)}
                    >
                      View Full Details
                      <ArrowRight className="h-4 w-4 ml-2" />
                    </Button>
                  </div>
                </div>
              </Card>
              
              {/* Director Details Section - Task 4 Implementation */}
              {showDirectorDetails && (
                <div className="mt-6">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-xl font-semibold text-gray-900">Director & Officer Details</h2>
                    <Button 
                      variant="outline" 
                      size="sm" 
                      onClick={() => setShowDirectorDetails(false)}
                    >
                      Hide Details
                    </Button>
                  </div>
                  <DirectorDetails 
                    companyNumber={selectedCompany.company_number}
                    companyName={selectedCompany.title}
                  />
                </div>
              )}

              {/* AI Insights for Selected Company */}
              <AIInsights 
                companyData={{
                  company_number: selectedCompany.company_number,
                  title: selectedCompany.title,
                  company_status: selectedCompany.company_status,
                  company_type: selectedCompany.company_type,
                  date_of_creation: selectedCompany.date_of_creation,
                  address: selectedCompany.address,
                  description: selectedCompany.description
                }}
                className="mt-4"
              />
            </div>
          ) : (
            <div>
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-semibold text-gray-900">
                  {recentSearches.length > 0 ? "Recent Searches" : "Recent Searches"}
                </h2>
                <p className="text-sm text-gray-500">
                  {recentSearches.length > 0 ? "Your recently selected companies" : "No recent searches yet"}
                </p>
              </div>
              
              <div className="space-y-3">
                {recentSearches.length > 0 ? (
                  recentSearches.map((company) => (
                    <Card key={company.company_number} className="bg-white border border-gray-200 p-4 hover:border-gray-300 transition-colors cursor-pointer" onClick={() => setSelectedCompany(company)}>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <Building2 className="h-5 w-5 text-gray-400" />
                          <div>
                            <p className="font-semibold text-gray-900">{company.title}</p>
                            <p className="text-sm text-gray-500">#{company.company_number}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <Badge className={getStatusBadgeStyle(company.company_status)}>
                            {formatCompanyStatus(company.company_status)}
                          </Badge>
                          {company.company_type && (
                            <div className="text-right">
                              <p className="text-sm text-gray-500">Type</p>
                              <p className="font-medium text-gray-900 text-sm">{company.company_type}</p>
                            </div>
                          )}
                          <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                            <ArrowRight className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </Card>
                  ))
                ) : (
                  <div className="text-center py-8">
                    <Building2 className="h-12 w-12 text-gray-300 mx-auto mb-3" />
                    <p className="text-gray-500">Start searching to see your recent companies here</p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}