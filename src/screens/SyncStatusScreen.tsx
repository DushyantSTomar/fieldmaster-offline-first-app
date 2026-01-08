import React, { useState } from 'react';
import { View, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Text, Button, ProgressBar, Card, List, Appbar, useTheme } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { syncData } from '../services/syncService';
import { fetchVisits } from '../redux/slices/visitsSlice'; // Import fetchVisits
import { useSelector, useDispatch } from 'react-redux';
import { RootState, AppDispatch } from '../redux/store';
import dayjs from 'dayjs';

export const SyncStatusScreen = () => {
    const navigation = useNavigation();
    const theme = useTheme(); // Import theme
    const dispatch = useDispatch<AppDispatch>();
    const { visits } = useSelector((state: RootState) => state.visits); // Get visits from Redux

    // Calculate pending items (visits with sync_status === 'pending')
    // Note: In a real app, we might also check clients/photos tables, but visits covers the main user actions
    const pendingCount = visits.filter(v => v.sync_status === 'pending').length;

    const [syncing, setSyncing] = useState(false);
    const [lastSync, setLastSync] = useState<string | null>(null);
    const [status, setStatus] = useState<'Idle' | 'Syncing' | 'Success' | 'Error'>('Idle');

    const handleSync = async () => {
        setSyncing(true);
        setStatus('Syncing');
        try {
            await syncData();
            await dispatch(fetchVisits()); // Refresh local data from DB
            setLastSync(dayjs().format('hh:mm A'));
            setStatus('Success');
        } catch (error) {
            setStatus('Error');
        } finally {
            setSyncing(false);
        }
    };

    return (

        <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
            <Appbar.Header>
                <Appbar.BackAction onPress={() => navigation.goBack()} />
                <Appbar.Content title="Sync Status" />
            </Appbar.Header>
            <View style={styles.content}>
                {/* <Text variant="headlineMedium" style={styles.title}>Sync Status</Text> */}

                <Card style={styles.card}>
                    <Card.Content>
                        <View style={styles.row}>
                            <Text variant="titleMedium">Status:</Text>
                            <Text variant="titleMedium" style={{
                                color: status === 'Success' ? theme.colors.primary : status === 'Error' ? theme.colors.error : theme.colors.onSurface
                            }}>
                                {status}
                            </Text>
                        </View>
                        <View style={styles.row}>
                            <Text variant="bodyLarge">Last Synced:</Text>
                            <Text variant="bodyLarge">{lastSync || 'Never'}</Text>
                        </View>

                        {syncing && <ProgressBar indeterminate style={styles.progress} />}
                    </Card.Content>
                    <Card.Actions>
                        <Button
                            mode="contained"
                            onPress={handleSync}
                            loading={syncing}
                            disabled={syncing}
                        >
                            Sync Now
                        </Button>
                    </Card.Actions>
                </Card>

                <List.Section title="Pending Items">
                    <List.Item
                        title="Database Queue"
                        description={`${pendingCount} items pending`}
                        left={props => <List.Icon {...props} icon="database" />}
                    />
                </List.Section>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        // backgroundColor: '#F5F5F5', // Handled by theme
    },
    content: {
        padding: 20,
    },
    title: {
        marginBottom: 20,
        fontWeight: 'bold',
    },
    card: {
        marginBottom: 20,
    },
    row: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 10,
    },
    progress: {
        marginTop: 10,
        height: 6,
        borderRadius: 3,
    }
});
