import React, { useEffect } from 'react';
import { StatusBar } from 'react-native';
import { Provider as PaperProvider } from 'react-native-paper';
import { Provider as ReduxProvider, useDispatch, useSelector } from 'react-redux';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Alert, StyleSheet, View } from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { store, AppDispatch, RootState } from './redux/store';
import { CustomDarkTheme, CustomLightTheme } from './theme/themes';
import { AppNavigator } from './navigation/AppNavigator';
import { initDatabase } from './database/db';
import { SplashScreen } from './screens';
import { checkAuthSession } from './redux/slices/authSlice';
import { loadTheme } from './redux/slices/themeSlice';

// Create a child component to use dispatch
const AppContent = () => {
    const dispatch = useDispatch<AppDispatch>();
    const [isDbReady, setIsDbReady] = React.useState(false);

    // Get theme from Redux
    const { isDark } = useSelector((state: RootState) => state.theme);
    const theme = isDark ? CustomDarkTheme : CustomLightTheme;

    useEffect(() => {
        const init = async () => {
            try {
                await initDatabase();
                await dispatch(loadTheme()); // Load theme first
                await dispatch(checkAuthSession()); // Check if user is already logged in
                setIsDbReady(true);
            } catch (e: any) {
                console.error('Initialization Failed:', e);
                Alert.alert('Initialization Error', e.message || 'Unknown error occurred');
                setIsDbReady(true);
            }
        };
        init();
    }, [dispatch]);

    if (!isDbReady) {
        return <SplashScreen />;
    }

    return (
        <PaperProvider
            key={isDark ? 'dark' : 'light'}
            theme={theme}
            settings={{
                icon: props => <MaterialCommunityIcons {...props} />,
            }}
        >
            <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} backgroundColor={theme.colors.background} />
            <SafeAreaProvider>
                <AppNavigator />
            </SafeAreaProvider>
        </PaperProvider>
    );
};

const App = () => {
    return (
        <ReduxProvider store={store}>
            <AppContent />
        </ReduxProvider>
    );
};

export default App;
