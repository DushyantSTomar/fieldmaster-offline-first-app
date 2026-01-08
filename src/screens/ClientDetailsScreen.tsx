import React from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { Text, Card, Avatar, List, IconButton, useTheme } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';

export const ClientDetailsScreen = () => {
    const theme = useTheme();
    // Mock Data
    const client = {
        name: 'Tech Solutions Inc.',
        address: '123 Tech Park, Silicon Valley, CA',
        phone: '+1 555-0123',
        email: 'contact@techsolutions.com',
        history: [
            { id: '1', date: '2023-10-15', purpose: 'Installation', status: 'completed' },
            { id: '2', date: '2023-11-20', purpose: 'Maintenance', status: 'completed' },
        ]
    };

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]}>
            <ScrollView contentContainerStyle={styles.content}>
                <View style={styles.header}>
                    <Avatar.Text size={64} label="TS" style={{ backgroundColor: '#1976D2' }} />
                    <Text variant="headlineSmall" style={[styles.name, { color: theme.colors.onSurface }]}>{client.name}</Text>
                    <Text variant="bodyMedium" style={[styles.address, { color: theme.colors.onSurfaceVariant }]}>{client.address}</Text>

                    <View style={styles.actions}>
                        <IconButton icon="phone" mode="contained" containerColor="#e0f7fa" iconColor="#006064" onPress={() => { }} />
                        <IconButton icon="email" mode="contained" containerColor="#e0f7fa" iconColor="#006064" onPress={() => { }} />
                        <IconButton icon="map-marker" mode="contained" containerColor="#e0f7fa" iconColor="#006064" onPress={() => { }} />
                    </View>
                </View>

                <Card style={styles.card}>
                    <Card.Title title="Visit History" left={(props) => <Avatar.Icon {...props} icon="history" />} />
                    <Card.Content>
                        {client.history.map((visit) => (
                            <List.Item
                                key={visit.id}
                                title={visit.purpose}
                                description={`Date: ${visit.date} • Status: ${visit.status}`}
                                left={props => <List.Icon {...props} icon="calendar-check" />}
                            />
                        ))}
                    </Card.Content>
                </Card>
            </ScrollView>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        // Background handled via theme in App or inline if needed, removing hardcoded F5F5F5
    },
    content: {
        padding: 16,
    },
    header: {
        alignItems: 'center',
        marginBottom: 24,
    },
    name: {
        marginTop: 12,
        fontWeight: 'bold',
    },
    address: {
        textAlign: 'center',
        marginTop: 4,
    },
    actions: {
        flexDirection: 'row',
        marginTop: 16,
        gap: 16,
    },
    card: {
        // bg handled by theme default for Card or explicitly surface
    },
});
