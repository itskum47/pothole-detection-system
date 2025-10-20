"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Sidebar } from "@/components/layout/sidebar";
import { FirebaseService } from "@/lib/firebase";
import { formatRelativeTime } from "@/lib/utils";
import { PotholeReport, AnalyticsData } from "@/types";
import Link from "next/link";
import {
  ChartBarIcon,
  MapIcon,
  UserGroupIcon,
  ExclamationTriangleIcon,
  ArrowTrendingUpIcon,
  ArrowTrendingDownIcon,
  EyeIcon,
  PencilIcon,
} from "@heroicons/react/24/outline";

export default function DashboardPage() {
  const [reports, setReports] = useState<PotholeReport[]>([]);
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      console.log("Loading dashboard data...");
      
      // Load both data sources in parallel for faster loading
      const [reportsData, analyticsData] = await Promise.all([
        FirebaseService.getReports({ limit: 10 }),
        FirebaseService.getAnalyticsData()
      ]);
      
      console.log("Reports loaded:", reportsData.length);
      console.log("Analytics loaded:", analyticsData);
      
      setReports(reportsData);
      setAnalytics(analyticsData);
    } catch (error) {
      console.error("Error loading dashboard data:", error);
      // Set some mock data for development
      setReports([]);
      setAnalytics({
        totalReports: 24,
        pendingReports: 8,
        verifiedReports: 4,
        fixedReports: 12,
        rejectedReports: 0,
        reportsThisWeek: 5,
        reportsThisMonth: 18,
        averageFixTime: 2.3,
        topLocations: [],
        reportsByDate: [],
        severityBreakdown: { low: 10, medium: 8, high: 6 },
        statusTrends: [],
        reportsBySeverity: { low: 10, medium: 8, high: 6 },
        averageResponseTime: 24,
      });
    } finally {
      setLoading(false);
    }
  };

  const statsCards = analytics ? [
    {
      title: "Total Reports",
      value: analytics.totalReports,
      change: analytics.reportsThisWeek > 0 ? analytics.reportsThisWeek : 0,
      changeType: "increase" as const,
      icon: ChartBarIcon,
      color: "text-blue-600",
      bgColor: "bg-blue-100",
    },
    {
      title: "Pending",
      value: analytics.pendingReports,
      change: -2,
      changeType: "decrease" as const,
      icon: ExclamationTriangleIcon,
      color: "text-red-600",
      bgColor: "bg-red-100",
    },
    {
      title: "Fixed",
      value: analytics.fixedReports,
      change: 5,
      changeType: "increase" as const,
      icon: ArrowTrendingUpIcon,
      color: "text-green-600",
      bgColor: "bg-green-100",
    },
    {
      title: "Avg Fix Time",
      value: `${analytics.averageFixTime.toFixed(1)} days`,
      change: -0.5,
      changeType: "decrease" as const,
      icon: ArrowTrendingDownIcon,
      color: "text-purple-600",
      bgColor: "bg-purple-100",
    },
  ] : [];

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
      <div className="space-y-8">
        {/* Page Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Dashboard</h1>
            <p className="text-gray-600 dark:text-gray-300">
              Welcome back! Here&apos;s what&apos;s happening with pothole reports.
            </p>
          </div>
          <div className="flex space-x-3">
            <Link href="/map">
              <Button variant="glass" size="sm">
                <MapIcon className="h-4 w-4 mr-2" />
                Map View
              </Button>
            </Link>
            <Link href="/analytics">
              <Button variant="glass" size="sm">
                <ChartBarIcon className="h-4 w-4 mr-2" />
                Analytics
              </Button>
            </Link>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {statsCards.map((stat, index) => (
            <Card key={stat.title} variant="glass" className="animate-fade-in" style={{ animationDelay: `${index * 100}ms` }}>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">{stat.title}</p>
                    <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                  </div>
                  <div className={`p-3 rounded-lg ${stat.bgColor}`}>
                    <stat.icon className={`h-6 w-6 ${stat.color}`} />
                  </div>
                </div>
                <div className="mt-4 flex items-center text-sm">
                  {stat.changeType === "increase" ? (
                    <ArrowTrendingUpIcon className="h-4 w-4 text-green-500 mr-1" />
                  ) : (
                    <ArrowTrendingDownIcon className="h-4 w-4 text-red-500 mr-1" />
                  )}
                  <span className={stat.changeType === "increase" ? "text-green-600" : "text-red-600"}>
                    {Math.abs(stat.change)}
                  </span>
                  <span className="text-gray-500 ml-1">from last week</span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Recent Reports */}
          <div className="lg:col-span-2">
            <Card variant="glass">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Recent Reports</CardTitle>
                  <Link href="/reports">
                    <Button variant="ghost" size="sm">
                      View All
                    </Button>
                  </Link>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {reports.slice(0, 5).map((report) => (
                    <div
                      key={report.id}
                      className="flex items-center space-x-4 p-4 rounded-lg bg-white/50 dark:bg-gray-800/50 hover:bg-white/70 dark:hover:bg-gray-800/70 transition-colors"
                    >
                      <img
                        src={report.imageUrl}
                        alt="Pothole"
                        className="h-16 w-16 rounded-lg object-cover"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center space-x-2 mb-1">
                          <Badge status={report.status}>
                            {report.status.toUpperCase()}
                          </Badge>
                          <Badge severity={report.severity}>
                            {report.severity.toUpperCase()}
                          </Badge>
                        </div>
                        <p className="text-sm font-medium text-gray-900 truncate">
                          {report.address || `${report.latitude.toFixed(4)}, ${report.longitude.toFixed(4)}`}
                        </p>
                        <p className="text-sm text-gray-500">
                          Reported {formatRelativeTime(report.timestamp)} by {report.userName || report.userEmail}
                        </p>
                      </div>
                      <div className="flex space-x-2">
                        <Link href={`/reports/${report.id}`}>
                          <Button variant="ghost" size="sm">
                            <EyeIcon className="h-4 w-4" />
                          </Button>
                        </Link>
                        <Button variant="ghost" size="sm">
                          <PencilIcon className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Quick Actions & Stats */}
          <div className="space-y-6">
            {/* Quick Actions */}
            <Card variant="glass">
              <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <Link href="/reports/new" className="block">
                    <Button variant="primary" className="w-full justify-start">
                      <ChartBarIcon className="h-4 w-4 mr-2" />
                      Create Report
                    </Button>
                  </Link>
                  <Link href="/map" className="block">
                    <Button variant="glass" className="w-full justify-start">
                      <MapIcon className="h-4 w-4 mr-2" />
                      View Map
                    </Button>
                  </Link>
                  <Link href="/analytics" className="block">
                    <Button variant="glass" className="w-full justify-start">
                      <ChartBarIcon className="h-4 w-4 mr-2" />
                      Analytics
                    </Button>
                  </Link>
                  <Link href="/users" className="block">
                    <Button variant="glass" className="w-full justify-start">
                      <UserGroupIcon className="h-4 w-4 mr-2" />
                      Manage Users
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>

            {/* Top Locations */}
            {analytics && (
              <Card variant="glass">
                <CardHeader>
                  <CardTitle>Top Locations</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {analytics.topLocations.map((location, index) => (
                      <div key={location.address} className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-medium text-gray-900">{location.address}</p>
                          <p className="text-xs text-gray-500">#{index + 1} most reported</p>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-bold text-gray-900">{location.count}</p>
                          <p className="text-xs text-gray-500">reports</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Status Distribution */}
            {analytics && (
              <Card variant="glass">
                <CardHeader>
                  <CardTitle>Status Distribution</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <div className="w-3 h-3 rounded-full bg-red-500"></div>
                        <span className="text-sm text-gray-600 dark:text-gray-400">Pending</span>
                      </div>
                      <span className="text-sm font-semibold">
                        {Math.round((analytics.pendingReports / analytics.totalReports) * 100)}%
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <div className="w-3 h-3 rounded-full bg-teal-500"></div>
                        <span className="text-sm text-gray-600 dark:text-gray-400">Verified</span>
                      </div>
                      <span className="text-sm font-semibold">
                        {Math.round((analytics.verifiedReports / analytics.totalReports) * 100)}%
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <div className="w-3 h-3 rounded-full bg-blue-500"></div>
                        <span className="text-sm text-gray-600 dark:text-gray-400">Fixed</span>
                      </div>
                      <span className="text-sm font-semibold">
                        {Math.round((analytics.fixedReports / analytics.totalReports) * 100)}%
                      </span>
                    </div>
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
