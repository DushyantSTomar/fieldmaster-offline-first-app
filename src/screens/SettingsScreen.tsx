import React from 'react';
import { View, StyleSheet, Alert } from 'react-native';
import { Text, List, Switch, Button, Divider, useTheme, Appbar } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigation } from '@react-navigation/native';
import { logoutUser } from '../redux/slices/authSlice';
import { toggleTheme } from '../redux/slices/themeSlice';
import { AppDispatch, RootState } from '../redux/store';

export const SettingsScreen = () => {
    const dispatch = useDispatch<AppDispatch>();
    const navigation = useNavigation();
    const theme = useTheme();
    const { isDark } = useSelector((state: RootState) => state.theme);

    const onToggleTheme = (value: boolean) => {
        console.log('[SettingsScreen] Toggling theme to:', value);
        dispatch(toggleTheme(value));
    };

    const handleLogout = () => {
        Alert.alert('Logout', 'Are you sure you want to sign out?', [
            { text: 'Cancel', style: 'cancel' },
            {
                text: 'Logout',
                onPress: async () => {
                    await dispatch(logoutUser()).unwrap();
                },
                style: 'destructive'
            }
        ]);
    };

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]}>
            <Appbar.Header style={{ backgroundColor: 'transparent' }}>
                <Appbar.BackAction onPress={() => navigation.goBack()} />
                <Appbar.Content title="Settings" />
            </Appbar.Header>

            <View style={styles.section}>
                <List.Section>
                    <List.Subheader style={{ fontWeight: 'bold', color: theme.colors.onSurfaceVariant }}>General</List.Subheader>
                    <List.Item
                        title="Dark Mode"
                        left={props => <List.Icon {...props} icon="theme-light-dark" />}
                        right={() => <Switch value={isDark} onValueChange={onToggleTheme} />}
                        style={styles.item}
                    />
                    <List.Item
                        title="Notifications"
                        left={props => <List.Icon {...props} icon="bell-outline" />}
                        right={() => <Switch value={true} onValueChange={() => { }} />}
                        style={styles.item}
                    />
                </List.Section>

                <Divider style={styles.divider} />

                <List.Section>
                    <List.Subheader style={{ fontWeight: 'bold', color: theme.colors.onSurfaceVariant }}>Data & Sync</List.Subheader>
                    <List.Item
                        title="Clear Local Data"
                        description="Removes all offline data"
                        left={props => <List.Icon {...props} icon="delete-outline" />}
                        onPress={() => { }}
                        style={styles.item}
                    />
                    <List.Item
                        title="Force Full Sync"
                        left={props => <List.Icon {...props} icon="sync" />}
                        onPress={() => Alert.alert('Sync', 'Full sync started')}
                        style={styles.item}
                    />
                </List.Section>
            </View>

            <View style={styles.footer}>
                <Button
                    mode="contained"
                    buttonColor={theme.colors.errorContainer}
                    textColor={theme.colors.error}
                    onPress={handleLogout}
                    style={styles.logoutBtn}
                    icon="logout"
                >
                    Log Out
                </Button>
                <Text variant="labelSmall" style={styles.version}>FieldMaster v1.0.0 (Build 2026)</Text>
            </View>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    section: {
        backgroundColor: 'transparent',
        marginTop: 16,
        paddingHorizontal: 8,
    },
    subheader: {
        fontWeight: 'bold',
        marginLeft: 8,
        color: '#64748B',
    },
    item: {
        paddingVertical: 8,
    },
    divider: {
        backgroundColor: '#E2E8F0',
    },
    footer: {
        padding: 20,
        marginTop: 'auto',
        alignItems: 'center',
    },
    logoutBtn: {
        width: '100%',
        borderRadius: 12,
        paddingVertical: 6,
    },
    version: {
        marginTop: 16,
        color: '#94A3B8',
    },
});
