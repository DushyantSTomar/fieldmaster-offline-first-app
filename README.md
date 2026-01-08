# FieldMaster - Offline-First Field Sales App

**FieldMaster** is a robust, production-grade mobile application designed for field sales agents operating in areas with unstable internet connectivity. Built with **React Native** and **SQLite**, it follows a strict **Offline-First** architecture, ensuring 100% functionality without a network connection.

## 🚀 Key Features

### 1. Offline-First Architecture
- **Local SQLite Database:** All data (Visits, Clients, Photos) is stored locally first using `react-native-quick-sqlite`.
- **Sync Queue:** Mutations (Create/Update/Delete) are queued and automatically synced when the network becomes available.
- **Fault Tolerance:** The sync engine handles failures gracefully, retrying individual items without blocking the queue.

### 2. Robust Visit Management
- **Dashboard:** View daily schedules and quick stats.
- **Visit Tracking:** Create and update visits with status (Pending/Completed).
- **Rich Media:** Capture **Photos** and collect **Digital Signatures** directly in the app.

### 3. Advanced UI/UX
- **Dark Mode:** Fully supported dark theme with high-contrast visibility.
- **Dynamic Theming:** Seamless toggling between light and dark modes with persistent checking.
- **Optimistic Updates:** UI updates instantly (e.g., Theme Toggle, Status Change) while background operations handle persistence.

### 4. Performance
- **Optimized Lists:** Efficient rendering of large task lists.
- **Native Performance:** Uses JSI-based SQLite bindings for lightning-fast database operations.

## 🛠 Tech Stack

- **Framework:** React Native (CLI)
- **Language:** TypeScript
- **State Management:** Redux Toolkit (Async Thunks)
- **Navigation:** React Navigation v7
- **Database:** react-native-quick-sqlite
- **UI Components:** React Native Paper v5
- **Charts:** React Native SVG
- **Forms:** React Hook Form + Yup

## 📱 Screenshots

| Dashboard (Light) | Dashboard (Dark) | Component |
| ----------------- | ---------------- | --------- |
| *(Add Screens)*   | *(Add Screens)*  | *(Add)*   |

## 🏁 Getting Started

### Prerequisites
- Node.js > 18
- Ruby 2.6.10 (for iOS)
- CocoaPods

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/DushyantSTomar/fieldmaster-offline-first-app.git
   cd FieldSalesApp
   ```

2. **Install Dependencies**
   ```bash
   npm install
   ```

3. **Install iOS Pods**
   ```bash
   cd ios
   pod install
   cd ..
   ```

4. **Run the App**
   ```bash
   # iOS
   npm run ios

   # Android
   npm run android
   ```

## 📂 Project Structure

```
src/
├── database/         # SQLite Schema and Initialization
├── navigation/       # Stack & Tab Navigators
├── redux/            # Slices (Visits, Theme, Auth)
├── screens/          # Application Screens
├── services/         # Sync Service & API mocks
├── theme/            # Custom Light/Dark Themes
└── types/            # TypeScript Interfaces
```

## 🤝 Contributing

1. Fork the Project
2. Create your Feature Branch (`git checkout -b feature/AmazingFeature`)
3. Commit your Changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the Branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License

Distributed under the MIT License.
