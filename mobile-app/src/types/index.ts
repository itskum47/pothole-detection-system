export interface User {
  uid: string;
  email: string;
  displayName: string;
  photoURL?: string;
  role: 'user' | 'admin';
  createdAt: Date;
}

export interface PotholeReport {
  id: string;
  userId: string;
  imageUrl: string;
  latitude: number;
  longitude: number;
  address?: string;
  status: 'pending' | 'verified' | 'fixed' | 'rejected';
  severity: 'low' | 'medium' | 'high';
  description?: string;
  timestamp: Date;
  updatedAt?: Date;
}

export interface Location {
  latitude: number;
  longitude: number;
  address?: string;
}

export interface CameraImage {
  uri: string;
  width: number;
  height: number;
  fileSize?: number;
  type?: string;
}

export interface NavigationProps {
  navigation: any;
  route: any;
}

export interface FirebaseConfig {
  apiKey: string;
  authDomain: string;
  projectId: string;
  storageBucket: string;
  messagingSenderId: string;
  appId: string;
}

export type StatusColor = {
  pending: string;
  verified: string;
  fixed: string;
  rejected: string;
};

export type SeverityLevel = 'low' | 'medium' | 'high';
