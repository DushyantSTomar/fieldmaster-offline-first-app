import React, { useEffect } from 'react';
import { View, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { Text, Card, Chip, FAB, useTheme, Avatar, Appbar } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { useSelector, useDispatch } from 'react-redux';
import { RootState, AppDispatch } from '../redux/store';
import { fetchVisits } from '../redux/slices/visitsSlice';

export const TasksScreen = () => {
    const navigation = useNavigation<any>();
    const theme = useTheme();
    const dispatch = useDispatch<AppDispatch>();
    const { visits, loading } = useSelector((state: RootState) => state.visits);

    useEffect(() => {
        dispatch(fetchVisits());
    }, [dispatch]);

    // Use fake client name if join not perfect for now, but usually join works
    const renderItem = ({ item }: { item: any }) => {
        const isCompleted = item.status === 'completed';
        return (
            <TouchableOpacity onPress={() => navigation.navigate('AddVisit', { visitId: item.id })}>
                <Card style={[styles.card, { backgroundColor: theme.colors.surface }]} mode="elevated">
                    <Card.Content style={styles.cardContent}>
                        <View style={styles.leftColumn}>
                            <View style={styles.timeContainer}>
                                <Text variant="labelLarge" style={styles.timeText}>
                                    {new Date(item.scheduled_at || Date.now()).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                </Text>
                                <View style={[styles.timelineLine, { backgroundColor: theme.colors.primaryContainer }]} />
                            </View>
                        </View>
                        <View style={styles.rightColumn}>
                            <View style={styles.cardHeader}>
                                <Text variant="titleMedium" style={[styles.clientName, { color: theme.colors.onSurface }]}>{item.client_name || 'Unnamed Client'}</Text>
                                <Chip
                                    compact
                                    textStyle={{ fontSize: 10, fontWeight: 'bold', color: isCompleted ? '#14532d' : '#713f12' }} // Dark Green / Dark Yellow text
                                    style={{ backgroundColor: isCompleted ? '#DCFCE7' : '#FEF9C3' }} // Light Green / Light Yellow bg
                                >
                                    {isCompleted ? 'DONE' : 'PENDING'}
                                </Chip>
                            </View>
                            <Text variant="bodyMedium" style={{ color: theme.colors.onSurfaceVariant, marginBottom: 8 }}>{item.client_address || item.purpose}</Text>
                            <View style={styles.footer}>
                                <View style={styles.avatarGroup}>
                                    <Avatar.Text size={24} label={(item.client_name || 'C').substring(0, 2).toUpperCase()} />
                                </View>
                            </View>
                        </View>
                    </Card.Content>
                </Card>
            </TouchableOpacity>
        );
    };

    return (

        <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
            <Appbar.Header>
                <Appbar.BackAction onPress={() => navigation.goBack()} />
                <Appbar.Content title="My Tasks" subtitle={`${visits.length} assigned for today`} />
            </Appbar.Header>
            <FlatList
                data={visits}
                renderItem={renderItem}
                keyExtractor={item => item.id}
                contentContainerStyle={[styles.list, { paddingBottom: 100 }]} // Add padding for FAB
                style={{ flex: 1 }} // Ensure full height
                onRefresh={() => dispatch(fetchVisits())}
                refreshing={loading}
            />
            <FAB
                icon="plus"
                label="New Visit"
                color={theme.colors.onPrimary}
                style={[styles.fab, { backgroundColor: theme.colors.primary }]}
                onPress={() => navigation.navigate('AddVisit')}
            />
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    header: {
        padding: 20,
        paddingBottom: 10,
        backgroundColor: 'transparent',
    },
    list: {
        padding: 20,
        paddingTop: 10,
    },
    card: {
        marginBottom: 16,
        borderRadius: 16,
        // backgroundColor removed, handled in render
    },
    cardContent: {
        flexDirection: 'row',
        paddingVertical: 12, // Reduced padding
    },
    leftColumn: {
        width: 60, // Slightly narrower
        alignItems: 'center',
        marginRight: 8,
    },
    timeContainer: {
        alignItems: 'center',
        // height: '100%', // Removed to let content dictate height
        flex: 1, // Allow timeline to stretch naturally
    },
    timeText: {
        fontWeight: 'bold',
        marginBottom: 4,
        fontSize: 12, // Slightly smaller time
    },
    timelineLine: {
        width: 2,
        flex: 1,
        borderRadius: 1,
        minHeight: 20, // Ensure visibility even if short
    },
    rightColumn: {
        flex: 1,
        paddingVertical: 2, // Slight vertical centering
    },
    cardHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: 2, // Tighter marginBottom
    },
    clientName: {
        fontWeight: 'bold',
        flex: 1,
        marginRight: 8,
    },
    footer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    avatarGroup: {
        flexDirection: 'row',
    },
    fab: {
        position: 'absolute',
        margin: 20,
        right: 0,
        bottom: 0,
    },
});
