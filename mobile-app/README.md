# 📱 Pothole Detection Mobile App (React Native)

A mobile application for reporting and tracking potholes with glassmorphism UI design.

## 🎨 Features

- **🔐 Authentication**: Google Sign-In & Email/Password
- **📷 Camera Integration**: Capture pothole photos with GPS
- **🗺️ Interactive Map**: View all reported potholes
- **📊 Status Tracking**: Track report status (Pending/Verified/Fixed)
- **🔔 Push Notifications**: Real-time status updates
- **💎 Glassmorphism UI**: Modern translucent design

## 🏗️ Tech Stack

- **Framework**: React Native 0.81+
- **Language**: TypeScript
- **Navigation**: React Navigation 6
- **State Management**: React Hooks
- **Backend**: Firebase (Auth, Firestore, Storage)
- **Maps**: Google Maps (react-native-maps)
- **Camera**: React Native Camera
- **UI**: Custom glassmorphism components

## 📦 Dependencies

```json
{
  "react": "18.2.0",
  "react-native": "0.81.1",
  "@react-navigation/native": "^6.1.7",
  "@react-navigation/bottom-tabs": "^6.5.8",
  "@react-navigation/native-stack": "^6.9.13",
  "@react-native-firebase/app": "^18.4.0",
  "@react-native-firebase/auth": "^18.4.0",
  "@react-native-firebase/firestore": "^18.4.0",
  "@react-native-firebase/storage": "^18.4.0",
  "react-native-maps": "^1.7.1",
  "react-native-camera": "^4.2.1",
  "react-native-image-picker": "^5.6.0",
  "react-native-linear-gradient": "^2.8.3",
  "react-native-vector-icons": "^10.0.0"
}
```

## 🚀 Installation

### Prerequisites
- Node.js 16+
- React Native CLI
- Android Studio / Xcode
- Firebase project setup

### Setup Steps

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **iOS Setup**
   ```bash
   cd ios && pod install && cd ..
   ```

3. **Firebase Configuration**
   - Add `google-services.json` (Android) to `android/app/`
   - Add `GoogleService-Info.plist` (iOS) to `ios/PotholeApp/`
   - Update `src/services/firebase.ts` with your config

4. **Google Maps API**
   - Get API key from Google Cloud Console
   - Add to `android/app/src/main/AndroidManifest.xml`:
     ```xml
     <meta-data
       android:name="com.google.android.geo.API_KEY"
       android:value="YOUR_API_KEY"/>
     ```
   - Add to `ios/PotholeApp/AppDelegate.m`:
     ```objc
     [GMSServices provideAPIKey:@"YOUR_API_KEY"];
     ```

## 🔧 Development

### Run on Android
```bash
npm run android
```

### Run on iOS
```bash
npm run ios
```

### Start Metro Bundler
```bash
npm start
```

### Debug
```bash
# Enable remote debugging
# Shake device and select "Debug"
```

## 📱 App Structure

```
src/
├── components/          # Reusable UI components
│   └── GlassComponents.tsx
├── screens/            # App screens
│   ├── LoginScreen.tsx
│   ├── ReportPotholeScreen.tsx
│   ├── MapViewScreen.tsx
│   ├── MyReportsScreen.tsx
│   └── PotholeDetailsScreen.tsx
├── services/           # External services
│   ├── firebase.ts
│   └── location.ts
├── types/             # TypeScript types
│   └── index.ts
├── utils/             # Utilities
│   └── theme.ts
└── App.tsx           # Main app component
```

## 🎨 Design System

### Color Palette
```typescript
colors: {
  primary: '#667eea',
  primaryDark: '#764ba2',
  pending: '#FF6B6B',
  verified: '#4ECDC4',
  fixed: '#45B7D1',
  rejected: '#96CEB4',
}
```

### Glassmorphism Style
```typescript
glassmorphism: {
  background: 'rgba(255, 255, 255, 0.25)',
  backdropFilter: 'blur(10px)',
  borderRadius: 16,
  borderWidth: 1,
  borderColor: 'rgba(255, 255, 255, 0.18)',
}
```

## 📸 Screenshots

### Login Screen
- Glassmorphism login form
- Google Sign-In integration
- Email/password authentication

### Report Pothole
- Camera preview
- GPS location capture
- Severity selection
- Description input

### Map View
- Google Maps integration
- Color-coded markers
- Filter by status
- User location

### My Reports
- List of user reports
- Status badges
- Filter functionality
- Pull to refresh

## 🔔 Push Notifications

Configure Firebase Cloud Messaging:

1. **Android**: Add `google-services.json`
2. **iOS**: Add `GoogleService-Info.plist` and configure APNS
3. **Permissions**: Request notification permissions

```typescript
// Example notification handler
messaging().onMessage(async remoteMessage => {
  Alert.alert('New Status Update', remoteMessage.notification.body);
});
```

## 🗺️ Maps Integration

### Google Maps Setup
1. Enable Maps SDK in Google Cloud Console
2. Configure API key in app
3. Add location permissions

### Custom Markers
```typescript
const renderMarker = (report: PotholeReport) => (
  <Marker
    coordinate={{
      latitude: report.latitude,
      longitude: report.longitude,
    }}
    pinColor={getStatusColor(report.status)}
    onPress={() => handleMarkerPress(report)}
  />
);
```

## 🔐 Permissions

### Android (`android/app/src/main/AndroidManifest.xml`)
```xml
<uses-permission android:name="android.permission.CAMERA" />
<uses-permission android:name="android.permission.ACCESS_FINE_LOCATION" />
<uses-permission android:name="android.permission.WRITE_EXTERNAL_STORAGE" />
```

### iOS (`ios/PotholeApp/Info.plist`)
```xml
<key>NSCameraUsageDescription</key>
<string>This app needs camera access to capture pothole photos</string>
<key>NSLocationWhenInUseUsageDescription</key>
<string>This app needs location access to tag pothole reports</string>
```

## 🔥 Firebase Configuration

### Firestore Security Rules
```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /reports/{reportId} {
      allow read: if true;
      allow write: if request.auth != null;
      allow update: if request.auth != null && 
        (resource.data.userId == request.auth.uid || 
         get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin');
    }
    
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
  }
}
```

### Storage Rules
```javascript
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /images/{allPaths=**} {
      allow read: if true;
      allow write: if request.auth != null;
    }
  }
}
```

## 🏗️ Build & Deploy

### Android APK
```bash
cd android
./gradlew assembleRelease
# APK location: android/app/build/outputs/apk/release/
```

### iOS IPA
```bash
cd ios
xcodebuild -workspace PotholeApp.xcworkspace -scheme PotholeApp archive
# Use Xcode Organizer to export IPA
```

### Play Store / App Store
1. Follow platform-specific guidelines
2. Update version in `package.json`
3. Generate signed builds
4. Upload through respective consoles

## 🧪 Testing

### Unit Tests
```bash
npm test
```

### E2E Tests (Detox)
```bash
npm run detox:build
npm run detox:test
```

### Manual Testing Checklist
- [ ] Login/Sign up flows
- [ ] Camera functionality
- [ ] GPS location capture
- [ ] Map marker interaction
- [ ] Status updates
- [ ] Push notifications

## 📊 Performance

### Optimization Tips
- Optimize images with proper compression
- Lazy load map markers
- Use FlatList for long lists
- Implement proper navigation transitions
- Cache Firebase data appropriately

### Bundle Analysis
```bash
npx react-native bundle --platform android --dev false --entry-file index.js --bundle-output android-bundle.js --assets-dest android-assets
```

## 🐛 Troubleshooting

### Common Issues

1. **Metro bundler issues**
   ```bash
   npx react-native start --reset-cache
   ```

2. **Android build fails**
   ```bash
   cd android && ./gradlew clean && cd ..
   ```

3. **iOS build fails**
   ```bash
   cd ios && pod deintegrate && pod install && cd ..
   ```

4. **Firebase not initialized**
   - Check google-services.json/GoogleService-Info.plist
   - Verify bundle identifiers match

## 📝 Contributing

1. Fork the repository
2. Create feature branch
3. Follow TypeScript best practices
4. Add unit tests for new features
5. Submit pull request

## 📄 License

MIT License - see [LICENSE](../LICENSE) file for details.
