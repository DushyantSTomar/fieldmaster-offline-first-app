import React, { useEffect } from 'react';
import { View, StyleSheet, FlatList } from 'react-native';
import { FAB, useTheme } from 'react-native-paper';
import { useNavigation } from '@react-navigation/native';
import { useSelector, useDispatch } from 'react-redux';
import { RootState, AppDispatch } from '../redux/store';
import { fetchVisits } from '../redux/slices/visitsSlice';
import { ScreenWrapper } from '../components/common/ScreenWrapper';
import { AppHeader } from '../components/common/AppHeader';
import { TaskCard } from '../components/visits/TaskCard';

export const TasksScreen = () => {
    const navigation = useNavigation<any>();
    const theme = useTheme();
    const dispatch = useDispatch<AppDispatch>();
    const { visits, loading } = useSelector((state: RootState) => state.visits);

    const { user } = useSelector((state: RootState) => state.auth);

    useEffect(() => {
        if (user?.id) {
            dispatch(fetchVisits(user.id));
        }
    }, [dispatch, user?.id]);

    const renderItem = ({ item }: { item: any }) => (
        <TaskCard
            item={item}
            onPress={() => navigation.navigate('AddVisit', { visitId: item.id })}
        />
    );

    return (
        <ScreenWrapper>
            <AppHeader
                title="My Tasks"
                subtitle={`${visits.length} assigned for today`}
            />

            <FlatList
                data={visits}
                renderItem={renderItem}
                keyExtractor={item => item.id}
                contentContainerStyle={[styles.list, { paddingBottom: 100 }]} // Add padding for FAB
                style={{ flex: 1 }} // Ensure full height
                onRefresh={() => {
                    if (user?.id) dispatch(fetchVisits(user.id));
                }}
                refreshing={loading}
            />
            <FAB
                icon="plus"
                label="New Visit"
                color={theme.colors.onPrimary}
                style={[styles.fab, { backgroundColor: theme.colors.primary }]}
                onPress={() => navigation.navigate('AddVisit')}
            />
        </ScreenWrapper>
    );
};

const styles = StyleSheet.create({
    list: {
        padding: 20,
        paddingTop: 10,
    },
    fab: {
        position: 'absolute',
        margin: 20,
        right: 0,
        bottom: 0,
    },
});

