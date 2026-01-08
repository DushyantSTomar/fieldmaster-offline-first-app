import React from 'react';
import { View, StyleSheet, ActivityIndicator } from 'react-native';
import { Text } from 'react-native-paper';

export const SplashScreen = () => {
    return (
        <View style={styles.container}>
            <Text variant="displayMedium" style={styles.logo}>FieldMaster</Text>
            <Text variant="titleMedium" style={styles.subtitle}>Enterprise Sales Solution</Text>
            <ActivityIndicator size="large" color="#1976D2" style={styles.loader} />
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#fff',
    },
    logo: {
        fontWeight: 'bold',
        color: '#1976D2',
    },
    subtitle: {
        color: '#666',
        marginTop: 8,
    },
    loader: {
        marginTop: 40,
    }
});
