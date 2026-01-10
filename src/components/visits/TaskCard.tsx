import React from 'react';
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import { Text, Card, Chip, Avatar, useTheme } from 'react-native-paper';

interface TaskCardProps {
    item: any;
    onPress: () => void;
}

export const TaskCard = ({ item, onPress }: TaskCardProps) => {
    const theme = useTheme();
    const isCompleted = item.status === 'completed';

    return (
        <TouchableOpacity onPress={onPress}>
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
                            {/* Actions or icons could go here */}
                        </View>
                    </View>
                </Card.Content>
            </Card>
        </TouchableOpacity>
    );
};

const styles = StyleSheet.create({
    card: {
        marginBottom: 16,
        borderRadius: 16,
    },
    cardContent: {
        flexDirection: 'row',
        paddingVertical: 12,
    },
    leftColumn: {
        width: 60,
        alignItems: 'center',
        marginRight: 8,
    },
    timeContainer: {
        alignItems: 'center',
        flex: 1,
    },
    timeText: {
        fontWeight: 'bold',
        marginBottom: 4,
        fontSize: 12,
    },
    timelineLine: {
        width: 2,
        flex: 1,
        borderRadius: 1,
        minHeight: 20,
    },
    rightColumn: {
        flex: 1,
        paddingVertical: 2,
    },
    cardHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: 2,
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
});
