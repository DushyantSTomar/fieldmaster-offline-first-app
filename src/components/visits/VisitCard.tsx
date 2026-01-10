import React from 'react';
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import { Text, Surface, IconButton, useTheme } from 'react-native-paper';

interface VisitCardProps {
    visit: any;
    onPress: () => void;
}

export const VisitCard = ({ visit, onPress }: VisitCardProps) => {
    const theme = useTheme();
    const isCompleted = visit.status === 'completed';

    return (
        <TouchableOpacity
            onPress={onPress}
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
                        {visit.client_name || 'Client'}
                    </Text>
                    <Text variant="bodySmall" style={{ color: isCompleted ? (theme.dark ? '#86efac' : '#15803d') : theme.colors.onSurfaceVariant }} numberOfLines={1}>
                        {visit.client_address || visit.purpose}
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
};

const styles = StyleSheet.create({
    taskCard: {
        flexDirection: 'row',
        alignItems: 'center',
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
});
