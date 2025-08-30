"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { User, Eye, Shield } from "lucide-react";

// Simple test data matching what we see in the screenshot
const testOfficers = [
  {
    officer_id: "test-1",
    name: "KAPOOR, Anneka",
    officer_role: "director",
    nationality: "British",
    appointed_on: "2015-06-15",
    risk_score: 0,
    risk_flags: [],
    anomaly_indicators: [],
  },
  {
    officer_id: "test-2", 
    name: "KAPOOR, Chetan",
    officer_role: "director",
    nationality: "British",
    appointed_on: "2015-06-15",
    risk_score: 0,
    risk_flags: [],
    anomaly_indicators: [],
  }
];

interface TestOfficer {
  officer_id: string;
  name: string;
  officer_role: string;
  nationality: string;
  appointed_on: string;
  risk_score: number;
  risk_flags: string[];
  anomaly_indicators: string[];
}

export default function TestDirectorsPage() {
  const [selectedOfficer, setSelectedOfficer] = useState<TestOfficer | null>(null);

  const handleOfficerSelect = (officer: TestOfficer) => {
    console.log('Officer selected:', officer);
    setSelectedOfficer(officer);
    alert(`Selected: ${officer.name}`);
  };

  const getRoleColor = () => {
    return "bg-blue-100 text-blue-800 border-blue-200";
  };

  const getRiskColor = (level: string) => {
    switch (level) {
      case 'Low': return 'text-green-600';
      default: return 'text-green-600';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="container mx-auto">
        <h1 className="text-2xl font-bold mb-8">Test Directors Component</h1>
        
        <Card>
          <CardHeader>
            <CardTitle>Officers & Directors ({testOfficers.length})</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {testOfficers.map((officer) => (
                <div
                  key={officer.officer_id}
                  className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors border"
                  style={{ minHeight: '80px' }}
                >
                  <div className="flex-1">
                    <div className="flex items-center gap-3">
                      <User className="h-5 w-5 text-gray-500" />
                      <div>
                        <h3 className="font-semibold text-gray-900">{officer.name}</h3>
                        <div className="flex items-center gap-2 mt-1">
                          <Badge className={getRoleColor()}>
                            {officer.officer_role}
                          </Badge>
                          <span className="text-xs text-gray-600">🇬🇧 {officer.nationality}</span>
                          <span className="text-xs text-gray-600">📅 Since {new Date(officer.appointed_on).toLocaleDateString()}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-3 bg-yellow-100 p-2 rounded">
                    <div className="text-xs bg-red-500 text-white px-2 py-1 rounded">TEST BUTTONS</div>
                    
                    {/* Risk Score */}
                    <div className="text-center">
                      <div className={`text-lg font-bold ${getRiskColor('Low')}`}>
                        {officer.risk_score}%
                      </div>
                      <div className="text-xs text-gray-500">Risk Score</div>
                    </div>
                    
                    {/* Test buttons */}
                    <Button
                      variant="default"
                      size="sm"
                      onClick={() => alert(`Risk Profile: ${officer.name}`)}
                      className="gap-2 bg-red-600 hover:bg-red-700 text-white"
                    >
                      <Shield className="h-4 w-4" />
                      Risk Profile
                    </Button>
                    
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleOfficerSelect(officer)}
                      className="gap-2"
                    >
                      <Eye className="h-4 w-4" />
                      View Details
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {selectedOfficer && (
          <Card className="mt-6">
            <CardHeader>
              <CardTitle>Selected Officer Debug Info</CardTitle>
            </CardHeader>
            <CardContent>
              <pre className="bg-gray-100 p-4 rounded text-sm">
                {JSON.stringify(selectedOfficer, null, 2)}
              </pre>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}