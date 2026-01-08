import { MD3DarkTheme, MD3LightTheme, adaptNavigationTheme } from 'react-native-paper';
import {
    DarkTheme as NavDarkTheme,
    DefaultTheme as NavDefaultTheme,
} from '@react-navigation/native';

// Define custom colors
const lightColors = {
    ...MD3LightTheme.colors,
    primary: '#006C4C', // Deep Green
    background: '#FAF9F6', // Warm Cream (Premium)
    surface: '#FFFFFF',
    onSurface: '#191C1C',
};
console.log('[[themes.ts]] Light Colors Loaded. BG:', lightColors.background);

const darkColors = {
    ...MD3DarkTheme.colors,
    primary: '#4CD9A4', // Bright Green
    background: '#121212', // True Dark
    surface: '#1E1E1E',
    onSurface: '#E6E1E5',
};

export const CustomLightTheme = {
    ...MD3LightTheme,
    colors: lightColors,
};

export const CustomDarkTheme = {
    ...MD3DarkTheme,
    colors: darkColors,
};

// Adapt for Navigation
const { LightTheme, DarkTheme } = adaptNavigationTheme({
    reactNavigationLight: NavDefaultTheme,
    reactNavigationDark: NavDarkTheme,
});

export const NavigationLightTheme = {
    ...LightTheme,
    colors: {
        ...LightTheme.colors,
        primary: lightColors.primary,
        background: lightColors.background,
        card: lightColors.surface,
        text: lightColors.onSurface,
    },
};

export const NavigationDarkTheme = {
    ...DarkTheme,
    colors: {
        ...DarkTheme.colors,
        primary: darkColors.primary,
        background: darkColors.background,
        card: darkColors.surface,
        text: darkColors.onSurface,
    },
};
