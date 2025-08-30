"use client";

import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Brain, 
  Lightbulb, 
  AlertTriangle, 
  CheckCircle, 
  TrendingUp,
  Loader2,
  ChevronDown,
  ChevronUp,
  Info
} from "lucide-react";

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
  disclaimer?: string;
}

interface AIInsightsProps {
  companyData: CompanyData;
  className?: string;
}

export function AIInsights({ companyData, className }: AIInsightsProps) {
  const [analysis, setAnalysis] = useState<AIAnalysis | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [expanded, setExpanded] = useState(false);
  const [analyzed, setAnalyzed] = useState(false);

  const analyzeCompany = async () => {
    if (analyzed && analysis) {
      setExpanded(!expanded);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/search/analyze', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ companyData }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to analyze company');
      }

      const analysisData: AIAnalysis = await response.json();
      setAnalysis(analysisData);
      setAnalyzed(true);
      setExpanded(true);
    } catch (err) {
      console.error('AI analysis error:', err);
      setError(err instanceof Error ? err.message : 'Failed to analyze company');
    } finally {
      setLoading(false);
    }
  };

  const hasAnyContent = analysis && (
    analysis.insights.length > 0 || 
    analysis.suggestions.length > 0 || 
    analysis.riskFactors.length > 0 || 
    analysis.recommendations.length > 0
  );

  return (
    <Card className={`bg-gradient-to-r from-purple-50 to-blue-50 border-purple-200 ${className}`}>
      <div className="p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Brain className="h-5 w-5 text-purple-600" />
            <h3 className="font-semibold text-gray-900">AI Insights</h3>
            {analyzed && (
              <Badge variant="secondary" className="bg-purple-100 text-purple-700 text-xs">
                Powered by AI
              </Badge>
            )}
          </div>
          
          <Button
            variant={analyzed ? "ghost" : "default"}
            size="sm"
            onClick={analyzeCompany}
            disabled={loading}
            className={analyzed 
              ? "text-blue-700 hover:text-blue-800 hover:bg-blue-50" 
              : "bg-blue-600 hover:bg-blue-700 text-white shadow-sm font-medium"
            }
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Analyzing...
              </>
            ) : analyzed ? (
              <>
                {expanded ? (
                  <ChevronUp className="h-4 w-4 mr-2" />
                ) : (
                  <ChevronDown className="h-4 w-4 mr-2" />
                )}
                {expanded ? "Collapse" : "View Insights"}
              </>
            ) : (
              <>
                <Brain className="h-4 w-4 mr-2" />
                Analyze Company
              </>
            )}
          </Button>
        </div>

        {error && (
          <div className="mt-3 p-3 bg-red-50 border border-red-200 rounded-lg">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-red-500" />
              <p className="text-sm text-red-700">{error}</p>
            </div>
          </div>
        )}

        {expanded && hasAnyContent && (
          <div className="mt-4 space-y-4">
            {/* Key Insights */}
            {analysis.insights.length > 0 && (
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Lightbulb className="h-4 w-4 text-blue-600" />
                  <h4 className="font-medium text-gray-900">Key Insights</h4>
                </div>
                <div className="space-y-2">
                  {analysis.insights.map((insight, index) => (
                    <div key={index} className="bg-white/70 p-3 rounded border border-blue-100">
                      <p className="text-sm text-gray-700">{insight}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Risk Factors */}
            {analysis.riskFactors.length > 0 && (
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <AlertTriangle className="h-4 w-4 text-red-500" />
                  <h4 className="font-medium text-gray-900">Risk Factors</h4>
                </div>
                <div className="space-y-2">
                  {analysis.riskFactors.map((risk, index) => (
                    <div key={index} className="bg-red-50 p-3 rounded border border-red-200">
                      <p className="text-sm text-red-700">{risk}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Suggestions */}
            {analysis.suggestions.length > 0 && (
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <TrendingUp className="h-4 w-4 text-green-600" />
                  <h4 className="font-medium text-gray-900">AI Suggestions</h4>
                </div>
                <div className="space-y-2">
                  {analysis.suggestions.map((suggestion, index) => (
                    <div key={index} className="bg-green-50 p-3 rounded border border-green-200">
                      <p className="text-sm text-green-700">{suggestion}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Recommendations */}
            {analysis.recommendations.length > 0 && (
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <CheckCircle className="h-4 w-4 text-purple-600" />
                  <h4 className="font-medium text-gray-900">Recommendations</h4>
                </div>
                <div className="space-y-2">
                  {analysis.recommendations.map((rec, index) => (
                    <div key={index} className="bg-white/70 p-3 rounded border border-purple-100">
                      <p className="text-sm font-medium text-gray-900">{rec.action}</p>
                      <p className="text-xs text-gray-600 mt-1">{rec.reason}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Group View Suggestion */}
            {analysis.groupViewSuggestion?.suggested && (
              <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                <div className="flex items-start gap-2">
                  <TrendingUp className="h-4 w-4 text-blue-600 mt-0.5" />
                  <div className="flex-1">
                    <p className="text-sm font-medium text-blue-900">
                      Consider Group View
                    </p>
                    <p className="text-xs text-blue-700 mt-1">
                      {analysis.groupViewSuggestion.reason}
                    </p>
                  </div>
                  <Button 
                    size="sm" 
                    className="bg-blue-600 hover:bg-blue-700 text-white text-xs"
                  >
                    View Group
                  </Button>
                </div>
              </div>
            )}

            {/* Disclaimer */}
            {analysis.disclaimer && (
              <div className="bg-gray-50 p-3 rounded border border-gray-200">
                <div className="flex items-start gap-2">
                  <Info className="h-4 w-4 text-gray-500 mt-0.5 flex-shrink-0" />
                  <p className="text-xs text-gray-600">{analysis.disclaimer}</p>
                </div>
              </div>
            )}
          </div>
        )}

        {!analyzed && !loading && (
          <div className="mt-3">
            <p className="text-sm text-gray-600">
              Get AI-powered insights about this company based on Companies House data
            </p>
          </div>
        )}
      </div>
    </Card>
  );
}