import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Image,
  StyleSheet,
  Alert,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { GlassCard, GlassButton, StatusBadge } from '../components/GlassComponents';
import { FirebaseService } from '../services/firebase';
import { LocationService } from '../services/location';
import theme from '../utils/theme';
import { NavigationProps, Location, SeverityLevel } from '../types';

export const ReportPotholeScreen: React.FC<NavigationProps> = ({ navigation }) => {
  const [image, setImage] = useState<string | null>(null);
  const [location, setLocation] = useState<Location | null>(null);
  const [description, setDescription] = useState('');
  const [severity, setSeverity] = useState<SeverityLevel>('medium');
  const [loading, setLoading] = useState(false);
  const [locationLoading, setLocationLoading] = useState(true);

  useEffect(() => {
    getCurrentLocation();
  }, []);

  const getCurrentLocation = async () => {
    try {
      const currentLocation = await LocationService.getCurrentLocation();
      setLocation(currentLocation);
    } catch (error) {
      Alert.alert('Error', 'Failed to get location');
    } finally {
      setLocationLoading(false);
    }
  };

  const handleImagePicker = () => {
    // In real implementation, this would use react-native-image-picker
    Alert.alert(
      'Select Image',
      'Choose an option',
      [
        { text: 'Camera', onPress: () => openCamera() },
        { text: 'Gallery', onPress: () => openGallery() },
        { text: 'Cancel', style: 'cancel' },
      ]
    );
  };

  const openCamera = () => {
    // Mock camera functionality
    setTimeout(() => {
      setImage('https://example.com/pothole-image.jpg');
    }, 1000);
  };

  const openGallery = () => {
    // Mock gallery functionality
    setTimeout(() => {
      setImage('https://example.com/pothole-image.jpg');
    }, 1000);
  };

  const submitReport = async () => {
    if (!image) {
      Alert.alert('Error', 'Please capture an image of the pothole');
      return;
    }

    if (!location) {
      Alert.alert('Error', 'Location is required');
      return;
    }

    setLoading(true);
    try {
      const reportData = {
        imageUrl: image,
        latitude: location.latitude,
        longitude: location.longitude,
        address: location.address,
        description,
        severity,
        status: 'pending',
        timestamp: new Date(),
      };

      await FirebaseService.createReport(reportData);
      
      Alert.alert(
        'Success',
        'Pothole reported successfully!',
        [{ text: 'OK', onPress: () => navigation.goBack() }]
      );
    } catch (error) {
      Alert.alert('Error', 'Failed to submit report');
    } finally {
      setLoading(false);
    }
  };

  const getSeverityColor = (level: SeverityLevel) => {
    switch (level) {
      case 'low': return theme.colors.fixed;
      case 'medium': return theme.colors.verified;
      case 'high': return theme.colors.pending;
      default: return theme.colors.textSecondary;
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      <GlassCard>
        <Text style={styles.title}>Report Pothole</Text>
        
        {/* Image Capture Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>📷 Photo</Text>
          <TouchableOpacity
            style={styles.imageContainer}
            onPress={handleImagePicker}
          >
            {image ? (
              <Image source={{ uri: image }} style={styles.previewImage} />
            ) : (
              <View style={styles.imagePlaceholder}>
                <Text style={styles.imageIcon}>📷</Text>
                <Text style={styles.imagePlaceholderText}>Tap to capture photo</Text>
              </View>
            )}
          </TouchableOpacity>
        </View>

        {/* Location Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>📍 Location</Text>
          {locationLoading ? (
            <View style={styles.locationLoading}>
              <ActivityIndicator color={theme.colors.primary} />
              <Text style={styles.locationText}>Getting location...</Text>
            </View>
          ) : location ? (
            <View style={styles.locationContainer}>
              <Text style={styles.locationText}>
                🎯 {location.latitude.toFixed(4)}, {location.longitude.toFixed(4)}
              </Text>
              {location.address && (
                <Text style={styles.addressText}>{location.address}</Text>
              )}
              <TouchableOpacity onPress={getCurrentLocation}>
                <Text style={styles.refreshLocation}>🔄 Refresh Location</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <TouchableOpacity onPress={getCurrentLocation}>
              <Text style={styles.refreshLocation}>📍 Get Location</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Severity Selection */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>⚠️ Severity</Text>
          <View style={styles.severityContainer}>
            {(['low', 'medium', 'high'] as SeverityLevel[]).map((level) => (
              <TouchableOpacity
                key={level}
                style={[
                  styles.severityOption,
                  {
                    backgroundColor: severity === level ? getSeverityColor(level) : theme.colors.glassBackground,
                    borderColor: getSeverityColor(level),
                  }
                ]}
                onPress={() => setSeverity(level)}
              >
                <Text style={[
                  styles.severityText,
                  { color: severity === level ? theme.colors.textWhite : getSeverityColor(level) }
                ]}>
                  {level.toUpperCase()}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Description */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>📝 Description (Optional)</Text>
          <TextInput
            style={styles.descriptionInput}
            placeholder="Describe the pothole condition, size, traffic impact..."
            placeholderTextColor={theme.colors.textLight}
            value={description}
            onChangeText={setDescription}
            multiline
            numberOfLines={4}
            textAlignVertical="top"
          />
        </View>

        {/* Submit Button */}
        <GlassButton
          title={loading ? 'Submitting...' : 'Submit Report'}
          onPress={submitReport}
          disabled={loading || !image || !location}
          style={styles.submitButton}
        />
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
  title: {
    fontSize: theme.typography.sizes.xl,
    fontWeight: theme.typography.weights.bold,
    color: theme.colors.textPrimary,
    textAlign: 'center',
    marginBottom: theme.spacing.lg,
  },
  section: {
    marginBottom: theme.spacing.lg,
  },
  sectionTitle: {
    fontSize: theme.typography.sizes.lg,
    fontWeight: theme.typography.weights.semibold,
    color: theme.colors.textPrimary,
    marginBottom: theme.spacing.md,
  },
  imageContainer: {
    borderRadius: theme.borderRadius.md,
    overflow: 'hidden',
    backgroundColor: theme.colors.glassBackground,
    borderWidth: 2,
    borderColor: theme.colors.glassBorder,
    borderStyle: 'dashed',
  },
  previewImage: {
    width: '100%',
    height: 200,
    resizeMode: 'cover',
  },
  imagePlaceholder: {
    height: 200,
    justifyContent: 'center',
    alignItems: 'center',
  },
  imageIcon: {
    fontSize: 48,
    marginBottom: theme.spacing.sm,
  },
  imagePlaceholderText: {
    fontSize: theme.typography.sizes.base,
    color: theme.colors.textSecondary,
  },
  locationLoading: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  locationContainer: {
    backgroundColor: theme.colors.glassBackground,
    borderRadius: theme.borderRadius.sm,
    padding: theme.spacing.md,
    borderWidth: 1,
    borderColor: theme.colors.glassBorder,
  },
  locationText: {
    fontSize: theme.typography.sizes.base,
    color: theme.colors.textPrimary,
    marginBottom: theme.spacing.xs,
  },
  addressText: {
    fontSize: theme.typography.sizes.sm,
    color: theme.colors.textSecondary,
    marginBottom: theme.spacing.sm,
  },
  refreshLocation: {
    fontSize: theme.typography.sizes.sm,
    color: theme.colors.primary,
    fontWeight: theme.typography.weights.medium,
  },
  severityContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  severityOption: {
    flex: 1,
    margin: theme.spacing.xs,
    paddingVertical: theme.spacing.md,
    borderRadius: theme.borderRadius.sm,
    borderWidth: 2,
    alignItems: 'center',
  },
  severityText: {
    fontSize: theme.typography.sizes.sm,
    fontWeight: theme.typography.weights.semibold,
  },
  descriptionInput: {
    backgroundColor: theme.colors.glassBackground,
    borderWidth: 1,
    borderColor: theme.colors.glassBorder,
    borderRadius: theme.borderRadius.sm,
    padding: theme.spacing.md,
    fontSize: theme.typography.sizes.base,
    color: theme.colors.textPrimary,
    minHeight: 100,
  },
  submitButton: {
    marginTop: theme.spacing.md,
  },
});
