import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Text } from 'react-native-paper';
import Svg, { Circle, G, Text as SvgText } from 'react-native-svg';

interface PieChartData {
    x: string;
    y: number;
    color: string;
}

interface SimplePieChartProps {
    data: PieChartData[];
    theme: any;
}

export const SimplePieChart = ({ data, theme }: SimplePieChartProps) => {
    const total = data.reduce((sum, item) => sum + item.y, 0);
    const radius = 100;
    const circumference = 2 * Math.PI * radius;
    let cumulativePercent = 0;

    if (total === 0) {
        return (
            <View style={styles.emptyContainer}>
                <Text style={{ color: theme.colors.onSurfaceVariant }}>No data available</Text>
            </View>
        );
    }

    return (
        <View style={styles.container}>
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

const styles = StyleSheet.create({
    container: {
        alignItems: 'center',
    },
    emptyContainer: {
        alignItems: 'center',
        justifyContent: 'center',
        height: 200,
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
