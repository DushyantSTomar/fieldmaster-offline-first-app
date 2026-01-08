import React, { useEffect, useMemo } from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { Text, Card, useTheme, Appbar } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Circle, Rect, G, Text as SvgText } from 'react-native-svg';
import { useSelector, useDispatch } from 'react-redux';
import { RootState, AppDispatch } from '../redux/store';
import { fetchVisits } from '../redux/slices/visitsSlice';
import dayjs from 'dayjs';

// Custom Pie Chart Component
const SimplePieChart = ({ data, theme }: { data: { x: string; y: number; color: string }[], theme: any }) => {
    const total = data.reduce((sum, item) => sum + item.y, 0);
    const radius = 100;
    const center = 100;
    const circumference = 2 * Math.PI * radius;
    let cumulativePercent = 0;

    if (total === 0) {
        return (
            <View style={{ alignItems: 'center', justifyContent: 'center', height: 200 }}>
                <Text style={{ color: theme.colors.onSurfaceVariant }}>No data available</Text>
            </View>
        );
    }

    return (
        <View style={{ alignItems: 'center' }}>
            <Svg height="200" width="200" viewBox="0 0 200 200">
                <G rotation="-90" origin="100, 100">
                    {data.map((item, index) => {
                        const percent = item.y / total;
                        const strokeDasharray = `${circumference * percent} ${circumference}`;
                        const strokeDashoffset = -circumference * cumulativePercent;
                        cumulativePercent += percent;

                        return (
                            <Circle
                                key={index}
                                cx="100"
                                cy="100"
                                r="50" // Donut thickness via strokeWidth
                                stroke={item.color}
                                strokeWidth="40"
                                fill="transparent"
                                strokeDasharray={strokeDasharray}
                                strokeDashoffset={strokeDashoffset}
                            />
                        );
                    })}
                </G>
                {/* Center Text */}
                <SvgText x="100" y="105" textAnchor="middle" fontSize="24" fontWeight="bold" fill={theme.colors.onSurface}>
                    {total}
                </SvgText>
            </Svg>
            <View style={styles.legendContainer}>
                {data.map((item, index) => (
                    <View key={index} style={styles.legendItem}>
                        <View style={[styles.legendDot, { backgroundColor: item.color }]} />
                        <Text variant="bodySmall">{item.x} ({item.y})</Text>
                    </View>
                ))}
            </View>
        </View>
    );
};

// Simplified Bar Chart
const SimpleBarChart = ({ data, theme }: { data: { day: string; visits: number }[], theme: any }) => {
    const maxVisits = Math.max(...data.map(d => d.visits)) || 10;
    const height = 200;
    const barWidth = 30;
    const spacing = 15;

    return (
        <View style={{ alignItems: 'center', width: '100%' }}>
            <Svg height={height} width="100%">
                {data.map((item, index) => {
                    const barHeight = (item.visits / maxVisits) * (height - 40);
                    const x = index * (barWidth + spacing) + 20;
                    const y = height - barHeight - 20;

                    return (
                        <G key={index}>
                            <Rect
                                x={x}
                                y={y}
                                width={barWidth}
                                height={barHeight}
                                fill="#1976D2"
                                rx="4"
                            />
                            <SvgText
                                x={x + barWidth / 2}
                                y={height - 5}
                                fontSize="12"
                                fill={theme.colors.onSurface}
                                textAnchor="middle"
                            >
                                {item.day}
                            </SvgText>
                            <SvgText
                                x={x + barWidth / 2}
                                y={y - 5}
                                fontSize="12"
                                fill={theme.colors.onSurfaceVariant}
                                textAnchor="middle"
                            >
                                {item.visits}
                            </SvgText>
                        </G>
                    );
                })}
            </Svg>
        </View>
    );
};

import { useNavigation } from '@react-navigation/native';

export const ReportsScreen = () => {
    const theme = useTheme();
    const navigation = useNavigation();
    const dispatch = useDispatch<AppDispatch>();
    const { visits, loading } = useSelector((state: RootState) => state.visits);

    useEffect(() => {
        dispatch(fetchVisits());
    }, [dispatch]);

    // Compute Pie Chart Data (Status Breakdown)
    const pieData = useMemo(() => {
        const completed = visits.filter(v => v.status === 'completed').length;
        const pending = visits.filter(v => v.status === 'pending').length;
        // Assuming 'failed' isn't explicitly tracked in Visit interface yet, but maybe sync_status failed?
        // Let's stick to status pending/completed for now.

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
        <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
            <Appbar.Header>
                {/* No back action needed if this is top level? Wait, user asked for goback on every screen. 
                 If Reports is reached from Dashboard, it needs back. 
                 It is in Stack, so yes. */}
                <Appbar.BackAction onPress={() => navigation.goBack()} />
                <Appbar.Content title="Performance Reports" />
            </Appbar.Header>
            <ScrollView contentContainerStyle={styles.content}>
                {/* <Text variant="headlineMedium" style={styles.title}>Performance Reports</Text> */}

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
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    content: {
        padding: 16,
        paddingBottom: 40,
    },
    title: {
        marginBottom: 20,
        fontWeight: 'bold',
        color: '#1E293B', // Keep or move to theme onSurface if needed, but this is title style
    },
    card: {
        marginBottom: 20,
        // backgroundColor: 'white', // Handled by theme
        borderRadius: 16,
    },
    chartContainer: {
        alignItems: 'center',
    },
    legendContainer: {
        flexDirection: 'row',
        marginTop: 10,
        justifyContent: 'center',
        flexWrap: 'wrap',
    },
    legendItem: {
        flexDirection: 'row',
        alignItems: 'center',
        marginHorizontal: 8,
        marginBottom: 4,
    },
    legendDot: {
        width: 10,
        height: 10,
        borderRadius: 5,
        marginRight: 4,
    },
});
