import { initializeApp } from 'firebase/app';
import {
  getAuth,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithPopup,
  GoogleAuthProvider,
  signOut,
  User as FirebaseUser,
  onAuthStateChanged,
} from 'firebase/auth';
import {
  getFirestore,
  collection,
  addDoc,
  getDocs,
  doc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  limit,
  getDoc,
  serverTimestamp,
  onSnapshot,
  GeoPoint,
  QuerySnapshot,
  DocumentData,
} from 'firebase/firestore';
import {
  getStorage,
  ref,
  uploadBytes,
  getDownloadURL,
  deleteObject,
} from 'firebase/storage';
import { User, PotholeReport, FirebaseConfig, AnalyticsData } from '@/types';

// Firebase configuration - replace with your actual config
const firebaseConfig: FirebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY || 'your-api-key',
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN || 'your-project.firebaseapp.com',
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || 'your-project-id',
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET || 'your-project.appspot.com',
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || 'your-sender-id',
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID || 'your-app-id',
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const firestore = getFirestore(app);
export const storage = getStorage(app);

// Google Auth Provider
const googleProvider = new GoogleAuthProvider();

export class FirebaseService {
  // Authentication Methods
  static async signInWithEmail(email: string, password: string): Promise<User> {
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const user = await this.getUserProfile(userCredential.user.uid);
      if (!user) {
        throw new Error('User profile not found');
      }
      return user;
    } catch (error) {
      console.error('Sign in error:', error);
      throw new Error('Failed to sign in');
    }
  }

  static async signUpWithEmail(email: string, password: string, displayName: string): Promise<User> {
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const userData: Omit<User, 'uid'> = {
        email,
        displayName,
        role: 'user',
        createdAt: new Date(),
        lastLoginAt: new Date(),
      };
      
      await this.createUserProfile(userCredential.user.uid, userData);
      return { uid: userCredential.user.uid, ...userData };
    } catch (error) {
      console.error('Sign up error:', error);
      throw new Error('Failed to create account');
    }
  }

  static async signInWithGoogle(): Promise<User> {
    try {
      const result = await signInWithPopup(auth, googleProvider);
      let user = await this.getUserProfile(result.user.uid);
      
      if (!user) {
        // Create new user profile if it doesn't exist
        const userData: Omit<User, 'uid'> = {
          email: result.user.email || '',
          displayName: result.user.displayName || '',
          photoURL: result.user.photoURL || undefined,
          role: 'user',
          createdAt: new Date(),
          lastLoginAt: new Date(),
        };
        
        await this.createUserProfile(result.user.uid, userData);
        user = { uid: result.user.uid, ...userData };
      }
      
      return user;
    } catch (error) {
      console.error('Google sign in error:', error);
      throw new Error('Failed to sign in with Google');
    }
  }

  static async signOut(): Promise<void> {
    try {
      await signOut(auth);
    } catch (error) {
      console.error('Sign out error:', error);
      throw new Error('Failed to sign out');
    }
  }

  static onAuthStateChanged(callback: (user: User | null) => void): () => void {
    return onAuthStateChanged(auth, async (firebaseUser: FirebaseUser | null) => {
      if (firebaseUser) {
        try {
          const user = await this.getUserProfile(firebaseUser.uid);
          callback(user);
        } catch (error) {
          console.error('Error fetching user profile:', error);
          callback(null);
        }
      } else {
        callback(null);
      }
    });
  }

  // User Profile Methods
  static async createUserProfile(uid: string, userData: Omit<User, 'uid'>): Promise<void> {
    try {
      await addDoc(collection(firestore, 'users'), {
        uid,
        ...userData,
        createdAt: serverTimestamp(),
        lastLoginAt: serverTimestamp(),
      });
    } catch (error) {
      console.error('Error creating user profile:', error);
      throw new Error('Failed to create user profile');
    }
  }

  static async getUserProfile(uid: string): Promise<User | null> {
    try {
      const q = query(collection(firestore, 'users'), where('uid', '==', uid));
      const querySnapshot = await getDocs(q);
      
      if (querySnapshot.empty) {
        return null;
      }
      
      const userData = querySnapshot.docs[0].data();
      return {
        ...userData,
        createdAt: userData.createdAt?.toDate() || new Date(),
        lastLoginAt: userData.lastLoginAt?.toDate() || new Date(),
      } as User;
    } catch (error) {
      console.error('Error fetching user profile:', error);
      return null;
    }
  }

  static async updateUserProfile(uid: string, updates: Partial<User>): Promise<void> {
    try {
      const q = query(collection(firestore, 'users'), where('uid', '==', uid));
      const querySnapshot = await getDocs(q);
      
      if (!querySnapshot.empty) {
        const userDoc = querySnapshot.docs[0];
        await updateDoc(userDoc.ref, updates);
      }
    } catch (error) {
      console.error('Error updating user profile:', error);
      throw new Error('Failed to update user profile');
    }
  }

  // Pothole Report Methods
  static async createReport(reportData: Omit<PotholeReport, 'id' | 'timestamp'>): Promise<string> {
    try {
      const docRef = await addDoc(collection(firestore, 'reports'), {
        ...reportData,
        timestamp: serverTimestamp(),
      });
      return docRef.id;
    } catch (error) {
      console.error('Error creating report:', error);
      throw new Error('Failed to create report');
    }
  }

  static async getReports(filters?: {
    status?: string[];
    limit?: number;
    userId?: string;
  }): Promise<PotholeReport[]> {
    try {
      // For development, return mock data immediately
      const mockReports: PotholeReport[] = [
        {
          id: '1',
          userId: 'user1',
          userEmail: 'john@example.com',
          userName: 'John Doe',
          imageUrl: 'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=400&h=300&fit=crop',
          latitude: 37.7749,
          longitude: -122.4194,
          address: '123 Main St, San Francisco, CA',
          status: 'pending',
          severity: 'high',
          description: 'Large pothole blocking traffic',
          timestamp: new Date(Date.now() - 3600000), // 1 hour ago
        },
        {
          id: '2',
          userId: 'user2',
          userEmail: 'jane@example.com',
          userName: 'Jane Smith',
          imageUrl: 'https://images.unsplash.com/photo-1580839653107-6d3b57c1a6d1?w=400&h=300&fit=crop',
          latitude: 37.7849,
          longitude: -122.4094,
          address: '456 Oak Ave, San Francisco, CA',
          status: 'verified',
          severity: 'medium',
          description: 'Medium-sized pothole on residential street',
          timestamp: new Date(Date.now() - 7200000), // 2 hours ago
        },
        {
          id: '3',
          userId: 'user3',
          userEmail: 'mike@example.com',
          userName: 'Mike Johnson',
          imageUrl: 'https://images.unsplash.com/photo-1606759816595-de57d5c0b1e4?w=400&h=300&fit=crop',
          latitude: 37.7649,
          longitude: -122.4294,
          address: '789 Pine St, San Francisco, CA',
          status: 'fixed',
          severity: 'low',
          description: 'Small pothole - already repaired',
          timestamp: new Date(Date.now() - 86400000), // 1 day ago
        },
        {
          id: '4',
          userId: 'user4',
          userEmail: 'sarah@example.com',
          userName: 'Sarah Wilson',
          imageUrl: 'https://images.unsplash.com/photo-1595854341625-f33ee10dbf94?w=400&h=300&fit=crop',
          latitude: 37.7549,
          longitude: -122.4394,
          address: '321 Elm St, San Francisco, CA',
          status: 'pending',
          severity: 'high',
          description: 'Deep pothole causing vehicle damage',
          timestamp: new Date(Date.now() - 1800000), // 30 minutes ago
        },
        {
          id: '5',
          userId: 'user5',
          userEmail: 'david@example.com',
          userName: 'David Brown',
          imageUrl: 'https://images.unsplash.com/photo-1581833971358-2c8b550f87b3?w=400&h=300&fit=crop',
          latitude: 37.7449,
          longitude: -122.4494,
          address: '654 Maple Ave, San Francisco, CA',
          status: 'verified',
          severity: 'medium',
          description: 'Pothole near school zone',
          timestamp: new Date(Date.now() - 5400000), // 1.5 hours ago
        },
      ];

      let filteredReports = mockReports;

      if (filters?.status) {
        filteredReports = filteredReports.filter(report => 
          filters.status!.includes(report.status)
        );
      }

      if (filters?.userId) {
        filteredReports = filteredReports.filter(report => 
          report.userId === filters.userId
        );
      }

      if (filters?.limit) {
        filteredReports = filteredReports.slice(0, filters.limit);
      }

      // Simulate network delay (much shorter)
      await new Promise(resolve => setTimeout(resolve, 200));

      return filteredReports;
    } catch (error) {
      console.error('Error fetching reports:', error);
      throw new Error('Failed to fetch reports');
    }
  }

  static async getReport(id: string): Promise<PotholeReport | null> {
    try {
      const docRef = doc(firestore, 'reports', id);
      const docSnap = await getDoc(docRef);
      
      if (docSnap.exists()) {
        const data = docSnap.data();
        return {
          id: docSnap.id,
          ...data,
          timestamp: data.timestamp?.toDate() || new Date(),
          updatedAt: data.updatedAt?.toDate(),
        } as PotholeReport;
      }
      
      return null;
    } catch (error) {
      console.error('Error fetching report:', error);
      return null;
    }
  }

  static async updateReport(id: string, updates: Partial<PotholeReport>): Promise<void> {
    try {
      const docRef = doc(firestore, 'reports', id);
      await updateDoc(docRef, {
        ...updates,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      console.error('Error updating report:', error);
      throw new Error('Failed to update report');
    }
  }

  static async deleteReport(id: string): Promise<void> {
    try {
      const docRef = doc(firestore, 'reports', id);
      await deleteDoc(docRef);
    } catch (error) {
      console.error('Error deleting report:', error);
      throw new Error('Failed to delete report');
    }
  }

  // File Upload Methods
  static async uploadImage(file: File, path: string): Promise<string> {
    try {
      const storageRef = ref(storage, path);
      const snapshot = await uploadBytes(storageRef, file);
      const downloadURL = await getDownloadURL(snapshot.ref);
      return downloadURL;
    } catch (error) {
      console.error('Error uploading image:', error);
      throw new Error('Failed to upload image');
    }
  }

  static async deleteImage(path: string): Promise<void> {
    try {
      const storageRef = ref(storage, path);
      await deleteObject(storageRef);
    } catch (error) {
      console.error('Error deleting image:', error);
      throw new Error('Failed to delete image');
    }
  }

  // Analytics Methods
  static async getAnalyticsData(): Promise<AnalyticsData> {
    try {
      // Use a shorter delay for analytics to make it feel faster
      await new Promise(resolve => setTimeout(resolve, 100));
      
      const reports = await this.getReports();
      
      const totalReports = reports.length;
      const pendingReports = reports.filter(r => r.status === 'pending').length;
      const verifiedReports = reports.filter(r => r.status === 'verified').length;
      const fixedReports = reports.filter(r => r.status === 'fixed').length;
      const rejectedReports = reports.filter(r => r.status === 'rejected').length;
      
      // Calculate average fix time
      const fixedWithDates = reports.filter(r => r.status === 'fixed' && r.actualFixDate);
      const averageFixTime = fixedWithDates.length > 0 
        ? fixedWithDates.reduce((sum, r) => {
            const fixTime = r.actualFixDate!.getTime() - r.timestamp.getTime();
            return sum + (fixTime / (1000 * 60 * 60 * 24)); // Convert to days
          }, 0) / fixedWithDates.length
        : 0;
      
      // Reports this week
      const oneWeekAgo = new Date();
      oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
      const reportsThisWeek = reports.filter(r => r.timestamp >= oneWeekAgo).length;
      
      // Reports this month
      const oneMonthAgo = new Date();
      oneMonthAgo.setMonth(oneMonthAgo.getMonth() - 1);
      const reportsThisMonth = reports.filter(r => r.timestamp >= oneMonthAgo).length;
      
      // Top locations (mock data for now)
      const topLocations = [
        { address: 'Main Street', count: 23, coordinates: { latitude: 37.7749, longitude: -122.4194 } },
        { address: 'Oak Avenue', count: 19, coordinates: { latitude: 37.7849, longitude: -122.4094 } },
        { address: 'Pine Street', count: 15, coordinates: { latitude: 37.7649, longitude: -122.4294 } },
      ];
      
      // Reports by date (last 30 days)
      const reportsByDate = [];
      for (let i = 29; i >= 0; i--) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        const dateStr = date.toISOString().split('T')[0];
        const dayReports = reports.filter(r => 
          r.timestamp.toISOString().split('T')[0] === dateStr
        );
        
        reportsByDate.push({
          date: dateStr,
          count: dayReports.length,
          status: {
            pending: dayReports.filter(r => r.status === 'pending').length,
            verified: dayReports.filter(r => r.status === 'verified').length,
            fixed: dayReports.filter(r => r.status === 'fixed').length,
            rejected: dayReports.filter(r => r.status === 'rejected').length,
          },
        });
      }
      
      // Reports by severity
      const reportsBySeverity = {
        low: reports.filter(r => r.severity === 'low').length,
        medium: reports.filter(r => r.severity === 'medium').length,
        high: reports.filter(r => r.severity === 'high').length,
      };
      
      return {
        totalReports,
        pendingReports,
        verifiedReports,
        fixedReports,
        rejectedReports,
        averageFixTime,
        reportsThisWeek,
        reportsThisMonth,
        topLocations,
        reportsByDate,
        reportsBySeverity,
        severityBreakdown: reportsBySeverity, // Use the same data as reportsBySeverity
        statusTrends: [], // Mock data - can be populated with actual trend data
        averageResponseTime: 24, // Mock data
      };
    } catch (error) {
      console.error('Error fetching analytics data:', error);
      throw new Error('Failed to fetch analytics data');
    }
  }

  // Mock data for development
  static async generateMockData(): Promise<void> {
    const mockReports = [
      {
        userId: 'user1',
        userEmail: 'user@example.com',
        userName: 'John Doe',
        imageUrl: 'https://picsum.photos/400/300?random=1',
        latitude: 37.7749,
        longitude: -122.4194,
        address: '123 Main St, San Francisco, CA',
        status: 'pending' as const,
        severity: 'medium' as const,
        description: 'Large pothole causing traffic issues',
      },
      {
        userId: 'user2',
        userEmail: 'jane@example.com',
        userName: 'Jane Smith',
        imageUrl: 'https://picsum.photos/400/300?random=2',
        latitude: 37.7849,
        longitude: -122.4094,
        address: '456 Oak Ave, San Francisco, CA',
        status: 'verified' as const,
        severity: 'high' as const,
        description: 'Deep pothole near school zone',
      },
      {
        userId: 'user3',
        userEmail: 'bob@example.com',
        userName: 'Bob Johnson',
        imageUrl: 'https://picsum.photos/400/300?random=3',
        latitude: 37.7649,
        longitude: -122.4294,
        address: '789 Pine St, San Francisco, CA',
        status: 'fixed' as const,
        severity: 'low' as const,
        description: 'Small pothole, recently fixed',
      },
    ];

    for (const report of mockReports) {
      await this.createReport(report);
    }
  }

  // Real-time location and mapping services
  static subscribeToReports(callback: (reports: PotholeReport[]) => void): () => void {
    const reportsRef = collection(firestore, 'reports');
    const q = query(reportsRef, orderBy('timestamp', 'desc'));
    
    return onSnapshot(q, (snapshot: QuerySnapshot<DocumentData>) => {
      const reports: PotholeReport[] = [];
      snapshot.forEach((doc) => {
        const data = doc.data();
        reports.push({
          id: doc.id,
          ...data,
          timestamp: data.timestamp?.toDate() || new Date(),
        } as PotholeReport);
      });
      callback(reports);
    }, (error) => {
      console.error('Error in real-time reports subscription:', error);
      // Fallback to mock data
      callback(this.getMockReportsData());
    });
  }

  static subscribeToReportsInArea(
    bounds: {
      north: number;
      south: number;
      east: number;
      west: number;
    },
    callback: (reports: PotholeReport[]) => void
  ): () => void {
    const reportsRef = collection(firestore, 'reports');
    
    // Note: Firestore doesn't support compound geoqueries directly
    // For production, consider using GeoFirestore or implementing server-side filtering
    const q = query(
      reportsRef,
      where('latitude', '>=', bounds.south),
      where('latitude', '<=', bounds.north),
      orderBy('latitude')
    );
    
    return onSnapshot(q, (snapshot: QuerySnapshot<DocumentData>) => {
      const reports: PotholeReport[] = [];
      snapshot.forEach((doc) => {
        const data = doc.data();
        const report = {
          id: doc.id,
          ...data,
          timestamp: data.timestamp?.toDate() || new Date(),
        } as PotholeReport;
        
        // Client-side filtering for longitude
        if (report.longitude >= bounds.west && report.longitude <= bounds.east) {
          reports.push(report);
        }
      });
      callback(reports);
    }, (error) => {
      console.error('Error in area reports subscription:', error);
      // Fallback to filtered mock data
      const mockReports = this.getMockReportsData();
      const filteredMockReports = mockReports.filter(report => 
        report.latitude >= bounds.south && 
        report.latitude <= bounds.north &&
        report.longitude >= bounds.west && 
        report.longitude <= bounds.east
      );
      callback(filteredMockReports);
    });
  }

  static async getUserLocation(): Promise<{ latitude: number; longitude: number }> {
    return new Promise((resolve, reject) => {
      if (typeof window === "undefined" || !navigator.geolocation) {
        reject(new Error('Geolocation is not supported by this browser'));
        return;
      }

      navigator.geolocation.getCurrentPosition(
        (position) => {
          resolve({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
          });
        },
        (error) => {
          console.error('Geolocation error:', error);
          // Fallback to San Francisco coordinates
          resolve({
            latitude: 37.7749,
            longitude: -122.4194,
          });
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 300000, // 5 minutes
        }
      );
    });
  }

  static async reverseGeocode(latitude: number, longitude: number): Promise<string> {
    try {
      // Using a free geocoding service (OpenStreetMap Nominatim)
      const response = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&zoom=18&addressdetails=1`
      );
      
      if (!response.ok) {
        throw new Error('Geocoding request failed');
      }
      
      const data = await response.json();
      return data.display_name || `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`;
    } catch (error) {
      console.error('Reverse geocoding error:', error);
      return `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`;
    }
  }

  static async createReportWithLocation(
    reportData: Omit<PotholeReport, 'id' | 'timestamp' | 'address'> & {
      latitude: number;
      longitude: number;
    }
  ): Promise<string> {
    try {
      // Get address from coordinates
      const address = await this.reverseGeocode(reportData.latitude, reportData.longitude);
      
      const reportsRef = collection(firestore, 'reports');
      const docRef = await addDoc(reportsRef, {
        ...reportData,
        address,
        timestamp: serverTimestamp(),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      
      return docRef.id;
    } catch (error) {
      console.error('Error creating report with location:', error);
      throw error;
    }
  }

  static getNearbyReports(
    userLat: number,
    userLng: number,
    radiusInKm: number = 5
  ): Promise<PotholeReport[]> {
    // For production, consider using GeoFirestore for efficient geo queries
    // For now, we'll use a simple bounding box approach
    const latDelta = radiusInKm / 111; // Roughly 111 km per degree of latitude
    const lngDelta = radiusInKm / (111 * Math.cos(userLat * Math.PI / 180));
    
    const bounds = {
      north: userLat + latDelta,
      south: userLat - latDelta,
      east: userLng + lngDelta,
      west: userLng - lngDelta,
    };
    
    return new Promise((resolve) => {
      const unsubscribe = this.subscribeToReportsInArea(bounds, (reports) => {
        // Calculate actual distances and filter
        const nearbyReports = reports.filter(report => {
          const distance = this.calculateDistance(
            userLat, userLng,
            report.latitude, report.longitude
          );
          return distance <= radiusInKm;
        });
        
        unsubscribe();
        resolve(nearbyReports);
      });
    });
  }

  static calculateDistance(
    lat1: number, lng1: number,
    lat2: number, lng2: number
  ): number {
    const R = 6371; // Earth's radius in kilometers
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLng = (lng2 - lng1) * Math.PI / 180;
    const a = 
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
      Math.sin(dLng / 2) * Math.sin(dLng / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  }

  private static getMockReportsData(): PotholeReport[] {
    return [
      {
        id: '1',
        userId: 'user1',
        userEmail: 'user@example.com',
        userName: 'John Doe',
        imageUrl: 'https://picsum.photos/400/300?random=1',
        latitude: 37.7749,
        longitude: -122.4194,
        address: '123 Main St, San Francisco, CA',
        status: 'pending',
        severity: 'medium',
        description: 'Large pothole causing traffic issues',
        timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
      },
      {
        id: '2',
        userId: 'user2',
        userEmail: 'jane@example.com',
        userName: 'Jane Smith',
        imageUrl: 'https://picsum.photos/400/300?random=2',
        latitude: 37.7849,
        longitude: -122.4094,
        address: '456 Oak Ave, San Francisco, CA',
        status: 'verified',
        severity: 'high',
        description: 'Deep pothole near school zone',
        timestamp: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
      },
      {
        id: '3',
        userId: 'user3',
        userEmail: 'bob@example.com',
        userName: 'Bob Johnson',
        imageUrl: 'https://picsum.photos/400/300?random=3',
        latitude: 37.7649,
        longitude: -122.4294,
        address: '789 Pine St, San Francisco, CA',
        status: 'fixed',
        severity: 'low',
        description: 'Small pothole, recently fixed',
        timestamp: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
      },
      {
        id: '4',
        userId: 'user4',
        userEmail: 'mike@example.com',
        userName: 'Mike Wilson',
        imageUrl: 'https://picsum.photos/400/300?random=4',
        latitude: 37.7949,
        longitude: -122.3994,
        address: '321 Elm St, San Francisco, CA',
        status: 'pending',
        severity: 'high',
        description: 'Large pothole blocking lane',
        timestamp: new Date(Date.now() - 0.5 * 24 * 60 * 60 * 1000),
      },
      {
        id: '5',
        userId: 'user5',
        userEmail: 'sarah@example.com',
        userName: 'Sarah Davis',
        imageUrl: 'https://picsum.photos/400/300?random=5',
        latitude: 37.7549,
        longitude: -122.4394,
        address: '654 Maple Ave, San Francisco, CA',
        status: 'verified',
        severity: 'medium',
        description: 'Moderate pothole needs attention',
        timestamp: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000),
      },
    ];
  }

  // Add sample data for testing
  static async createSampleData() {
    const sampleReports = [
      {
        userId: "sample-user-1",
        userEmail: "demo@example.com",
        userName: "Demo User",
        imageUrl: "https://via.placeholder.com/400x300?text=Pothole+1",
        latitude: 40.7589,
        longitude: -73.9851,
        address: "Central Park, New York, NY",
        status: "pending" as const,
        severity: "high" as const,
        description: "Large pothole on main road near Central Park entrance",
      },
      {
        userId: "sample-user-2", 
        userEmail: "demo2@example.com",
        userName: "Demo User 2",
        imageUrl: "https://via.placeholder.com/400x300?text=Pothole+2",
        latitude: 40.7505,
        longitude: -73.9934,
        address: "Times Square, New York, NY",
        status: "verified" as const,
        severity: "medium" as const,
        description: "Medium-sized pothole affecting traffic flow",
      },
      {
        userId: "sample-user-3",
        userEmail: "demo3@example.com", 
        userName: "Demo User 3",
        imageUrl: "https://via.placeholder.com/400x300?text=Pothole+3",
        latitude: 40.7282,
        longitude: -74.0776,
        address: "Brooklyn Bridge, New York, NY",
        status: "fixed" as const,
        severity: "low" as const,
        description: "Small pothole that has been repaired",
      },
    ];

    try {
      for (const report of sampleReports) {
        await this.createReportWithLocation(report);
      }
      console.log('Sample data created successfully');
    } catch (error) {
      console.error('Error creating sample data:', error);
    }
  }
}
