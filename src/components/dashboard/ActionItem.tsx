import React from 'react';
import { StyleSheet, TouchableOpacity } from 'react-native';
import { Surface, Avatar, Text, useTheme } from 'react-native-paper';

interface ActionItemProps {
    icon: string;
    label: string;
    onPress: () => void;
    color: string;
}

export const ActionItem = ({ icon, label, onPress, color }: ActionItemProps) => {
    const theme = useTheme();

    return (
        <TouchableOpacity style={styles.actionItemWrapper} onPress={onPress}>
            <Surface style={[styles.actionItem, { backgroundColor: theme.colors.elevation.level2 }]} elevation={2}>
                <Avatar.Icon size={48} icon={icon} style={{ backgroundColor: color + '20' }} color={color} />
                <Text variant="labelMedium" style={[styles.actionLabel, { color: theme.colors.onSurface }]}>{label}</Text>
            </Surface>
        </TouchableOpacity>
    );
};

const styles = StyleSheet.create({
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
    },
});
