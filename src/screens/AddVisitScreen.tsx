import React, { useRef, useState } from 'react';
import { View, StyleSheet, ScrollView, Alert, Image, TouchableOpacity } from 'react-native';
import { Text, TextInput, Button, SegmentedButtons, useTheme, Appbar } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useForm, Controller } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { useNavigation, useRoute } from '@react-navigation/native';
import SignatureScreen from 'react-native-signature-canvas';
import { launchCamera } from 'react-native-image-picker';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '../redux/store';
import { addNewVisit } from '../redux/slices/visitsSlice';

const schema = yup.object().shape({
    clientName: yup.string().required('Client Name is required'),
    location: yup.string().required('Location is required'),
    purpose: yup.string().required('Purpose is required'),
    notes: yup.string(),
});

export const AddVisitScreen = () => {
    const navigation = useNavigation();
    const route = useRoute<any>();
    const theme = useTheme();
    const dispatch = useDispatch<AppDispatch>();
    const isEdit = !!route.params?.visitId;

    // State
    const [signature, setSignature] = useState<string | null>(null);
    const [photo, setPhoto] = useState<string | null>(null);
    const ref = useRef<any>(null); // Signature Canvas ref

    const { control, handleSubmit, formState: { errors }, reset } = useForm({
        resolver: yupResolver(schema),
        defaultValues: {
            clientName: '',
            location: '',
            purpose: '',
            notes: '',
        }
    });

    // Edit Mode: Pre-fill data
    const visitToEdit = useSelector((state: RootState) =>
        state.visits.visits.find(v => v.id === route.params?.visitId)
    );

    React.useEffect(() => {
        if (isEdit && visitToEdit) {
            reset({
                clientName: (visitToEdit as any).client_name || '',
                location: (visitToEdit as any).client_address || '',
                purpose: visitToEdit.purpose,
                notes: visitToEdit.notes || '',
                status: visitToEdit.status || 'pending',
            });
            if ((visitToEdit as any).signature) {
                // If signature exists, we might need to load it into canvas if supported? 
                // Currently signature-canvas mostly for drawing. We can set state to prevent override if null.
                setSignature((visitToEdit as any).signature);
            }
            // For now, no photo field directly on visitToEdit since we didn't join visit_photos table deeply yet. 
            // We'll skip pre-filling photo until we fetch it properly.
        }
    }, [isEdit, visitToEdit, reset]);

    const handleSignature = (signatureData: string) => {
        setSignature(signatureData);
    };

    const handleClearSignature = () => {
        ref.current?.clearSignature();
        setSignature(null);
    };

    const handleConfirmSignature = () => {
        ref.current?.readSignature();
    };

    const takePhoto = async () => {
        const result = await launchCamera({ mediaType: 'photo', saveToPhotos: false });
        if (result.assets && result.assets.length > 0) {
            setPhoto(result.assets[0].uri || null);
        }
    };

    const onSubmit = async (data: any) => {
        // Prepare payload
        const payload = {
            visit: {
                id: isEdit ? route.params?.visitId : undefined,
                purpose: data.purpose,
                notes: data.notes,
                scheduled_at: isEdit && visitToEdit ? visitToEdit.scheduled_at : new Date().toISOString(),
                status: data.status || 'pending',
            },
            clientName: data.clientName,
            clientAddress: data.location, // Using location as address
            signature: signature || undefined,
            photo: photo || undefined,
        };

        try {
            await dispatch(addNewVisit(payload)).unwrap();
            Alert.alert('Success', `Visit ${isEdit ? 'updated' : 'saved'} locally.`);
            navigation.goBack();
        } catch (error) {
            console.error(error);
            Alert.alert('Error', 'Failed to save visit');
        }
    };

    const style = `.m-signature-pad--footer {display: none; margin: 0px;}`;

    return (
        <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
            <Appbar.Header>
                <Appbar.BackAction onPress={() => navigation.goBack()} />
                <Appbar.Content title={isEdit ? 'Update Visit' : 'New Visit'} />
            </Appbar.Header>
            <ScrollView contentContainerStyle={styles.scrollContent}>
                {/* <Text variant="headlineSmall" style={styles.title}>{isEdit ? 'Update Visit' : 'New Visit'}</Text> */}

                <Controller
                    control={control}
                    name="clientName"
                    render={({ field: { onChange, onBlur, value } }) => (
                        <TextInput
                            label="Client Name"
                            mode="outlined"
                            onBlur={onBlur}
                            onChangeText={onChange}
                            value={value}
                            error={!!errors.clientName}
                            style={styles.input}
                        />
                    )}
                />

                <Controller
                    control={control}
                    name="location"
                    render={({ field: { onChange, onBlur, value } }) => (
                        <TextInput
                            label="Location"
                            mode="outlined"
                            onBlur={onBlur}
                            onChangeText={onChange}
                            value={value}
                            error={!!errors.location}
                            style={styles.input}
                            right={<TextInput.Icon icon="map-marker" />}
                        />
                    )}
                />

                <Controller
                    control={control}
                    name="purpose"
                    render={({ field: { onChange, onBlur, value } }) => (
                        <TextInput
                            label="Purpose of Visit"
                            mode="outlined"
                            onBlur={onBlur}
                            onChangeText={onChange}
                            value={value}
                            error={!!errors.purpose}
                            style={styles.input}
                        />
                    )}
                />

                <Controller
                    control={control}
                    name="notes"
                    render={({ field: { onChange, onBlur, value } }) => (
                        <TextInput
                            label="Notes"
                            mode="outlined"
                            onBlur={onBlur}
                            onChangeText={onChange}
                            value={value}
                            multiline
                            numberOfLines={4}
                            style={styles.input}
                        />
                    )}
                />

                <View style={styles.section}>
                    <Text variant="titleMedium" style={styles.label}>Photo Proof</Text>
                    <Button icon="camera" mode="outlined" onPress={takePhoto}>
                        {photo ? 'Retake Photo' : 'Take Photo'}
                    </Button>
                    {photo && (
                        <TouchableOpacity onPress={takePhoto} style={{ marginTop: 12 }}>
                            <Image
                                source={{ uri: photo }}
                                style={{ width: '100%', height: 200, borderRadius: 8, resizeMode: 'cover' }}
                            />
                            <View style={{ position: 'absolute', bottom: 8, right: 8, backgroundColor: 'rgba(0,0,0,0.6)', padding: 4, borderRadius: 4 }}>
                                <Text style={{ color: 'white', fontSize: 12 }}>Tap to change</Text>
                            </View>
                        </TouchableOpacity>
                    )}
                </View>

                <View style={styles.section}>
                    <Text variant="titleMedium" style={styles.label}>Client Signature</Text>
                    <View style={styles.signatureContainer}>
                        <SignatureScreen
                            ref={ref}
                            onOK={handleSignature}
                            webStyle={style}
                            backgroundColor="#fcfcfc"
                            penColor="#000000"
                        />
                    </View>
                    <View style={styles.sigButtons}>
                        <Button mode="text" onPress={handleClearSignature}>Clear</Button>
                        <Button mode="contained" onPress={handleConfirmSignature}>Confirm Sign</Button>
                    </View>
                </View>

                {/* Status Selection - Only for Edit Mode */}
                {isEdit && (
                    <View style={styles.section}>
                        <Text variant="titleMedium" style={styles.label}>Visit Status</Text>
                        <Controller
                            control={control}
                            name="status"
                            defaultValue={visitToEdit ? visitToEdit.status : 'pending'}
                            render={({ field: { value, onChange } }) => (
                                <SegmentedButtons
                                    value={value}
                                    onValueChange={onChange}
                                    buttons={[
                                        { value: 'pending', label: 'Pending', icon: 'clock-outline' },
                                        { value: 'completed', label: 'Completed', icon: 'check-circle-outline' },
                                    ]}
                                />
                            )}
                        />
                    </View>
                )}

                <Button
                    mode="contained"
                    onPress={handleSubmit(onSubmit)}
                    style={styles.submitButton}
                >
                    Save Visit
                </Button>
            </ScrollView>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    scrollContent: {
        padding: 20,
        paddingBottom: 100,
    },
    title: {
        marginBottom: 20,
        fontWeight: 'bold',
    },
    input: {
        marginBottom: 16,
    },
    section: {
        marginTop: 16,
        marginBottom: 16,
    },
    label: {
        marginBottom: 8,
    },
    signatureContainer: {
        height: 150,
        borderWidth: 1,
        borderColor: '#ccc',
        marginTop: 8,
    },
    sigButtons: {
        flexDirection: 'row',
        justifyContent: 'flex-end',
        marginTop: 8,
    },
    submitButton: {
        marginTop: 24,
        paddingVertical: 8,
    },
    filesuccess: {
        color: 'green',
        marginTop: 4,
    }
});
