import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  Image,
  StyleSheet,
  RefreshControl,
  Alert,
} from 'react-native';
import { GlassCard, StatusBadge } from '../components/GlassComponents';
import { FirebaseService } from '../services/firebase';
import theme from '../utils/theme';
import { NavigationProps, PotholeReport } from '../types';

type FilterType = 'all' | 'pending' | 'verified' | 'fixed' | 'rejected';

export const MyReportsScreen: React.FC<NavigationProps> = ({ navigation }) => {
  const [reports, setReports] = useState<PotholeReport[]>([]);
  const [filteredReports, setFilteredReports] = useState<PotholeReport[]>([]);
  const [activeFilter, setActiveFilter] = useState<FilterType>('all');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadReports();
  }, []);

  useEffect(() => {
    filterReports();
  }, [reports, activeFilter]);

  const loadReports = async () => {
    try {
      const user = await FirebaseService.getCurrentUser();
      const userReports = await FirebaseService.getReports(user.uid);
      
      // Cast Firebase data to proper types
      const typedReports: PotholeReport[] = userReports.map(report => ({
        ...report,
        status: report.status as 'pending' | 'verified' | 'fixed' | 'rejected',
        severity: report.severity as 'low' | 'medium' | 'high',
      }));
      
      setReports(typedReports);
    } catch (error) {
      Alert.alert('Error', 'Failed to load reports');
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadReports();
    setRefreshing(false);
  };

  const filterReports = () => {
    if (activeFilter === 'all') {
      setFilteredReports(reports);
    } else {
      setFilteredReports(reports.filter(report => report.status === activeFilter));
    }
  };

  const handleFilterPress = (filter: FilterType) => {
    setActiveFilter(filter);
  };

  const handleReportPress = (report: PotholeReport) => {
    navigation.navigate('PotholeDetails', { reportId: report.id });
  };

  const formatDate = (date: Date) => {
    const now = new Date();
    const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));
    
    if (diffInHours < 1) return 'Just now';
    if (diffInHours < 24) return `${diffInHours}h ago`;
    
    const diffInDays = Math.floor(diffInHours / 24);
    if (diffInDays < 7) return `${diffInDays}d ago`;
    
    const diffInWeeks = Math.floor(diffInDays / 7);
    if (diffInWeeks < 4) return `${diffInWeeks}w ago`;
    
    return date.toLocaleDateString();
  };

  const getFilterCount = (filter: FilterType) => {
    if (filter === 'all') return reports.length;
    return reports.filter(report => report.status === filter).length;
  };

  const renderFilterButton = (filter: FilterType, label: string) => (
    <TouchableOpacity
      key={filter}
      style={[
        styles.filterButton,
        activeFilter === filter && styles.activeFilterButton,
      ]}
      onPress={() => handleFilterPress(filter)}
    >
      <Text style={[
        styles.filterButtonText,
        activeFilter === filter && styles.activeFilterButtonText,
      ]}>
        {label} ({getFilterCount(filter)})
      </Text>
    </TouchableOpacity>
  );

  const renderReportItem = ({ item }: { item: PotholeReport }) => (
    <TouchableOpacity onPress={() => handleReportPress(item)}>
      <GlassCard style={styles.reportCard}>
        <View style={styles.reportContent}>
          <Image
            source={{ uri: item.imageUrl }}
            style={styles.reportImage}
            defaultSource={{ uri: 'https://via.placeholder.com/80x80' }}
          />
          
          <View style={styles.reportDetails}>
            <View style={styles.reportHeader}>
              <StatusBadge status={item.status} />
              <Text style={styles.reportDate}>
                {formatDate(item.timestamp)}
              </Text>
            </View>
            
            <Text style={styles.reportAddress} numberOfLines={1}>
              {item.address || `${item.latitude.toFixed(4)}, ${item.longitude.toFixed(4)}`}
            </Text>
            
            {item.description && (
              <Text style={styles.reportDescription} numberOfLines={2}>
                {item.description}
              </Text>
            )}
            
            <View style={styles.reportMeta}>
              <Text style={styles.severityText}>
                {item.severity.toUpperCase()} severity
              </Text>
            </View>
          </View>
          
          <View style={styles.reportActions}>
            <Text style={styles.viewMore}>→</Text>
          </View>
        </View>
      </GlassCard>
    </TouchableOpacity>
  );

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <Text style={styles.emptyStateIcon}>📭</Text>
      <Text style={styles.emptyStateTitle}>
        {activeFilter === 'all' ? 'No Reports Yet' : `No ${activeFilter} Reports`}
      </Text>
      <Text style={styles.emptyStateSubtitle}>
        {activeFilter === 'all' 
          ? 'Start reporting potholes to help improve road conditions'
          : `You don't have any ${activeFilter} reports`
        }
      </Text>
      {activeFilter === 'all' && (
        <TouchableOpacity
          style={styles.addReportButton}
          onPress={() => navigation.navigate('ReportPothole')}
        >
          <Text style={styles.addReportButtonText}>+ Report a Pothole</Text>
        </TouchableOpacity>
      )}
    </View>
  );

  return (
    <View style={styles.container}>
      {/* Filter Buttons */}
      <View style={styles.filtersContainer}>
        <FlatList
          horizontal
          showsHorizontalScrollIndicator={false}
          data={[
            { filter: 'all' as FilterType, label: 'All' },
            { filter: 'pending' as FilterType, label: 'Pending' },
            { filter: 'verified' as FilterType, label: 'Verified' },
            { filter: 'fixed' as FilterType, label: 'Fixed' },
            { filter: 'rejected' as FilterType, label: 'Rejected' },
          ]}
          renderItem={({ item }) => renderFilterButton(item.filter, item.label)}
          keyExtractor={(item) => item.filter}
          contentContainerStyle={styles.filtersContent}
        />
      </View>

      {/* Reports List */}
      <FlatList
        data={filteredReports}
        renderItem={renderReportItem}
        keyExtractor={(item) => item.id}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={theme.colors.primary}
          />
        }
        ListEmptyComponent={renderEmptyState}
        contentContainerStyle={[
          styles.listContainer,
          filteredReports.length === 0 && styles.emptyListContainer,
        ]}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  filtersContainer: {
    paddingVertical: theme.spacing.md,
    backgroundColor: theme.colors.background,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.glassBorder,
  },
  filtersContent: {
    paddingHorizontal: theme.spacing.md,
    gap: theme.spacing.sm,
  },
  filterButton: {
    paddingHorizontal: theme.spacing.lg,
    paddingVertical: theme.spacing.sm,
    borderRadius: theme.borderRadius.full,
    backgroundColor: theme.colors.glassBackground,
    borderWidth: 1,
    borderColor: theme.colors.glassBorder,
  },
  activeFilterButton: {
    backgroundColor: theme.colors.primary,
    borderColor: theme.colors.primary,
  },
  filterButtonText: {
    fontSize: theme.typography.sizes.sm,
    color: theme.colors.textSecondary,
    fontWeight: theme.typography.weights.medium,
  },
  activeFilterButtonText: {
    color: theme.colors.textWhite,
    fontWeight: theme.typography.weights.semibold,
  },
  listContainer: {
    padding: theme.spacing.md,
  },
  emptyListContainer: {
    flex: 1,
    justifyContent: 'center',
  },
  reportCard: {
    marginBottom: theme.spacing.md,
    padding: theme.spacing.lg,
  },
  reportContent: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  reportImage: {
    width: 80,
    height: 80,
    borderRadius: theme.borderRadius.md,
    marginRight: theme.spacing.md,
  },
  reportDetails: {
    flex: 1,
  },
  reportHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.sm,
  },
  reportDate: {
    fontSize: theme.typography.sizes.xs,
    color: theme.colors.textLight,
  },
  reportAddress: {
    fontSize: theme.typography.sizes.base,
    fontWeight: theme.typography.weights.semibold,
    color: theme.colors.textPrimary,
    marginBottom: theme.spacing.xs,
  },
  reportDescription: {
    fontSize: theme.typography.sizes.sm,
    color: theme.colors.textSecondary,
    marginBottom: theme.spacing.sm,
    lineHeight: 18,
  },
  reportMeta: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  severityText: {
    fontSize: theme.typography.sizes.xs,
    color: theme.colors.textLight,
    fontWeight: theme.typography.weights.medium,
  },
  reportActions: {
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: theme.spacing.sm,
  },
  viewMore: {
    fontSize: theme.typography.sizes.lg,
    color: theme.colors.primary,
    fontWeight: theme.typography.weights.bold,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: theme.spacing.xxl,
  },
  emptyStateIcon: {
    fontSize: 64,
    marginBottom: theme.spacing.lg,
  },
  emptyStateTitle: {
    fontSize: theme.typography.sizes.xl,
    fontWeight: theme.typography.weights.semibold,
    color: theme.colors.textPrimary,
    marginBottom: theme.spacing.sm,
    textAlign: 'center',
  },
  emptyStateSubtitle: {
    fontSize: theme.typography.sizes.base,
    color: theme.colors.textSecondary,
    textAlign: 'center',
    maxWidth: 280,
    lineHeight: 22,
    marginBottom: theme.spacing.xl,
  },
  addReportButton: {
    backgroundColor: theme.colors.primary,
    paddingHorizontal: theme.spacing.xl,
    paddingVertical: theme.spacing.md,
    borderRadius: theme.borderRadius.md,
    ...theme.shadows.medium,
  },
  addReportButtonText: {
    color: theme.colors.textWhite,
    fontSize: theme.typography.sizes.base,
    fontWeight: theme.typography.weights.semibold,
  },
});
