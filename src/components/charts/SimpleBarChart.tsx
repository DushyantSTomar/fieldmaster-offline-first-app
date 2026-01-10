import React from 'react';
import { View } from 'react-native';
import Svg, { Rect, G, Text as SvgText } from 'react-native-svg';

interface BarChartData {
    day: string;
    visits: number;
}

interface SimpleBarChartProps {
    data: BarChartData[];
    theme: any;
}

export const SimpleBarChart = ({ data, theme }: SimpleBarChartProps) => {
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
