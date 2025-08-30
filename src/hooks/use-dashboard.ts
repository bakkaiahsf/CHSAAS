import { useState, useEffect } from "react";

export interface DashboardData {
  user: {
    id: string;
    name: string;
    email: string;
    lastLoginAt: string | null;
  };
  watchlist: Array<{
    companyNumber: string;
    companyName: string | null;
    status: string | null;
    incorporationDate: string | null;
    sicCodes: string | null;
    addedAt: string;
  }>;
  recentSearches: Array<{
    id: string;
    searchQuery: string;
    companyNumber: string | null;
    companyName: string | null;
    searchedAt: string;
  }>;
  directorChanges: Array<{
    companyNumber: string;
    companyName: string | null;
    officerName: string | null;
    role: string | null;
    appointedOn: string | null;
    resignedOn: string | null;
  }>;
  statistics: {
    totalCompaniesWatched: number;
    totalSearches: number;
    alerts: number;
    newDirectorChanges: number;
  };
}

export function useDashboard() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchDashboard = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await fetch("/api/dashboard");
      
      if (!response.ok) {
        throw new Error(`Failed to fetch dashboard: ${response.status}`);
      }
      
      const dashboardData = await response.json();
      setData(dashboardData);
    } catch (err) {
      console.error("Dashboard fetch error:", err);
      setError(err instanceof Error ? err.message : "Failed to load dashboard");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  return {
    data,
    loading,
    error,
    refetch: fetchDashboard,
  };
}