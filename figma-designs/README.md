# 🎨 Figma Design System - Pothole Detection App

## 📱 Mobile App Screens Design Specifications

### Design Tokens

#### Colors
```css
/* Primary Colors */
--primary-gradient: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
--primary-blue: #667eea;
--primary-purple: #764ba2;

/* Status Colors */
--status-pending: #FF6B6B;
--status-verified: #4ECDC4;
--status-fixed: #45B7D1;
--status-rejected: #96CEB4;

/* Glassmorphism */
--glass-bg: rgba(255, 255, 255, 0.25);
--glass-border: rgba(255, 255, 255, 0.18);
--glass-shadow: 0 8px 32px 0 rgba(31, 38, 135, 0.37);

/* Text Colors */
--text-primary: #2D3748;
--text-secondary: #718096;
--text-light: #A0AEC0;
--text-white: #FFFFFF;
```

#### Typography
```css
/* Font Family */
--font-primary: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;

/* Font Sizes */
--text-xs: 12px;
--text-sm: 14px;
--text-base: 16px;
--text-lg: 18px;
--text-xl: 20px;
--text-2xl: 24px;
--text-3xl: 30px;

/* Font Weights */
--font-light: 300;
--font-normal: 400;
--font-medium: 500;
--font-semibold: 600;
--font-bold: 700;
```

#### Spacing
```css
--spacing-xs: 4px;
--spacing-sm: 8px;
--spacing-md: 16px;
--spacing-lg: 24px;
--spacing-xl: 32px;
--spacing-2xl: 48px;
```

#### Border Radius
```css
--radius-sm: 8px;
--radius-md: 12px;
--radius-lg: 16px;
--radius-xl: 24px;
--radius-full: 9999px;
```

## 📱 Mobile Screens Layout

### 1. Login/Sign Up Screen
```
┌─────────────────────────┐
│    🕳️ PotholeTracker    │
│                         │
│  ┌─────────────────┐   │
│  │  Email Input    │   │
│  └─────────────────┘   │
│                         │
│  ┌─────────────────┐   │
│  │  Password Input │   │
│  └─────────────────┘   │
│                         │
│  ┌─────────────────┐   │
│  │   Login Button  │   │
│  └─────────────────┘   │
│                         │
│      ── OR ──          │
│                         │
│  ┌─────────────────┐   │
│  │ 🔍 Google Sign In │  │
│  └─────────────────┘   │
│                         │
│   New? Sign Up Here     │
└─────────────────────────┘
```

### 2. Report Pothole Screen
```
┌─────────────────────────┐
│ ←  Report Pothole       │
├─────────────────────────┤
│                         │
│  ┌─────────────────┐   │
│  │                 │   │
│  │   Camera Preview│   │
│  │                 │   │
│  │       📷        │   │
│  └─────────────────┘   │
│                         │
│  📍 Location: Auto      │
│  🎯 GPS: 37.7749, -122 │
│                         │
│  ┌─────────────────┐   │
│  │ Add Description │   │
│  │                 │   │
│  └─────────────────┘   │
│                         │
│  Severity: ⚪ Low       │
│           🟡 Medium    │
│           🔴 High      │
│                         │
│  ┌─────────────────┐   │
│  │  Submit Report  │   │
│  └─────────────────┘   │
└─────────────────────────┘
```

### 3. Map View Screen
```
┌─────────────────────────┐
│ 🗺️ Pothole Map    🔍 ⚙️│
├─────────────────────────┤
│                         │
│    🗺️ GOOGLE MAP       │
│                         │
│  🔴 ← Pending           │
│  🟢 ← Fixed             │
│  🟡 ← Verified          │
│                         │
│       📍 User           │
│                         │
│                         │
│                         │
│                         │
├─────────────────────────┤
│ 📍 My Location   🎯 +   │
└─────────────────────────┘
```

### 4. My Reports Screen
```
┌─────────────────────────┐
│ ←  My Reports      🔍   │
├─────────────────────────┤
│ Filter: [All] [Pending] │
│        [Fixed] [Verified]│
├─────────────────────────┤
│ ┌─────────────────────┐ │
│ │ 📷 [IMG] 🔴 Pending │ │
│ │ 123 Main St         │ │
│ │ 2 days ago          │ │
│ └─────────────────────┘ │
│                         │
│ ┌─────────────────────┐ │
│ │ 📷 [IMG] 🟢 Fixed   │ │
│ │ 456 Oak Ave         │ │
│ │ 1 week ago          │ │
│ └─────────────────────┘ │
│                         │
│ ┌─────────────────────┐ │
│ │ 📷 [IMG] 🟡 Verified│ │
│ │ 789 Pine St         │ │
│ │ 3 days ago          │ │
│ └─────────────────────┘ │
└─────────────────────────┘
```

### 5. Pothole Details Screen
```
┌─────────────────────────┐
│ ←  Pothole Details      │
├─────────────────────────┤
│  ┌─────────────────┐   │
│  │                 │   │
│  │   [FULL IMAGE]  │   │
│  │                 │   │
│  └─────────────────┘   │
│                         │
│  Status: 🔴 Pending     │
│  Location: 123 Main St  │
│  📍 37.7749, -122.4194 │
│  📅 Reported: 2 days ago│
│                         │
│  Description:           │
│  Large pothole causing  │
│  traffic issues...      │
│                         │
│  Severity: 🟡 Medium    │
│                         │
│  ┌─────────────────┐   │
│  │  Mark as Fixed  │   │
│  └─────────────────┘   │
│                         │
│  ┌─────────────────┐   │
│  │   View on Map   │   │
│  └─────────────────┘   │
└─────────────────────────┘
```

## 💻 Web App Pages Design

### 1. Dashboard
```
┌─────────────────────────────────────────────────────────┐
│ 🕳️ PotholeTracker Admin        Profile 👤 Logout      │
├─────────────────────────────────────────────────────────┤
│                                                         │
│ ┌─────┐ ┌─────┐ ┌─────┐ ┌─────┐                        │
│ │ 142 │ │ 23  │ │ 119 │ │ 8.5 │                        │
│ │Total│ │Pend │ │Fixed│ │Avg  │                        │
│ └─────┘ └─────┘ └─────┘ └─────┘                        │
│                                                         │
│ Recent Reports                    Quick Actions         │
│ ┌─────────────────────────────┐  ┌─────────────────┐    │
│ │ 📷 Main St    🔴 Pending   │  │ 📊 Analytics    │    │
│ │ 📷 Oak Ave    🟡 Verified  │  │ 🗺️ Map View     │    │
│ │ 📷 Pine St    🟢 Fixed     │  │ 👥 Users        │    │
│ │ 📷 Elm St     🔴 Pending   │  │ ⚙️ Settings     │    │
│ └─────────────────────────────┘  └─────────────────┘    │
│                                                         │
│ ┌─────────────────────────────────────────────────────┐ │
│ │               📈 Pothole Trends Chart               │ │
│ │                                                     │ │
│ └─────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────┘
```

### 2. Map View (Web)
```
┌─────────────────────────────────────────────────────────┐
│ 🕳️ PotholeTracker        🔍 Search    Filters ⚙️      │
├─────────────────────────────────────────────────────────┤
│                                                         │
│                    🗺️ GOOGLE MAP                       │
│                                                         │
│  🔴 Pending Reports      🟡 Verified Reports            │
│  🟢 Fixed Reports        📍 Selected Location           │
│                                                         │
│                                                         │
│                                                         │
│                                                         │
│ ┌─────────────────┐                                     │
│ │ Legend:         │                                     │
│ │ 🔴 Pending      │                                     │
│ │ 🟡 Verified     │                                     │
│ │ 🟢 Fixed        │                                     │
│ │ 🔵 Selected     │                                     │
│ └─────────────────┘                                     │
└─────────────────────────────────────────────────────────┘
```

### 3. Analytics Page
```
┌─────────────────────────────────────────────────────────┐
│ 🕳️ Analytics Dashboard                                 │
├─────────────────────────────────────────────────────────┤
│                                                         │
│ ┌─────────────────┐ ┌─────────────────┐ ┌─────────────┐ │
│ │  📊 Reports     │ │  ⏱️ Avg Fix Time │ │ 👥 Active   │ │
│ │  This Week      │ │  3.2 days       │ │ Users       │ │
│ │      +23        │ │  ⬇️ -0.5 days   │ │    847      │ │
│ └─────────────────┘ └─────────────────┘ └─────────────┘ │
│                                                         │
│ ┌─────────────────────────────────────────────────────┐ │
│ │         📈 Reports Over Time (Line Chart)           │ │
│ │                                                     │ │
│ │    /\      /\                                       │ │
│ │   /  \    /  \    /\                               │ │
│ │  /    \  /    \  /  \                              │ │
│ │ /      \/      \/    \                             │ │
│ │ Jan Feb Mar Apr May Jun                             │ │
│ └─────────────────────────────────────────────────────┘ │
│                                                         │
│ ┌─────────────────┐ ┌─────────────────────────────────┐ │
│ │ 🥧 Status Dist  │ │  📊 Top Locations               │ │
│ │                 │ │  1. Main St - 23 reports        │ │
│ │  🔴 35% Pending │ │  2. Oak Ave - 19 reports        │ │
│ │  🟡 25% Verified│ │  3. Pine St - 15 reports        │ │
│ │  🟢 40% Fixed   │ │  4. Elm St - 12 reports         │ │
│ └─────────────────┘ └─────────────────────────────────┘ │
└─────────────────────────────────────────────────────────┘
```

## 🎨 Glassmorphism Components

### Glass Card Component
```css
.glass-card {
  background: rgba(255, 255, 255, 0.25);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  border-radius: 16px;
  border: 1px solid rgba(255, 255, 255, 0.18);
  box-shadow: 0 8px 32px 0 rgba(31, 38, 135, 0.37);
  padding: 24px;
  margin: 16px;
}

.glass-button {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  backdrop-filter: blur(10px);
  border-radius: 12px;
  border: none;
  color: white;
  padding: 12px 24px;
  font-weight: 600;
  box-shadow: 0 4px 16px rgba(102, 126, 234, 0.4);
  transition: all 0.3s ease;
}

.glass-input {
  background: rgba(255, 255, 255, 0.2);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.3);
  border-radius: 8px;
  padding: 12px 16px;
  color: #2D3748;
  placeholder-color: #A0AEC0;
}
```

## 📐 Mobile App Component Specifications

### Navigation Components
- **Bottom Tab Bar**: Glassmorphism with icons for Home, Map, Reports, Profile
- **Header**: Gradient background with back button and title
- **Search Bar**: Glass input with search icon

### Button Variants
- **Primary Button**: Gradient background, white text
- **Secondary Button**: Glass background, colored text
- **Icon Button**: Circular, glass effect
- **Status Badge**: Color-coded by status (pending/verified/fixed)

### Card Components
- **Report Card**: Glass card with image, location, status
- **Summary Card**: Stats display with gradient accents
- **Detail Card**: Full-width with image and information

### Form Components
- **Glass Input**: Translucent with blur effect
- **Photo Picker**: Camera preview with capture button
- **Location Picker**: Map integration with GPS toggle

## 🖼️ Assets Needed

### Icons (SVG Format)
- Camera, Map, Profile, Settings
- GPS location, Search, Filter
- Status indicators (pending, verified, fixed)
- Navigation arrows, Plus button
- Google logo, Email icon

### Images
- App logo variations
- Placeholder pothole images
- Empty state illustrations
- Background patterns for glassmorphism

## 📱 Mobile Responsive Breakpoints
- Mobile: 375px - 414px
- Tablet: 768px - 1024px
- Desktop: 1200px+

## 🎯 Figma Deliverables

1. **Design System Page**: All tokens, colors, typography
2. **Mobile App Flows**: Complete user journey screens
3. **Web Dashboard**: Admin interface and analytics
4. **Component Library**: Reusable UI components
5. **Prototype**: Interactive clickable prototypes
6. **Export Assets**: Icons, images, and specifications

This design system provides a comprehensive foundation for building the pothole detection app with consistent glassmorphism aesthetics across mobile and web platforms.
