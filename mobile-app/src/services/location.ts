import { Location } from '../types';

export class LocationService {
  static async getCurrentLocation(): Promise<Location> {
    return new Promise((resolve, reject) => {
      // In a real app, this would use react-native-geolocation or expo-location
      // For now, returning mock data
      setTimeout(() => {
        resolve({
          latitude: 37.7749,
          longitude: -122.4194,
          address: 'San Francisco, CA'
        });
      }, 1000);
    });
  }
  
  static async reverseGeocode(latitude: number, longitude: number): Promise<string> {
    // In a real app, this would use a geocoding service
    return `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`;
  }
  
  static calculateDistance(
    lat1: number, 
    lon1: number, 
    lat2: number, 
    lon2: number
  ): number {
    const R = 6371; // Radius of the Earth in km
    const dLat = this.deg2rad(lat2 - lat1);
    const dLon = this.deg2rad(lon2 - lon1);
    const a = 
      Math.sin(dLat/2) * Math.sin(dLat/2) +
      Math.cos(this.deg2rad(lat1)) * Math.cos(this.deg2rad(lat2)) * 
      Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    const d = R * c; // Distance in km
    return d;
  }
  
  private static deg2rad(deg: number): number {
    return deg * (Math.PI/180);
  }
  
  static formatDistance(distance: number): string {
    if (distance < 1) {
      return `${Math.round(distance * 1000)}m`;
    }
    return `${distance.toFixed(1)}km`;
  }
}
