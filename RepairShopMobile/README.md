# 📱 Repair Shop Mobile App

A React Native mobile app for managing repair shop work orders, built with Expo.

## 🚀 Quick Start with Expo Go

### Prerequisites
- Install [Expo Go](https://expo.dev/client) on your mobile device
- Install [Node.js](https://nodejs.org/) (v16 or later)
- Install Expo CLI: `npm install -g @expo/cli`

### Development Setup

1. **Install Dependencies**
   ```bash
   cd RepairShopMobile
   npm install
   ```

2. **Start Development Server**
   ```bash
   npm start
   # or
   expo start
   ```

3. **Run on Device**
   - **iOS**: Scan QR code with Camera app
   - **Android**: Scan QR code with Expo Go app
   - **Simulator**: Press `i` for iOS simulator or `a` for Android emulator

## 📱 Features

### 🔧 **Core Functionality**
- **Dashboard**: Overview of work orders and shop statistics
- **Work Order Management**: View, create, and update work orders
- **Customer Information**: Manage customer details and contacts
- **Vehicle Tracking**: Track vehicle information and service history
- **Real-time Sync**: Data synchronization with web application

### 👥 **User Roles**
- **Admin**: Full access to all features
- **Service Writer**: Create and manage work orders
- **Technician**: View and update work progress
- **Customer**: View work order status (future feature)

### 📊 **Mobile-Optimized Features**
- **Touch-friendly Interface**: Optimized for mobile interaction
- **Offline Support**: Basic functionality when offline
- **Push Notifications**: Work order updates (future feature)
- **Camera Integration**: Photo capture for documentation

## 🛠 **Development Commands**

```bash
# Start development server
npm start

# Start with specific platform
npm run android    # Android emulator
npm run ios        # iOS simulator
npm run web        # Web browser

# Clear cache and restart
expo start --clear

# Check for issues
expo doctor
```

## 📦 **Project Structure**

```
RepairShopMobile/
├── App.tsx                 # Main app component
├── app.json               # Expo configuration
├── package.json           # Dependencies
├── components/            # React Native components
│   ├── LoginScreen.tsx    # Authentication
│   ├── DashboardScreen.tsx # Main dashboard
│   └── WorkOrderListScreen.tsx # Work orders
├── context/               # React Context
│   └── AppContext.tsx     # Global state management
├── types/                 # TypeScript definitions
│   └── index.ts          # Type definitions
└── assets/               # Images and icons
    ├── icon.png
    ├── splash.png
    └── adaptive-icon.png
```

## 🔗 **Deep Linking**

The app supports deep linking for seamless integration:

- **Custom Scheme**: `repairshop://dashboard`
- **Universal Links**: `https://repairshopmanager.app/workorders`
- **Expo Go**: `exp://localhost:8081/--/dashboard`

## 🚀 **Building for Production**

### EAS Build (Recommended)
```bash
# Install EAS CLI
npm install -g eas-cli

# Configure build
eas build:configure

# Build for Android
eas build --platform android

# Build for iOS
eas build --platform ios
```

### Local Build
```bash
# Android APK
expo build:android

# iOS IPA
expo build:ios
```

## 🔧 **Configuration**

### Environment Variables
Create `.env` file in project root:
```env
EXPO_PUBLIC_API_URL=https://your-api-url.com
EXPO_PUBLIC_GOOGLE_CLIENT_ID=your-google-client-id
```

### App Configuration
Edit `app.json` for:
- App name and description
- Icons and splash screens
- Permissions and capabilities
- Build settings

## 📱 **Testing on Device**

### With Expo Go
1. Install Expo Go from App Store/Play Store
2. Run `expo start` in terminal
3. Scan QR code with device camera (iOS) or Expo Go app (Android)

### With Development Build
1. Create development build: `eas build --profile development`
2. Install build on device
3. Run `expo start --dev-client`

## 🐛 **Troubleshooting**

### Common Issues
- **Metro bundler issues**: Run `expo start --clear`
- **Package conflicts**: Delete `node_modules` and run `npm install`
- **Expo Go connection**: Ensure device and computer are on same network
- **Build errors**: Check `expo doctor` for configuration issues

### Debug Tools
- **React Native Debugger**: Advanced debugging
- **Flipper**: Network and performance monitoring
- **Expo Dev Tools**: Built-in debugging interface

## 📚 **Resources**

- [Expo Documentation](https://docs.expo.dev/)
- [React Native Documentation](https://reactnative.dev/)
- [React Navigation](https://reactnavigation.org/)
- [Expo Go App](https://expo.dev/client)

## 🤝 **Contributing**

1. Fork the repository
2. Create feature branch: `git checkout -b feature/new-feature`
3. Commit changes: `git commit -am 'Add new feature'`
4. Push to branch: `git push origin feature/new-feature`
5. Submit pull request

## 📄 **License**

This project is licensed under the MIT License - see the LICENSE file for details.