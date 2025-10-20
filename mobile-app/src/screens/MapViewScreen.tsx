import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  Dimensions,
} from 'react-native';
import { GlassCard } from '../components/GlassComponents';
import { FirebaseService } from '../services/firebase';
import { LocationService } from '../services/location';
import theme from '../utils/theme';
import { NavigationProps, PotholeReport, Location } from '../types';

const { width, height } = Dimensions.get('window');

export const MapViewScreen: React.FC<NavigationProps> = ({ navigation }) => {
  const [reports, setReports] = useState<PotholeReport[]>([]);
  const [userLocation, setUserLocation] = useState<Location | null>(null);
  const [selectedReport, setSelectedReport] = useState<PotholeReport | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [reportsData, location] = await Promise.all([
        FirebaseService.getReports(),
        LocationService.getCurrentLocation(),
      ]);
      
      // Cast Firebase data to proper types
      const typedReports: PotholeReport[] = reportsData.map(report => ({
        ...report,
        status: report.status as 'pending' | 'verified' | 'fixed' | 'rejected',
        severity: report.severity as 'low' | 'medium' | 'high',
      }));
      
      setReports(typedReports);
      setUserLocation(location);
    } catch (error) {
      Alert.alert('Error', 'Failed to load map data');
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return theme.colors.pending;
      case 'verified': return theme.colors.verified;
      case 'fixed': return theme.colors.fixed;
      case 'rejected': return theme.colors.rejected;
      default: return theme.colors.textSecondary;
    }
  };

  const getStatusEmoji = (status: string) => {
    switch (status) {
      case 'pending': return '🔴';
      case 'verified': return '🟡';
      case 'fixed': return '🟢';
      case 'rejected': return '⚪';
      default: return '📍';
    }
  };

  const handleReportPress = (report: PotholeReport) => {
    setSelectedReport(report);
  };

  const navigateToReport = () => {
    if (selectedReport) {
      navigation.navigate('PotholeDetails', { reportId: selectedReport.id });
      setSelectedReport(null);
    }
  };

  const goToMyLocation = async () => {
    try {
      const location = await LocationService.getCurrentLocation();
      setUserLocation(location);
      // In real implementation, would center map on user location
    } catch (error) {
      Alert.alert('Error', 'Failed to get current location');
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Loading map...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Mock Map Area - In real app, this would be react-native-maps */}
      <View style={styles.mapContainer}>
        <View style={styles.mapPlaceholder}>
          <Text style={styles.mapTitle}>🗺️ Interactive Map</Text>
          <Text style={styles.mapSubtitle}>
            In real app: Google Maps with markers
          </Text>
          
          {/* Mock markers */}
          <View style={styles.markersContainer}>
            {reports.slice(0, 3).map((report, index) => (
              <TouchableOpacity
                key={report.id}
                style={[
                  styles.marker,
                  {
                    backgroundColor: getStatusColor(report.status),
                    left: 50 + index * 80,
                    top: 100 + index * 40,
                  }
                ]}
                onPress={() => handleReportPress(report)}
              >
                <Text style={styles.markerText}>
                  {getStatusEmoji(report.status)}
                </Text>
              </TouchableOpacity>
            ))}
            
            {/* User location marker */}
            {userLocation && (
              <View style={[styles.marker, styles.userMarker, { left: 180, top: 160 }]}>
                <Text style={styles.markerText}>📍</Text>
              </View>
            )}
          </View>
        </View>
      </View>

      {/* Legend */}
      <GlassCard style={styles.legend}>
        <Text style={styles.legendTitle}>Legend</Text>
        <View style={styles.legendItems}>
          <View style={styles.legendItem}>
            <Text style={styles.legendEmoji}>🔴</Text>
            <Text style={styles.legendText}>Pending</Text>
          </View>
          <View style={styles.legendItem}>
            <Text style={styles.legendEmoji}>🟡</Text>
            <Text style={styles.legendText}>Verified</Text>
          </View>
          <View style={styles.legendItem}>
            <Text style={styles.legendEmoji}>🟢</Text>
            <Text style={styles.legendText}>Fixed</Text>
          </View>
          <View style={styles.legendItem}>
            <Text style={styles.legendEmoji}>📍</Text>
            <Text style={styles.legendText}>You</Text>
          </View>
        </View>
      </GlassCard>

      {/* Selected Report Details */}
      {selectedReport && (
        <GlassCard style={styles.selectedReportCard}>
          <View style={styles.selectedReportHeader}>
            <View>
              <Text style={styles.selectedReportTitle}>
                {getStatusEmoji(selectedReport.status)} Pothole Report
              </Text>
              <Text style={styles.selectedReportAddress}>
                {selectedReport.address || 'Address not available'}
              </Text>
            </View>
            <TouchableOpacity
              style={styles.closeButton}
              onPress={() => setSelectedReport(null)}
            >
              <Text style={styles.closeButtonText}>✕</Text>
            </TouchableOpacity>
          </View>
          
          <Text style={styles.selectedReportStatus}>
            Status: {selectedReport.status.toUpperCase()}
          </Text>
          
          {selectedReport.description && (
            <Text style={styles.selectedReportDescription}>
              {selectedReport.description}
            </Text>
          )}
          
          <TouchableOpacity
            style={styles.viewDetailsButton}
            onPress={navigateToReport}
          >
            <Text style={styles.viewDetailsText}>View Details →</Text>
          </TouchableOpacity>
        </GlassCard>
      )}

      {/* Floating Action Buttons */}
      <View style={styles.fabContainer}>
        <TouchableOpacity style={styles.fab} onPress={goToMyLocation}>
          <Text style={styles.fabText}>📍</Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={[styles.fab, styles.addFab]}
          onPress={() => navigation.navigate('ReportPothole')}
        >
          <Text style={styles.fabText}>+</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: theme.colors.background,
  },
  loadingText: {
    fontSize: theme.typography.sizes.lg,
    color: theme.colors.textSecondary,
  },
  mapContainer: {
    flex: 1,
  },
  mapPlaceholder: {
    flex: 1,
    backgroundColor: '#E8F5E8',
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  mapTitle: {
    fontSize: theme.typography.sizes.xl,
    fontWeight: theme.typography.weights.bold,
    color: theme.colors.textPrimary,
    marginBottom: theme.spacing.sm,
  },
  mapSubtitle: {
    fontSize: theme.typography.sizes.base,
    color: theme.colors.textSecondary,
    textAlign: 'center',
  },
  markersContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  marker: {
    position: 'absolute',
    width: 30,
    height: 30,
    borderRadius: 15,
    justifyContent: 'center',
    alignItems: 'center',
    ...theme.shadows.medium,
  },
  userMarker: {
    backgroundColor: theme.colors.primary,
  },
  markerText: {
    fontSize: 16,
  },
  legend: {
    position: 'absolute',
    top: 50,
    left: theme.spacing.md,
    padding: theme.spacing.md,
    minWidth: 120,
  },
  legendTitle: {
    fontSize: theme.typography.sizes.lg,
    fontWeight: theme.typography.weights.semibold,
    color: theme.colors.textPrimary,
    marginBottom: theme.spacing.sm,
  },
  legendItems: {
    gap: theme.spacing.xs,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  legendEmoji: {
    fontSize: 16,
    marginRight: theme.spacing.sm,
  },
  legendText: {
    fontSize: theme.typography.sizes.sm,
    color: theme.colors.textPrimary,
  },
  selectedReportCard: {
    position: 'absolute',
    bottom: 100,
    left: theme.spacing.md,
    right: theme.spacing.md,
    padding: theme.spacing.lg,
  },
  selectedReportHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: theme.spacing.md,
  },
  selectedReportTitle: {
    fontSize: theme.typography.sizes.lg,
    fontWeight: theme.typography.weights.semibold,
    color: theme.colors.textPrimary,
  },
  selectedReportAddress: {
    fontSize: theme.typography.sizes.sm,
    color: theme.colors.textSecondary,
    marginTop: theme.spacing.xs,
  },
  closeButton: {
    padding: theme.spacing.xs,
  },
  closeButtonText: {
    fontSize: theme.typography.sizes.lg,
    color: theme.colors.textSecondary,
  },
  selectedReportStatus: {
    fontSize: theme.typography.sizes.sm,
    color: theme.colors.textSecondary,
    marginBottom: theme.spacing.sm,
  },
  selectedReportDescription: {
    fontSize: theme.typography.sizes.sm,
    color: theme.colors.textPrimary,
    marginBottom: theme.spacing.md,
  },
  viewDetailsButton: {
    alignSelf: 'flex-end',
  },
  viewDetailsText: {
    fontSize: theme.typography.sizes.sm,
    color: theme.colors.primary,
    fontWeight: theme.typography.weights.semibold,
  },
  fabContainer: {
    position: 'absolute',
    bottom: theme.spacing.lg,
    right: theme.spacing.lg,
    gap: theme.spacing.md,
  },
  fab: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: theme.colors.glassBackground,
    justifyContent: 'center',
    alignItems: 'center',
    ...theme.shadows.large,
    borderWidth: 1,
    borderColor: theme.colors.glassBorder,
  },
  addFab: {
    backgroundColor: theme.colors.primary,
  },
  fabText: {
    fontSize: 24,
    color: theme.colors.textWhite,
  },
});
