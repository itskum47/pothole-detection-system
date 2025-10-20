import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  Image,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Linking,
  Dimensions,
} from 'react-native';
import { GlassCard, GlassButton, StatusBadge } from '../components/GlassComponents';
import { FirebaseService } from '../services/firebase';
import { LocationService } from '../services/location';
import theme from '../utils/theme';
import { NavigationProps, PotholeReport, User } from '../types';

const { width } = Dimensions.get('window');

interface PotholeDetailsScreenProps {
  navigation: any;
  route: any;
}

export const PotholeDetailsScreen: React.FC<PotholeDetailsScreenProps> = ({ 
  navigation, 
  route 
}) => {
  const { reportId } = route.params;
  const [report, setReport] = useState<PotholeReport | null>(null);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    loadReportDetails();
  }, [reportId]);

  const loadReportDetails = async () => {
    try {
      const [reports, user] = await Promise.all([
        FirebaseService.getReports(),
        FirebaseService.getCurrentUser(),
      ]);
      
      const reportData = reports.find(r => r.id === reportId);
      if (reportData) {
        setReport({
          ...reportData,
          status: reportData.status as 'pending' | 'verified' | 'fixed' | 'rejected',
          severity: reportData.severity as 'low' | 'medium' | 'high',
        });
      } else {
        setReport(null);
      }
      if (user) {
        setCurrentUser({
          uid: user.uid,
          email: user.email,
          displayName: user.displayName,
          role: user.role as 'user' | 'admin',
          createdAt: new Date(),
        } as User);
      } else {
        setCurrentUser(null);
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to load report details');
      navigation.goBack();
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (newStatus: string) => {
    if (!report) return;

    Alert.alert(
      'Update Status',
      `Are you sure you want to mark this pothole as ${newStatus}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Confirm',
          onPress: async () => {
            setUpdating(true);
            try {
              await FirebaseService.updateReportStatus(report.id, newStatus);
              setReport({ ...report, status: newStatus as any });
              Alert.alert('Success', 'Status updated successfully');
            } catch (error) {
              Alert.alert('Error', 'Failed to update status');
            } finally {
              setUpdating(false);
            }
          },
        },
      ]
    );
  };

  const openInMaps = () => {
    if (!report) return;
    
    const url = `https://maps.google.com/?q=${report.latitude},${report.longitude}`;
    Linking.openURL(url).catch(() => {
      Alert.alert('Error', 'Could not open maps');
    });
  };

  const shareReport = () => {
    if (!report) return;
    
    // In real implementation, would use react-native-share
    Alert.alert(
      'Share Report',
      'Share functionality would be implemented with react-native-share'
    );
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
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

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'low': return theme.colors.fixed;
      case 'medium': return theme.colors.verified;
      case 'high': return theme.colors.pending;
      default: return theme.colors.textSecondary;
    }
  };

  const canUpdateStatus = () => {
    return currentUser?.role === 'admin' || 
           (report?.userId === currentUser?.uid && report?.status === 'pending');
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Loading details...</Text>
      </View>
    );
  }

  if (!report) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>Report not found</Text>
        <GlassButton
          title="Go Back"
          onPress={() => navigation.goBack()}
        />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      {/* Image Section */}
      <GlassCard style={styles.imageCard}>
        <Image
          source={{ uri: report.imageUrl }}
          style={styles.reportImage}
          resizeMode="cover"
        />
        
        <View style={styles.imageOverlay}>
          <StatusBadge status={report.status} style={styles.statusBadge} />
          <TouchableOpacity style={styles.shareButton} onPress={shareReport}>
            <Text style={styles.shareButtonText}>📤</Text>
          </TouchableOpacity>
        </View>
      </GlassCard>

      {/* Report Details */}
      <GlassCard>
        <Text style={styles.sectionTitle}>📍 Location Details</Text>
        
        <View style={styles.locationContainer}>
          <Text style={styles.coordinates}>
            🎯 {report.latitude.toFixed(6)}, {report.longitude.toFixed(6)}
          </Text>
          
          {report.address && (
            <Text style={styles.address}>{report.address}</Text>
          )}
          
          <TouchableOpacity style={styles.mapButton} onPress={openInMaps}>
            <Text style={styles.mapButtonText}>🗺️ View on Map</Text>
          </TouchableOpacity>
        </View>
      </GlassCard>

      {/* Report Information */}
      <GlassCard>
        <Text style={styles.sectionTitle}>📋 Report Information</Text>
        
        <View style={styles.infoGrid}>
          <View style={styles.infoItem}>
            <Text style={styles.infoLabel}>Status</Text>
            <View style={styles.infoValue}>
              <StatusBadge status={report.status} />
            </View>
          </View>
          
          <View style={styles.infoItem}>
            <Text style={styles.infoLabel}>Severity</Text>
            <View style={[
              styles.severityBadge,
              { backgroundColor: getSeverityColor(report.severity) }
            ]}>
              <Text style={styles.severityText}>
                {report.severity.toUpperCase()}
              </Text>
            </View>
          </View>
          
          <View style={styles.infoItem}>
            <Text style={styles.infoLabel}>Reported</Text>
            <Text style={styles.infoValueText}>
              {formatDate(report.timestamp)}
            </Text>
          </View>
          
          {report.updatedAt && (
            <View style={styles.infoItem}>
              <Text style={styles.infoLabel}>Last Updated</Text>
              <Text style={styles.infoValueText}>
                {formatDate(report.updatedAt)}
              </Text>
            </View>
          )}
        </View>
      </GlassCard>

      {/* Description */}
      {report.description && (
        <GlassCard>
          <Text style={styles.sectionTitle}>📝 Description</Text>
          <Text style={styles.description}>{report.description}</Text>
        </GlassCard>
      )}

      {/* Action Buttons */}
      {canUpdateStatus() && (
        <GlassCard>
          <Text style={styles.sectionTitle}>⚡ Actions</Text>
          
          <View style={styles.actionButtons}>
            {report.status === 'pending' && currentUser?.role === 'admin' && (
              <GlassButton
                title="✅ Mark as Verified"
                onPress={() => handleStatusUpdate('verified')}
                disabled={updating}
                style={styles.actionButton}
              />
            )}
            
            {(report.status === 'verified' || report.status === 'pending') && (
              <GlassButton
                title="🔧 Mark as Fixed"
                onPress={() => handleStatusUpdate('fixed')}
                disabled={updating}
                style={styles.actionButton}
              />
            )}
            
            {currentUser?.role === 'admin' && report.status !== 'rejected' && (
              <GlassButton
                title="❌ Reject Report"
                onPress={() => handleStatusUpdate('rejected')}
                variant="secondary"
                disabled={updating}
                style={styles.actionButton}
              />
            )}
          </View>
        </GlassCard>
      )}

      {/* Navigation Buttons */}
      <GlassCard>
        <View style={styles.navigationButtons}>
          <GlassButton
            title="🗺️ View on Map"
            onPress={() => navigation.navigate('Map')}
            variant="secondary"
            style={styles.navButton}
          />
          
          <GlassButton
            title="📊 My Reports"
            onPress={() => navigation.navigate('MyReports')}
            variant="secondary"
            style={styles.navButton}
          />
        </View>
      </GlassCard>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  contentContainer: {
    padding: theme.spacing.md,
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
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: theme.colors.background,
    padding: theme.spacing.lg,
  },
  errorText: {
    fontSize: theme.typography.sizes.lg,
    color: theme.colors.textSecondary,
    marginBottom: theme.spacing.xl,
    textAlign: 'center',
  },
  imageCard: {
    padding: 0,
    marginBottom: theme.spacing.md,
    overflow: 'hidden',
  },
  reportImage: {
    width: '100%',
    height: 250,
  },
  imageOverlay: {
    position: 'absolute',
    top: theme.spacing.md,
    left: theme.spacing.md,
    right: theme.spacing.md,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  statusBadge: {
    ...theme.shadows.medium,
  },
  shareButton: {
    backgroundColor: theme.colors.glassBackground,
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    ...theme.shadows.medium,
  },
  shareButtonText: {
    fontSize: 18,
  },
  sectionTitle: {
    fontSize: theme.typography.sizes.lg,
    fontWeight: theme.typography.weights.semibold,
    color: theme.colors.textPrimary,
    marginBottom: theme.spacing.md,
  },
  locationContainer: {
    gap: theme.spacing.sm,
  },
  coordinates: {
    fontSize: theme.typography.sizes.base,
    color: theme.colors.textPrimary,
    fontFamily: 'monospace',
  },
  address: {
    fontSize: theme.typography.sizes.base,
    color: theme.colors.textSecondary,
    lineHeight: 22,
  },
  mapButton: {
    alignSelf: 'flex-start',
    marginTop: theme.spacing.sm,
  },
  mapButtonText: {
    fontSize: theme.typography.sizes.sm,
    color: theme.colors.primary,
    fontWeight: theme.typography.weights.semibold,
  },
  infoGrid: {
    gap: theme.spacing.lg,
  },
  infoItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  infoLabel: {
    fontSize: theme.typography.sizes.base,
    color: theme.colors.textSecondary,
    fontWeight: theme.typography.weights.medium,
  },
  infoValue: {
    alignItems: 'flex-end',
  },
  infoValueText: {
    fontSize: theme.typography.sizes.base,
    color: theme.colors.textPrimary,
    textAlign: 'right',
  },
  severityBadge: {
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: theme.spacing.xs,
    borderRadius: theme.borderRadius.sm,
  },
  severityText: {
    color: theme.colors.textWhite,
    fontSize: theme.typography.sizes.xs,
    fontWeight: theme.typography.weights.bold,
  },
  description: {
    fontSize: theme.typography.sizes.base,
    color: theme.colors.textPrimary,
    lineHeight: 24,
  },
  actionButtons: {
    gap: theme.spacing.md,
  },
  actionButton: {
    // Additional styles if needed
  },
  navigationButtons: {
    flexDirection: 'row',
    gap: theme.spacing.md,
  },
  navButton: {
    flex: 1,
  },
});
