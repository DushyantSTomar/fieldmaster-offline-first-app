/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 *
 * @format
 */

import { useEffect } from 'react';
import { StatusBar } from 'react-native';
import { Provider as PaperProvider } from 'react-native-paper';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Provider, useSelector, useDispatch } from 'react-redux';
import { store, RootState, AppDispatch } from './src/redux/store';
import { loadTheme } from './src/redux/slices/themeSlice';
import { initDatabase } from './src/database/db';
import { AppNavigator } from './src/navigation/AppNavigator';
import { CustomDarkTheme, CustomLightTheme } from './src/theme/themes';

// Separate component to access Redux store
const AppContent = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { isDark, loading } = useSelector((state: RootState) => state.theme);
  console.log('[App.tsx] Render. isDark:', isDark, 'loading:', loading);

  useEffect(() => {
    // Initialize DB and load theme
    const init = async () => {
      try {
        await initDatabase();
        dispatch(loadTheme());
      } catch (e) {
        console.error(e);
      }
    };
    init();
  }, [dispatch]);

  const theme = isDark ? CustomDarkTheme : CustomLightTheme;

  if (loading) return null; // Or splash screen

  return (
    <PaperProvider key={isDark ? 'dark' : 'light'} theme={theme}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} backgroundColor={theme.colors.background} />
      <AppNavigator />
    </PaperProvider>
  );
};

function App() {
  return (
    <Provider store={store}>
      <SafeAreaProvider>
        <AppContent />
      </SafeAreaProvider>
    </Provider>
  );
}

export default App;
