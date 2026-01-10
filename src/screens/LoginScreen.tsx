import React, { useState } from 'react';
import { View, StyleSheet, KeyboardAvoidingView, Platform } from 'react-native';
import { TextInput, Button, Text, Surface, useTheme } from 'react-native-paper';
import { useDispatch, useSelector } from 'react-redux';
import { loginUser } from '../redux/slices/authSlice';
import { AppDispatch, RootState } from '../redux/store';
import { SafeAreaView } from 'react-native-safe-area-context';

export const LoginScreen = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const dispatch = useDispatch<AppDispatch>();
    const { loading, error } = useSelector((state: RootState) => state.auth);
    const theme = useTheme();

    const handleLogin = async () => {
        // Allow empty/mock login for demo as per initial prompt, but UI shows validation
        if (!email) {
            // For demo ease letting it pass, but typically alert
            // Alert.alert('Error', 'Please enter email');
        }
        await dispatch(loginUser({ email: email || 'demo@user.com' })).unwrap();
    };

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]}>
            <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.keyboardView}>
                <View style={styles.headerContainer}>
                    <View style={[styles.logoPlaceholder, { backgroundColor: theme.colors.primary }]}>
                        <Text variant="displaySmall" style={{ color: 'white' }}>FM</Text>
                    </View>
                    <Text variant="headlineMedium" style={[styles.appName, { color: theme.colors.onSurfaceVariant }]}>FieldMaster</Text>
                    <Text variant="bodyLarge" style={[styles.tagline, { color: theme.colors.onSurfaceVariant }]}>Enterprise Field Solutions</Text>
                </View>

                <Surface style={[styles.loginCard, { backgroundColor: theme.colors.surface }]} elevation={4}>
                    <Text variant="titleLarge" style={[styles.cardTitle, { color: theme.colors.onSurface }]}>Welcome Back</Text>

                    <TextInput
                        label="Email Address"
                        value={email}
                        onChangeText={setEmail}
                        mode="outlined"
                        keyboardType="email-address"
                        autoCapitalize="none"
                        style={{ marginBottom: 16, backgroundColor: theme.colors.surface }}
                        left={<TextInput.Icon icon="email-outline" />} // Changed to -outline for Material Design
                    />

                    <TextInput
                        label="Password"
                        value={password}
                        onChangeText={setPassword}
                        mode="outlined"
                        secureTextEntry={!showPassword}
                        style={{ marginBottom: 16, backgroundColor: theme.colors.surface }}
                        left={<TextInput.Icon icon="lock-outline" />}
                        right={<TextInput.Icon icon={showPassword ? "eye-off" : "eye"} onPress={() => setShowPassword(!showPassword)} />}
                    />

                    <Button
                        mode="contained"
                        onPress={handleLogin}
                        loading={loading}
                        contentStyle={styles.btnContent}
                        style={styles.loginBtn}
                    >
                        Log In
                    </Button>

                    {error && <Text style={{ color: theme.colors.error, marginTop: 10, textAlign: 'center' }}>{error}</Text>}
                </Surface>

                <Text variant="bodySmall" style={[styles.footerText, { color: theme.colors.onSurfaceVariant }]}>Version 1.0.0 • Field Services Inc.</Text>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    keyboardView: {
        flex: 1,
        justifyContent: 'center',
        padding: 24,
    },
    headerContainer: {
        alignItems: 'center',
        marginBottom: 40,
    },
    logoPlaceholder: {
        width: 80,
        height: 80,
        borderRadius: 20,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 16,
        elevation: 8,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 4.65,
    },
    appName: {
        fontWeight: '800',
        letterSpacing: 0.5,
        // color handled inline or via theme
    },
    tagline: {
        marginTop: 4,
    },
    loginCard: {
        padding: 32,
        borderRadius: 24,
        // bg handled inline
    },
    cardTitle: {
        fontWeight: 'bold',
        marginBottom: 24,
        textAlign: 'center',
    },
    input: {
        marginBottom: 16,
        // bg handled inline
    },
    loginBtn: {
        marginTop: 8,
        borderRadius: 12,
    },
    btnContent: {
        paddingVertical: 8,
    },
    footerText: {
        textAlign: 'center',
        marginTop: 40,
        // color handled via theme or inline
    },
});
