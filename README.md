# 🕳️ Pothole Detection System

A comprehensive pothole detection and reporting system with mobile app, web dashboard, Firebase backend, and automated workflows.

## 🏗️ Architecture Overview

```
📱 Mobile App (React Native)
├── Camera capture & GPS
├── Google Maps integration
├── Firebase Auth
└── Push notifications

💻 Web App (Next.js)
├── Admin dashboard
├── Analytics & reporting
├── Map visualization
└── Glassmorphism UI

🔥 Firebase Backend
├── Firestore database
├── Storage for images
├── Authentication
└── Cloud functions

🤖 n8n Automation
├── Municipal notifications
├── Status update workflows
└── Weekly reports

🎨 Figma Design System
├── Mobile UI components
├── Web dashboard designs
└── Design tokens
```

## 🚀 Quick Start

1. **Clone and Setup**
   ```bash
   cd pothole-detection-system
   npm run setup
   ```

2. **Configure Firebase**
   ```bash
   cd firebase-backend
   firebase init
   # Add your Firebase config
   ```

3. **Run Mobile App**
   ```bash
   cd mobile-app
   npm install
   npx react-native run-android # or run-ios
   ```

4. **Run Web App**
   ```bash
   cd web-app
   npm install
   npm run dev
   ```

## 📱 Mobile App Features

- 📸 **Camera Integration** - Capture pothole photos with GPS
- 🗺️ **Map View** - View all reported potholes
- 👤 **User Profile** - Track personal reports
- 🔔 **Push Notifications** - Status updates
- 🔐 **Firebase Auth** - Google & Email login

## 💻 Web App Features

- 📊 **Admin Dashboard** - Manage all reports
- 📈 **Analytics** - Pothole trends and statistics
- 🗺️ **Map Integration** - Google Maps with markers
- ✅ **Status Management** - Approve/reject reports
- 👥 **User Management** - Admin controls

## 🔥 Firebase Structure

```javascript
// Firestore Collections
reports: {
  id: string,
  userId: string,
  imageUrl: string,
  latitude: number,
  longitude: number,
  status: 'pending' | 'verified' | 'fixed' | 'rejected',
  timestamp: Date,
  description?: string,
  severity: 'low' | 'medium' | 'high'
}

users: {
  uid: string,
  email: string,
  displayName: string,
  role: 'user' | 'admin',
  createdAt: Date
}
```

## 🤖 n8n Workflows

1. **New Report Notification**
   - Trigger: New Firestore document
   - Action: Email/SMS to municipal authority

2. **Status Update Notification**
   - Trigger: Status field change
   - Action: Notify original reporter

3. **Weekly Summary**
   - Trigger: Scheduled (weekly)
   - Action: Generate analytics report

## 🎨 Design System

- **Primary Colors**: Blue-green gradient (#667eea → #764ba2)
- **UI Style**: Glassmorphism with translucent cards
- **Typography**: Inter font family
- **Components**: Reusable design tokens

## 📦 Tech Stack

### Mobile (React Native)
- React Native 0.72+
- React Navigation 6
- Firebase SDK
- React Native Maps
- React Native Camera
- React Native Push Notifications

### Web (Next.js)
- Next.js 14
- React 18
- TypeScript
- Tailwind CSS
- Firebase Web SDK
- Google Maps API
- Chart.js for analytics

### Backend (Firebase)
- Firestore Database
- Firebase Storage
- Firebase Authentication
- Cloud Functions
- Firebase Hosting

### Automation (n8n)
- Custom workflows
- Firebase integration
- Email/SMS notifications
- Scheduled tasks

## 🚀 Deployment

### Web App
```bash
cd web-app
npm run build
firebase deploy --only hosting
```

### Mobile App
```bash
cd mobile-app
# Android
cd android && ./gradlew assembleRelease
# iOS
cd ios && xcodebuild -workspace PotholeApp.xcworkspace -scheme PotholeApp archive
```

## 📱 Installation Guide

See individual README files in each directory:
- [Mobile App Setup](./mobile-app/README.md)
- [Web App Setup](./web-app/README.md)
- [Firebase Backend Setup](./firebase-backend/README.md)
- [n8n Workflows Setup](./n8n-workflows/README.md)

## 🤝 Contributing

1. Fork the repository
2. Create feature branch
3. Commit changes
4. Push to branch
5. Create Pull Request

## 📄 License

MIT License - see [LICENSE](LICENSE) file for details.
