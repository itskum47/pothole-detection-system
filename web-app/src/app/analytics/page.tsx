"use client";

import { useEffect, useState } from "react";
import { Sidebar } from "@/components/layout/sidebar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { FirebaseService } from "@/lib/firebase";
import { formatRelativeTime } from "@/lib/utils";
import { PotholeReport } from "@/types";
import {
  ChartBarIcon,
  ArrowTrendingUpIcon,
  ArrowTrendingDownIcon,
  CalendarIcon,
  MapPinIcon,
  ExclamationTriangleIcon,
  CheckCircleIcon,
} from "@heroicons/react/24/outline";

interface TimeFilter {
  label: string;
  value: string;
  days: number;
}

const timeFilters: TimeFilter[] = [
  { label: "Last 7 Days", value: "7d", days: 7 },
  { label: "Last 30 Days", value: "30d", days: 30 },
  { label: "Last 90 Days", value: "90d", days: 90 },
  { label: "Last Year", value: "1y", days: 365 },
];

export default function AnalyticsPage() {
  const [reports, setReports] = useState<PotholeReport[]>([]);
  const [selectedTimeFilter, setSelectedTimeFilter] = useState<TimeFilter>(timeFilters[1]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, [selectedTimeFilter]);

  const loadData = async () => {
    setLoading(true);
    try {
      // Load reports
      const reportsData = await FirebaseService.getReports();
      setReports(reportsData);

      // Generate analytics - could be used for more complex analytics later
      await FirebaseService.getAnalyticsData();
    } catch (error) {
      console.error("Error loading analytics data:", error);
    } finally {
      setLoading(false);
    }
  };

  const filterReportsByTime = (reports: PotholeReport[], days: number) => {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - days);
    return reports.filter(report => new Date(report.timestamp) >= cutoffDate);
  };

  const getFilteredReports = () => {
    return filterReportsByTime(reports, selectedTimeFilter.days);
  };

  const calculateMetrics = (filteredReports: PotholeReport[]) => {
    const total = filteredReports.length;
    const statusCounts = filteredReports.reduce((acc, report) => {
      acc[report.status] = (acc[report.status] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    const severityCounts = filteredReports.reduce((acc, report) => {
      acc[report.severity] = (acc[report.severity] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    return {
      total,
      statusCounts,
      severityCounts,
      resolutionRate: total > 0 ? ((statusCounts.fixed || 0) / total * 100) : 0,
    };
  };

  const generateChartData = (filteredReports: PotholeReport[]) => {
    // Group reports by day
    const dailyReports = filteredReports.reduce((acc, report) => {
      const date = new Date(report.timestamp).toISOString().split('T')[0];
      acc[date] = (acc[date] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    // Create chart data for the last 30 days
    const chartData = [];
    for (let i = selectedTimeFilter.days - 1; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const dateStr = date.toISOString().split('T')[0];
      chartData.push({
        date: dateStr,
        reports: dailyReports[dateStr] || 0,
        label: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      });
    }

    return chartData;
  };

  if (loading) {
    return (
      <Sidebar>
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-500"></div>
        </div>
      </Sidebar>
    );
  }

  const filteredReports = getFilteredReports();
  const metrics = calculateMetrics(filteredReports);
  const chartData = generateChartData(filteredReports);

  return (
    <Sidebar>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Analytics</h1>
            <p className="text-gray-600">
              Comprehensive insights and trends analysis
            </p>
          </div>
          <div className="flex gap-2">
            {timeFilters.map((filter) => (
              <Button
                key={filter.value}
                variant={selectedTimeFilter.value === filter.value ? "primary" : "glass"}
                size="sm"
                onClick={() => setSelectedTimeFilter(filter)}
              >
                {filter.label}
              </Button>
            ))}
          </div>
        </div>

        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card variant="glass">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Total Reports</p>
                  <p className="text-2xl font-bold text-gray-900">{metrics.total}</p>
                </div>
                <div className="h-12 w-12 bg-blue-100 rounded-lg flex items-center justify-center">
                  <ChartBarIcon className="h-6 w-6 text-blue-600" />
                </div>
              </div>
              <div className="mt-4 flex items-center text-sm">
                <ArrowTrendingUpIcon className="h-4 w-4 text-green-500 mr-1" />
                <span className="text-green-600 font-medium">+12%</span>
                <span className="text-gray-600 ml-1">from last period</span>
              </div>
            </CardContent>
          </Card>

          <Card variant="glass">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Resolution Rate</p>
                  <p className="text-2xl font-bold text-gray-900">{metrics.resolutionRate.toFixed(1)}%</p>
                </div>
                <div className="h-12 w-12 bg-green-100 rounded-lg flex items-center justify-center">
                  <CheckCircleIcon className="h-6 w-6 text-green-600" />
                </div>
              </div>
              <div className="mt-4 flex items-center text-sm">
                <ArrowTrendingUpIcon className="h-4 w-4 text-green-500 mr-1" />
                <span className="text-green-600 font-medium">+5%</span>
                <span className="text-gray-600 ml-1">from last period</span>
              </div>
            </CardContent>
          </Card>

          <Card variant="glass">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">High Severity</p>
                  <p className="text-2xl font-bold text-gray-900">{metrics.severityCounts.high || 0}</p>
                </div>
                <div className="h-12 w-12 bg-red-100 rounded-lg flex items-center justify-center">
                  <ExclamationTriangleIcon className="h-6 w-6 text-red-600" />
                </div>
              </div>
              <div className="mt-4 flex items-center text-sm">
                <ArrowTrendingDownIcon className="h-4 w-4 text-red-500 mr-1" />
                <span className="text-red-600 font-medium">-3%</span>
                <span className="text-gray-600 ml-1">from last period</span>
              </div>
            </CardContent>
          </Card>

          <Card variant="glass">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Avg. Response Time</p>
                  <p className="text-2xl font-bold text-gray-900">2.4</p>
                  <p className="text-xs text-gray-500">days</p>
                </div>
                <div className="h-12 w-12 bg-yellow-100 rounded-lg flex items-center justify-center">
                  <CalendarIcon className="h-6 w-6 text-yellow-600" />
                </div>
              </div>
              <div className="mt-4 flex items-center text-sm">
                <ArrowTrendingDownIcon className="h-4 w-4 text-green-500 mr-1" />
                <span className="text-green-600 font-medium">-15%</span>
                <span className="text-gray-600 ml-1">from last period</span>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Charts Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Reports Trend Chart */}
          <Card variant="glass">
            <CardHeader>
              <CardTitle>Reports Trend</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-64 flex items-end justify-center space-x-1">
                {chartData.map((day, index) => (
                  <div key={day.date} className="flex flex-col items-center">
                    <div
                      className="bg-gradient-to-t from-primary-500 to-primary-300 rounded-t-sm min-h-[4px] transition-all hover:from-primary-600 hover:to-primary-400"
                      style={{
                        height: `${Math.max(4, (day.reports / Math.max(...chartData.map(d => d.reports)) * 200))}px`,
                        width: '12px',
                      }}
                      title={`${day.label}: ${day.reports} reports`}
                    />
                    {index % Math.ceil(chartData.length / 6) === 0 && (
                      <span className="text-xs text-gray-500 mt-2 transform -rotate-45 origin-left">
                        {day.label}
                      </span>
                    )}
                  </div>
                ))}
              </div>
              <div className="mt-4 text-center text-sm text-gray-600">
                Daily reports over {selectedTimeFilter.label.toLowerCase()}
              </div>
            </CardContent>
          </Card>

          {/* Status Distribution */}
          <Card variant="glass">
            <CardHeader>
              <CardTitle>Status Distribution</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {Object.entries(metrics.statusCounts).map(([status, count]) => {
                  const percentage = metrics.total > 0 ? (count / metrics.total) * 100 : 0;
                  return (
                    <div key={status}>
                      <div className="flex justify-between items-center mb-2">
                        <Badge status={status as "pending" | "verified" | "fixed" | "rejected"} className="capitalize">
                          {status}
                        </Badge>
                        <span className="text-sm font-medium">{count} ({percentage.toFixed(1)}%)</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div
                          className="bg-gradient-to-r from-primary-500 to-primary-600 h-2 rounded-full transition-all"
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Severity Analysis & Recent Activity */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Severity Analysis */}
          <Card variant="glass">
            <CardHeader>
              <CardTitle>Severity Analysis</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {Object.entries(metrics.severityCounts).map(([severity, count]) => {
                  const percentage = metrics.total > 0 ? (count / metrics.total) * 100 : 0;
                  return (
                    <div key={severity}>
                      <div className="flex justify-between items-center mb-2">
                        <Badge severity={severity as "low" | "medium" | "high"} className="capitalize">
                          {severity}
                        </Badge>
                        <span className="text-sm font-medium">{count} ({percentage.toFixed(1)}%)</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div
                          className="bg-gradient-to-r from-secondary-500 to-secondary-600 h-2 rounded-full transition-all"
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          {/* Top Locations */}
          <Card variant="glass">
            <CardHeader>
              <CardTitle>Top Locations</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {filteredReports
                  .reduce((acc, report) => {
                    const location = report.address || `${report.latitude.toFixed(3)}, ${report.longitude.toFixed(3)}`;
                    acc[location] = (acc[location] || 0) + 1;
                    return acc;
                  }, {} as Record<string, number>)
                  && Object.entries(
                    filteredReports.reduce((acc, report) => {
                      const location = report.address || `${report.latitude.toFixed(3)}, ${report.longitude.toFixed(3)}`;
                      acc[location] = (acc[location] || 0) + 1;
                      return acc;
                    }, {} as Record<string, number>)
                  )
                  .sort(([,a], [,b]) => b - a)
                  .slice(0, 5)
                  .map(([location, count]) => (
                    <div key={location} className="flex items-center justify-between p-3 bg-white/30 rounded-lg">
                      <div className="flex items-center space-x-3">
                        <MapPinIcon className="h-5 w-5 text-gray-500" />
                        <span className="font-medium text-gray-900 truncate max-w-48">
                          {location}
                        </span>
                      </div>
                      <Badge variant="secondary">{count} reports</Badge>
                    </div>
                  ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Recent Activity */}
        <Card variant="glass">
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {filteredReports
                .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
                .slice(0, 10)
                .map((report) => (
                  <div key={report.id} className="flex items-center space-x-4 p-3 bg-white/30 rounded-lg">
                    <img
                      src={report.imageUrl}
                      alt="Pothole"
                      className="w-12 h-12 rounded-lg object-cover"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <Badge status={report.status} className="text-xs">
                          {report.status.toUpperCase()}
                        </Badge>
                        <Badge severity={report.severity} className="text-xs">
                          {report.severity.toUpperCase()}
                        </Badge>
                      </div>
                      <p className="text-sm font-medium text-gray-900 truncate">
                        {report.address || `${report.latitude.toFixed(4)}, ${report.longitude.toFixed(4)}`}
                      </p>
                      <p className="text-xs text-gray-500">
                        {formatRelativeTime(report.timestamp)} • {report.userName || report.userEmail}
                      </p>
                    </div>
                  </div>
                ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </Sidebar>
  );
}
