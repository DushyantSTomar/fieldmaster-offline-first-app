import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useSelector } from 'react-redux';
import { RootState } from '../redux/store';
import { NavigationLightTheme, NavigationDarkTheme } from '../theme/themes';

import {
    SplashScreen,
    LoginScreen,
    DashboardScreen,
    TasksScreen,
    AddVisitScreen,
    ClientDetailsScreen,
    SyncStatusScreen,
    ReportsScreen,
    SettingsScreen,
} from '../screens';

const Stack = createNativeStackNavigator();

export const AppNavigator = () => {
    const { isAuthenticated } = useSelector((state: RootState) => state.auth);
    const { isDark } = useSelector((state: RootState) => state.theme);

    const navigationTheme = isDark ? NavigationDarkTheme : NavigationLightTheme;

    return (
        <NavigationContainer theme={navigationTheme}>
            <Stack.Navigator screenOptions={{ headerShown: false }}>
                {!isAuthenticated ? (
                    <>
                        {/* <Stack.Screen name="Splash" component={SplashScreen} /> */}
                        <Stack.Screen name="Login" component={LoginScreen} />
                    </>
                ) : (
                    <>
                        <Stack.Screen name="Dashboard" component={DashboardScreen} />
                        <Stack.Screen name="Tasks" component={TasksScreen} />
                        <Stack.Screen name="AddVisit" component={AddVisitScreen} />
                        <Stack.Screen name="ClientDetails" component={ClientDetailsScreen} />
                        <Stack.Screen name="SyncStatus" component={SyncStatusScreen} />
                        <Stack.Screen name="Reports" component={ReportsScreen} />
                        <Stack.Screen name="Settings" component={SettingsScreen} />
                    </>
                )}
            </Stack.Navigator>
        </NavigationContainer>
    );
};
