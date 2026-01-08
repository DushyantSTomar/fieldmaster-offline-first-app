import React from 'react';
import { View, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { Text, Surface, Card, ProgressBar, IconButton, Avatar, useTheme, FAB, Button } from 'react-native-paper';
import { useNetInfo } from '@react-native-community/netinfo';
import { useSelector, useDispatch } from 'react-redux';
import { RootState, AppDispatch } from '../redux/store';
import { fetchVisits } from '../redux/slices/visitsSlice';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';

export const DashboardScreen = () => {
    const { isConnected } = useNetInfo();
    const { user } = useSelector((state: RootState) => state.auth);
    const { visits, loading } = useSelector((state: RootState) => state.visits);
    const dispatch = useDispatch<AppDispatch>();
    const navigation = useNavigation<any>();
    const theme = useTheme();

    React.useEffect(() => {
        dispatch(fetchVisits());
    }, [dispatch]);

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

    // Action Grid Item Component
    const ActionItem = ({ icon, label, onPress, color }: any) => (
        <TouchableOpacity style={styles.actionItemWrapper} onPress={onPress}>
            <Surface style={[styles.actionItem, { backgroundColor: theme.colors.elevation.level2 }]} elevation={2}>
                <Avatar.Icon size={48} icon={icon} style={{ backgroundColor: color + '20' }} color={color} />
                <Text variant="labelMedium" style={[styles.actionLabel, { color: theme.colors.onSurface }]}>{label}</Text>
            </Surface>
        </TouchableOpacity>
    );

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]}>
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
                    stats.todaysVisits.map((visit, i) => {
                        const isCompleted = visit.status === 'completed';
                        return (
                            <TouchableOpacity
                                key={visit.id}
                                onPress={() => navigation.navigate('AddVisit', { visitId: visit.id })}
                                disabled={isCompleted}
                            >
                                <Surface style={[styles.taskCard, { backgroundColor: theme.colors.surface }, isCompleted && { opacity: 0.7, backgroundColor: theme.dark ? '#1e293b' : '#f0fdf4' }]} elevation={1}>
                                    <View style={styles.taskTime}>
                                        <Text variant="labelLarge" style={{ fontWeight: 'bold', color: isCompleted ? (theme.dark ? '#86efac' : '#166534') : theme.colors.onSurface }}>
                                            {new Date(visit.scheduled_at).getHours()}:{new Date(visit.scheduled_at).getMinutes().toString().padStart(2, '0')}
                                        </Text>
                                        <Text variant="labelSmall" style={{ color: isCompleted ? (theme.dark ? '#86efac' : '#166534') : theme.colors.onSurfaceVariant }}>
                                            {new Date(visit.scheduled_at).getHours() >= 12 ? 'PM' : 'AM'}
                                        </Text>
                                    </View>
                                    <View style={[styles.taskDivider, isCompleted && { backgroundColor: '#86efac' }]} />
                                    <View style={styles.taskInfo}>
                                        <Text variant="titleSmall" style={{ fontWeight: 'bold', textDecorationLine: isCompleted ? 'line-through' : 'none', color: isCompleted ? (theme.dark ? '#86efac' : '#166534') : theme.colors.onSurface }}>
                                            {(visit as any).client_name || 'Client'}
                                        </Text>
                                        <Text variant="bodySmall" style={{ color: isCompleted ? (theme.dark ? '#86efac' : '#15803d') : theme.colors.onSurfaceVariant }} numberOfLines={1}>
                                            {(visit as any).client_address || visit.purpose}
                                        </Text>
                                    </View>
                                    <IconButton
                                        icon={isCompleted ? "check-circle" : "chevron-right"}
                                        iconColor={isCompleted ? "#166534" : undefined}
                                        size={20}
                                    />
                                </Surface>
                            </TouchableOpacity>
                        );
                    })
                )}

            </ScrollView>

            <FAB
                icon="plus"
                style={[styles.fab, { backgroundColor: theme.colors.primary }]}
                color="white"
                onPress={() => navigation.navigate('AddVisit')}
            />
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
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
    actionItemWrapper: {
        width: '48%',
        marginBottom: 16,
    },
    actionItem: {
        padding: 16,
        borderRadius: 16,
        alignItems: 'center',
        justifyContent: 'center',
    },
    actionLabel: {
        marginTop: 8,
        fontWeight: '600',
        color: '#334155',
    },
    sectionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 4,
    },
    taskCard: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'white',
        borderRadius: 16,
        padding: 16,
        marginBottom: 12,
    },
    taskTime: {
        alignItems: 'center',
        marginRight: 16,
        width: 40,
    },
    taskDivider: {
        width: 1,
        height: '80%',
        backgroundColor: '#E2E8F0',
        marginRight: 16,
    },
    taskInfo: {
        flex: 1,
    },
    fab: {
        position: 'absolute',
        margin: 16,
        right: 0,
        bottom: 0,
    },
});
