export interface User {
  uid: string;
  email: string;
  displayName: string;
  photoURL?: string;
  role: 'user' | 'admin';
  createdAt: Date;
  lastLoginAt?: Date;
}

export interface PotholeReport {
  id: string;
  userId: string;
  userEmail?: string;
  userName?: string;
  imageUrl: string;
  latitude: number;
  longitude: number;
  address?: string;
  status: 'pending' | 'verified' | 'fixed' | 'rejected';
  severity: 'low' | 'medium' | 'high';
  description?: string;
  timestamp: Date;
  updatedAt?: Date;
  assignedTo?: string;
  estimatedFixDate?: Date;
  actualFixDate?: Date;
  cost?: number;
  priority?: number;
  category?: string;
}

export interface Location {
  latitude: number;
  longitude: number;
  address?: string;
}

export interface FilterOptions {
  status?: string[];
  severity?: string[];
  dateRange?: {
    start: Date;
    end: Date;
  };
  location?: {
    center: Location;
    radius: number; // in kilometers
  };
  search?: string;
}

export interface AnalyticsData {
  totalReports: number;
  pendingReports: number;
  verifiedReports: number;
  fixedReports: number;
  rejectedReports: number;
  averageFixTime: number; // in days
  reportsThisWeek: number;
  reportsThisMonth: number;
  topLocations: Array<{
    address: string;
    count: number;
    coordinates: Location;
  }>;
  reportsByDate: Array<{
    date: string;
    count: number;
    status: Record<string, number>;
  }>;
  reportsBySeverity: Record<string, number>;
  severityBreakdown: Record<string, number>;
  statusTrends: Array<{
    date: string;
    pending: number;
    verified: number;
    fixed: number;
    rejected: number;
  }>;
  averageResponseTime: number; // in hours
}

export interface MapMarker {
  id: string;
  position: Location;
  status: string;
  severity: string;
  title: string;
  description?: string;
}

export interface FirebaseConfig {
  apiKey: string;
  authDomain: string;
  projectId: string;
  storageBucket: string;
  messagingSenderId: string;
  appId: string;
}

export interface NotificationSettings {
  newReports: boolean;
  statusUpdates: boolean;
  weeklyDigest: boolean;
  emergencyAlerts: boolean;
}

export interface AdminSettings {
  autoApproval: boolean;
  requirePhotoVerification: boolean;
  minSeverityForAlert: 'low' | 'medium' | 'high';
  maxReportsPerUser: number;
  approvalWorkflow: boolean;
}

export type StatusColor = {
  pending: string;
  verified: string;
  fixed: string;
  rejected: string;
};

export type SeverityLevel = 'low' | 'medium' | 'high';

export interface DashboardStats {
  title: string;
  value: number | string;
  change?: number;
  changeType?: 'increase' | 'decrease';
  icon: string;
  color: string;
}
