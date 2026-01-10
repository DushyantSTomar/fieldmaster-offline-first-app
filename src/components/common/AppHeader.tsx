import React from 'react';
import { Appbar } from 'react-native-paper';
import { useNavigation } from '@react-navigation/native';

interface AppHeaderProps {
    title: string;
    subtitle?: string;
    showBack?: boolean;
    onBackPress?: () => void;
    rightIcon?: string;
    onRightPress?: () => void;
}

export const AppHeader = ({
    title,
    subtitle,
    showBack = true,
    onBackPress,
    rightIcon,
    onRightPress
}: AppHeaderProps) => {
    const navigation = useNavigation();

    const handleBack = () => {
        if (onBackPress) {
            onBackPress();
        } else {
            navigation.goBack();
        }
    };

    return (
        <Appbar.Header>
            {showBack && <Appbar.BackAction onPress={handleBack} />}
            <Appbar.Content title={title} subtitle={subtitle} />
            {rightIcon && <Appbar.Action icon={rightIcon} onPress={onRightPress} />}
        </Appbar.Header>
    );
};
