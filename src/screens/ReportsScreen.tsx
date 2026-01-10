import React, { useEffect, useMemo } from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { Card, useTheme } from 'react-native-paper';
import { useNavigation } from '@react-navigation/native';
import { useSelector, useDispatch } from 'react-redux';
import { RootState, AppDispatch } from '../redux/store';
import { fetchVisits } from '../redux/slices/visitsSlice';
import dayjs from 'dayjs';

import { ScreenWrapper } from '../components/common/ScreenWrapper';
import { AppHeader } from '../components/common/AppHeader';
import { SimplePieChart } from '../components/charts/SimplePieChart';
import { SimpleBarChart } from '../components/charts/SimpleBarChart';

export const ReportsScreen = () => {
    const theme = useTheme();
    const navigation = useNavigation();
    const dispatch = useDispatch<AppDispatch>();
    const { visits, loading } = useSelector((state: RootState) => state.visits);

    const { user } = useSelector((state: RootState) => state.auth);

    useEffect(() => {
        if (user?.id) {
            dispatch(fetchVisits(user.id));
        }
    }, [dispatch, user?.id]);

    // Compute Pie Chart Data (Status Breakdown)
    const pieData = useMemo(() => {
        const completed = visits.filter(v => v.status === 'completed').length;
        const pending = visits.filter(v => v.status === 'pending').length;

        return [
            { x: 'Completed', y: completed, color: '#4CAF50' },
            { x: 'Pending', y: pending, color: '#FF9800' },
        ];
    }, [visits]);

    // Compute Bar Chart Data (Last 7 Days)
    const barData = useMemo(() => {
        const last7Days = Array.from({ length: 7 }, (_, i) => {
            const d = dayjs().subtract(6 - i, 'day');
            return {
                day: d.format('ddd'), // Mon, Tue
                date: d.format('YYYY-MM-DD'),
                visits: 0
            };
        });

        visits.forEach(v => {
            const vDate = dayjs(v.scheduled_at).format('YYYY-MM-DD');
            const dayStat = last7Days.find(d => d.date === vDate);
            if (dayStat) {
                dayStat.visits++;
            }
        });

        return last7Days.map(({ day, visits }) => ({ day, visits }));
    }, [visits]);

    return (
        <ScreenWrapper>
            <AppHeader title="Performance Reports" />

            <ScrollView contentContainerStyle={styles.content}>
                <Card style={[styles.card, { backgroundColor: theme.colors.surface }]} mode="elevated">
                    <Card.Title title="Task Completion" subtitle="Overall Status" titleStyle={{ color: theme.colors.onSurface }} subtitleStyle={{ color: theme.colors.onSurfaceVariant }} />
                    <Card.Content style={styles.chartContainer}>
                        <SimplePieChart data={pieData} theme={theme} />
                    </Card.Content>
                </Card>

                <Card style={[styles.card, { backgroundColor: theme.colors.surface }]} mode="elevated">
                    <Card.Title title="Weekly Visits" subtitle="Last 7 Days" titleStyle={{ color: theme.colors.onSurface }} subtitleStyle={{ color: theme.colors.onSurfaceVariant }} />
                    <Card.Content>
                        <SimpleBarChart data={barData} theme={theme} />
                    </Card.Content>
                </Card>
            </ScrollView>
        </ScreenWrapper>
    );
};

const styles = StyleSheet.create({
    content: {
        padding: 16,
        paddingBottom: 40,
    },
    card: {
        marginBottom: 20,
        borderRadius: 16,
    },
    chartContainer: {
        alignItems: 'center',
    },
});

