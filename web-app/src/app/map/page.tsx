"use client";

import { useEffect, useState, useMemo } from "react";
import dynamic from "next/dynamic";
import { Sidebar } from "@/components/layout/sidebar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { FirebaseService } from "@/lib/firebase";
import { formatRelativeTime } from "@/lib/utils";
import { PotholeReport } from "@/types";
import {
  MagnifyingGlassIcon,
  FunnelIcon,
  MapPinIcon,
  EyeIcon,
  XMarkIcon,
  ArrowPathIcon,
  UserIcon,
  ClockIcon,
} from "@heroicons/react/24/outline";

// Dynamic import for RealtimeMap to prevent SSR issues
const RealtimeMap = dynamic(() => import("@/components/map/realtime-map"), {
  ssr: false,
  loading: () => (
    <div className="flex items-center justify-center h-full bg-gray-100 dark:bg-gray-800 rounded-lg">
      <div className="text-center">
        <ArrowPathIcon className="h-8 w-8 animate-spin text-blue-600 mx-auto mb-2" />
        <p className="text-gray-600 dark:text-gray-400">Loading map...</p>
      </div>
    </div>
  ),
});

// Custom hook for debounced search
function useDebounced(value: string, delay: number) {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
}

export default function MapPage() {
  const [allReports, setAllReports] = useState<PotholeReport[]>([]);
  const [selectedReport, setSelectedReport] = useState<PotholeReport | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [loading, setLoading] = useState(true);
  const [userLocation, setUserLocation] = useState<{ latitude: number; longitude: number } | null>(null);

  // Debounce search input for better performance
  const debouncedSearchTerm = useDebounced(searchTerm, 300);

  // Optimized filtering with useMemo
  const filteredReports = useMemo(() => {
    let filtered = allReports;

    // Filter by status
    if (statusFilter !== "all") {
      filtered = filtered.filter((report: PotholeReport) => report.status === statusFilter);
    }

    // Filter by search term
    if (debouncedSearchTerm) {
      const searchLower = debouncedSearchTerm.toLowerCase();
      filtered = filtered.filter((report: PotholeReport) =>
        report.address?.toLowerCase().includes(searchLower) ||
        report.description?.toLowerCase().includes(searchLower) ||
        report.userName?.toLowerCase().includes(searchLower)
      );
    }

    return filtered;
  }, [allReports, debouncedSearchTerm, statusFilter]);

  useEffect(() => {
    initializeMap();
  }, []);

  const initializeMap = async () => {
    try {
      // Get user location
      const location = await FirebaseService.getUserLocation();
      setUserLocation(location);
      
      // Set up real-time subscription to all reports
      const unsubscribe = FirebaseService.subscribeToReports((reports) => {
        setAllReports(reports);
        setLoading(false);
      });

      // Return cleanup function - this won't actually be used in useEffect
      // but we'll handle cleanup in a separate useEffect
      return unsubscribe;
    } catch (error) {
      console.error("Error initializing map:", error);
      setLoading(false);
    }
  };

  const refreshData = () => {
    setLoading(true);
    initializeMap();
  };

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      // ESC to close selected report
      if (event.key === 'Escape' && selectedReport) {
        setSelectedReport(null);
      }
      // R to refresh
      if (event.key === 'r' && (event.metaKey || event.ctrlKey)) {
        event.preventDefault();
        refreshData();
      }
      // / to focus search
      if (event.key === '/' && !event.metaKey && !event.ctrlKey) {
        event.preventDefault();
        const searchInput = document.querySelector('input[placeholder*="Search"]') as HTMLInputElement;
        searchInput?.focus();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedReport]);

  if (loading) {
    return (
      <Sidebar>
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-500"></div>
        </div>
      </Sidebar>
    );
  }

  return (
    <Sidebar>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
              Interactive Map
            </h1>
            <p className="text-gray-600 dark:text-gray-300">
              Real-time pothole locations and details
            </p>
          </div>
          <div className="flex items-center space-x-2">
            <Button variant="ghost" size="sm" onClick={refreshData}>
              <ArrowPathIcon className="h-4 w-4 mr-2" />
              Refresh
            </Button>
          </div>
        </div>

        {/* Filters */}
        <Card variant="glass">
          <CardContent className="p-4">
            <div className="flex flex-col sm:flex-row gap-4">
              {/* Search */}
              <div className="relative flex-1">
                <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400 dark:text-gray-500" />
                <Input
                  type="text"
                  placeholder="Search by location, description, or reporter..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>

              {/* Status Filter */}
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-primary-500"
              >
                <option value="all">All Statuses</option>
                <option value="pending">Pending</option>
                <option value="verified">Verified</option>
                <option value="fixed">Fixed</option>
                <option value="rejected">Rejected</option>
              </select>
            </div>
            
            <div className="flex items-center text-sm text-gray-600 dark:text-gray-400 mt-2">
              <FunnelIcon className="h-4 w-4 mr-1" />
              Showing {filteredReports.length} of {allReports.length} reports
            </div>
          </CardContent>
        </Card>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card variant="glass">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Pending</p>
                  <p className="text-2xl font-bold text-red-600">
                    {allReports.filter((r: PotholeReport) => r.status === 'pending').length}
                  </p>
                </div>
                <div className="h-8 w-8 bg-red-100 dark:bg-red-900/20 rounded-full flex items-center justify-center">
                  <div className="h-4 w-4 bg-red-500 rounded-full"></div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card variant="glass">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Verified</p>
                  <p className="text-2xl font-bold text-blue-600">
                    {allReports.filter((r: PotholeReport) => r.status === 'verified').length}
                  </p>
                </div>
                <div className="h-8 w-8 bg-blue-100 dark:bg-blue-900/20 rounded-full flex items-center justify-center">
                  <div className="h-4 w-4 bg-blue-500 rounded-full"></div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card variant="glass">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Fixed</p>
                  <p className="text-2xl font-bold text-green-600">
                    {allReports.filter((r: PotholeReport) => r.status === 'fixed').length}
                  </p>
                </div>
                <div className="h-8 w-8 bg-green-100 dark:bg-green-900/20 rounded-full flex items-center justify-center">
                  <div className="h-4 w-4 bg-green-500 rounded-full"></div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card variant="glass">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Total</p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                    {allReports.length}
                  </p>
                </div>
                <div className="h-8 w-8 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center">
                  <MapPinIcon className="h-4 w-4 text-gray-600 dark:text-gray-400" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Map and Details */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Map */}
          <div className="lg:col-span-2">
            <Card variant="glass">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center">
                    <MapPinIcon className="h-5 w-5 mr-2" />
                    Real-time Map
                  </CardTitle>
                  <Button
                    onClick={async () => {
                      await FirebaseService.createSampleData();
                    }}
                    variant="secondary"
                    size="sm"
                  >
                    Add Sample Data
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <RealtimeMap
                  onReportSelect={setSelectedReport}
                  selectedReport={selectedReport}
                  height="500px"
                  showUserLocation={true}
                  enableLocationTracking={true}
                />
              </CardContent>
            </Card>
          </div>

          {/* Report Details or List */}
          <div className="lg:col-span-1">
            {selectedReport ? (
              <Card variant="glass">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle>Report Details</CardTitle>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setSelectedReport(null)}
                    >
                      <XMarkIcon className="h-4 w-4" />
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center space-x-2">
                    <Badge status={selectedReport.status}>
                      {selectedReport.status.toUpperCase()}
                    </Badge>
                    <Badge severity={selectedReport.severity}>
                      {selectedReport.severity.toUpperCase()}
                    </Badge>
                  </div>

                  {selectedReport.imageUrl && (
                    <img
                      src={selectedReport.imageUrl}
                      alt="Pothole"
                      className="w-full h-48 object-cover rounded-lg"
                    />
                  )}

                  <div className="space-y-3">
                    <div className="flex items-start space-x-2">
                      <MapPinIcon className="h-4 w-4 mt-1 text-gray-500" />
                      <div>
                        <p className="text-sm font-medium">Location</p>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          {selectedReport.address || 
                            `${selectedReport.latitude.toFixed(4)}, ${selectedReport.longitude.toFixed(4)}`}
                        </p>
                      </div>
                    </div>

                    {selectedReport.description && (
                      <div>
                        <p className="text-sm font-medium">Description</p>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          {selectedReport.description}
                        </p>
                      </div>
                    )}

                    <div className="flex items-center space-x-2">
                      <UserIcon className="h-4 w-4 text-gray-500" />
                      <div>
                        <p className="text-sm font-medium">Reported by</p>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          {selectedReport.userName || selectedReport.userEmail}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center space-x-2">
                      <ClockIcon className="h-4 w-4 text-gray-500" />
                      <div>
                        <p className="text-sm font-medium">Reported</p>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          {formatRelativeTime(selectedReport.timestamp)}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="flex space-x-2">
                    <Button variant="primary" className="flex-1">
                      <EyeIcon className="h-4 w-4 mr-2" />
                      View Full Report
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ) : (
              <Card variant="glass">
                <CardHeader>
                  <CardTitle>Recent Reports</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3 max-h-96 overflow-y-auto custom-scrollbar">
                    {filteredReports.slice(0, 10).map((report: PotholeReport) => (
                      <div
                        key={report.id}
                        className="p-3 rounded-lg bg-white/50 dark:bg-gray-800/50 hover:bg-white/70 dark:hover:bg-gray-800/70 transition-colors cursor-pointer"
                        onClick={() => setSelectedReport(report)}
                      >
                        <div className="flex items-start justify-between mb-2">
                          <div className="flex items-center space-x-2">
                            <Badge status={report.status}>
                              {report.status.toUpperCase()}
                            </Badge>
                            <Badge severity={report.severity}>
                              {report.severity.toUpperCase()}
                            </Badge>
                          </div>
                        </div>
                        
                        <p className="text-sm font-medium text-gray-900 dark:text-gray-100 mb-1">
                          {report.address || `${report.latitude.toFixed(4)}, ${report.longitude.toFixed(4)}`}
                        </p>
                        
                        <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
                          <span>{report.userName || report.userEmail}</span>
                          <span>{formatRelativeTime(report.timestamp)}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </Sidebar>
  );
}
