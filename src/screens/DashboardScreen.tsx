import React from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { Text, Surface, Card, ProgressBar, IconButton, Avatar, useTheme, FAB, Button } from 'react-native-paper';
import { useNetInfo } from '@react-native-community/netinfo';
import { useSelector, useDispatch } from 'react-redux';
import { RootState, AppDispatch } from '../redux/store';
import { fetchVisits } from '../redux/slices/visitsSlice';
import { useNavigation } from '@react-navigation/native';
import { ScreenWrapper } from '../components/common/ScreenWrapper';
import { ActionItem } from '../components/dashboard/ActionItem';
import { VisitCard } from '../components/visits/VisitCard';

export const DashboardScreen = () => {
    const { isConnected } = useNetInfo();
    const { user } = useSelector((state: RootState) => state.auth);
    const { visits, loading } = useSelector((state: RootState) => state.visits);
    const dispatch = useDispatch<AppDispatch>();
    const navigation = useNavigation<any>();
    const theme = useTheme();

    React.useEffect(() => {
        if (user?.id) {
            dispatch(fetchVisits(user.id));
        }
    }, [dispatch, user?.id]);

    // Calculate real stats for TODAY
    const stats = React.useMemo(() => {
        const today = new Date().toISOString().split('T')[0];
        const todaysVisits = visits.filter(v => v.scheduled_at.startsWith(today));

        return {
            total: todaysVisits.length,
            completed: todaysVisits.filter(v => v.status === 'completed').length,
            pending: todaysVisits.filter(v => v.status === 'pending').length,
            todaysVisits: todaysVisits
        };
    }, [visits]);

    const progress = stats.total > 0 ? stats.completed / stats.total : 0;

    return (
        <ScreenWrapper>
            {/* Header */}
            <View style={[styles.header, { backgroundColor: theme.colors.surface }]}>
                <View style={styles.headerLeft}>
                    <Avatar.Text size={40} label={user?.name?.substring(0, 2).toUpperCase() || 'EX'} style={{ backgroundColor: theme.colors.primaryContainer }} color={theme.colors.primary} />
                    <View style={{ marginLeft: 12 }}>
                        <Text variant="labelMedium" style={{ color: theme.colors.onSurfaceVariant }}>Welcome back</Text>
                        <Text variant="titleMedium" style={{ fontWeight: 'bold', color: theme.colors.onSurface }}>{user?.name || 'Executive'}</Text>
                    </View>
                </View>
                <Surface style={[styles.statusBadge, { backgroundColor: isConnected ? '#e6fffa' : '#fff5f5' }]} elevation={0}>
                    <View style={[styles.statusDot, { backgroundColor: isConnected ? '#059669' : '#e53e3e' }]} />
                    <Text variant="labelSmall" style={{ color: isConnected ? '#059669' : '#e53e3e', fontWeight: 'bold' }}>
                        {isConnected ? 'ONLINE' : 'OFFLINE'}
                    </Text>
                </Surface>
                <IconButton icon="cog" onPress={() => navigation.navigate('Settings')} />
            </View>

            <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>

                {/* Daily Progress */}
                <Card style={styles.progressCard} mode="contained">
                    <Card.Content>
                        <View style={styles.progressHeader}>
                            <Text variant="titleMedium" style={{ color: 'white' }}>Daily Goals</Text>
                            <Text variant="displaySmall" style={{ color: 'white', fontWeight: 'bold' }}>
                                {Math.round(progress * 100)}%
                            </Text>
                        </View>
                        <Text style={{ color: '#E2E8F0', marginBottom: 12 }}>
                            {stats.completed} of {stats.total} visits completed
                        </Text>
                        <ProgressBar progress={progress} color="white" style={styles.progressBar} />
                    </Card.Content>
                </Card>

                {/* Quick Actions Grid */}
                <Text variant="titleMedium" style={[styles.sectionTitle, { color: theme.colors.onSurface }]}>Quick Actions</Text>
                <View style={styles.actionsGrid}>
                    <ActionItem
                        icon="clipboard-list"
                        label="My Tasks"
                        color="#3B82F6"
                        onPress={() => navigation.navigate('Tasks')}
                    />
                    <ActionItem
                        icon="plus-circle"
                        label="New Visit"
                        color="#10B981"
                        onPress={() => navigation.navigate('AddVisit')}
                    />
                    <ActionItem
                        icon="sync"
                        label="Sync Data"
                        color="#F59E0B"
                        onPress={() => navigation.navigate('SyncStatus')}
                    />
                    <ActionItem
                        icon="chart-bar"
                        label="Reports"
                        color="#8B5CF6"
                        onPress={() => navigation.navigate('Reports')}
                    />
                </View>

                {/* Today's Schedule (Show first 3) */}
                <View style={[styles.sectionHeader, { marginTop: 16 }]}>
                    <Text variant="titleMedium" style={[styles.sectionTitle, { color: theme.colors.onSurface }]}>Today's Schedule</Text>
                    <Button compact mode="text" onPress={() => navigation.navigate('Tasks')}>View All</Button>
                </View>

                {stats.todaysVisits.length === 0 ? (
                    <Text style={{ color: theme.colors.onSurfaceVariant, fontStyle: 'italic' }}>No visits scheduled for today.</Text>
                ) : (
                    stats.todaysVisits.map((visit, i) => (
                        <VisitCard
                            key={visit.id}
                            visit={visit}
                            onPress={() => navigation.navigate('AddVisit', { visitId: visit.id })}
                        />
                    ))
                )}

            </ScrollView>

            <FAB
                icon="plus"
                style={[styles.fab, { backgroundColor: theme.colors.primary }]}
                color="white"
                onPress={() => navigation.navigate('AddVisit')}
            />
        </ScreenWrapper>
    );
};

const styles = StyleSheet.create({
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingTop: 10,
        paddingBottom: 20,
        backgroundColor: 'white',
    },
    headerLeft: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    statusBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 12,
        marginRight: 8,
    },
    statusDot: {
        width: 6,
        height: 6,
        borderRadius: 3,
        marginRight: 6,
    },
    scrollContent: {
        padding: 20,
        paddingBottom: 100,
    },
    progressCard: {
        backgroundColor: '#0F172A',
        borderRadius: 20,
        marginBottom: 24,
    },
    progressHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 4,
    },
    progressBar: {
        height: 6,
        borderRadius: 3,
        backgroundColor: 'rgba(255,255,255,0.2)',
    },
    sectionTitle: {
        fontWeight: 'bold',
        marginBottom: 16,
        color: '#0F172A', // Fallback, overridden by theme
    },
    actionsGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
        marginBottom: 24,
    },
    sectionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 4,
    },
    fab: {
        position: 'absolute',
        margin: 16,
        right: 0,
        bottom: 0,
    },
});

