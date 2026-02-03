import React, { useState } from 'react';
import {
    StyleSheet,
    View,
    Text,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    Image,
    Dimensions,
    TouchableOpacity,
    Keyboard,
    TouchableWithoutFeedback
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Background from '../components/Background';
import AppInput from '../components/AppInput';
import AppButton from '../components/AppButton';
import CustomModal from '../components/CustomModal';
import { colors } from '../utils/colors';
import { verifyOtp } from '../api/auth';
import { saveToken } from '../utils/storage';
import Logo from '../components/Logo';

const { width, height } = Dimensions.get('window');
// Use the deep blue brand color for consistency
const BRAND_COLOR = colors.primary || '#1a237e';

const OtpScreen = () => {
    const navigation = useNavigation();
    const route = useRoute();
    const { userid } = route.params || {};

    const [otp, setOtp] = useState('');
    const [loading, setLoading] = useState(false);
    const [modalVisible, setModalVisible] = useState(false);
    const [modalConfig, setModalConfig] = useState({ title: '', message: '', type: 'info' });

    const showModal = (title, message, type = 'info') => {
        setModalConfig({ title, message, type });
        setModalVisible(true);
    };

    const handleVerifyParams = async () => {
        if (!otp) {
            showModal('Missing OTP', 'Please enter the verification code', 'error');
            return;
        }

        setLoading(true);
        try {
            const response = await verifyOtp(userid, otp);
            setLoading(false);

            if (response.status) {
                if (response.token) {
                    await saveToken(response.token);
                } else {
                    console.warn('Login success but no token received');
                }
                await AsyncStorage.setItem('username', String(userid));
                navigation.replace('Dashboard');
            } else {
                showModal('Verification Failed', response.msg || 'Invalid OTP', 'error');
            }
        } catch (error) {
            setLoading(false);
            showModal('Error', 'Verification failed. Please try again.', 'error');
        }
    };

    return (
        <Background>
            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={styles.container}
            >
                <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
                    <View style={{ flex: 1 }}>
                        <ScrollView
                            contentContainerStyle={styles.scrollContent}
                            keyboardShouldPersistTaps="handled"
                            showsVerticalScrollIndicator={false}
                        >
                            {/* --- Decorative Background Layer (Scrolls with page) --- */}
                            <View style={styles.backgroundDecorScrollable} pointerEvents="none">
                                <View style={styles.decorativeBlobBottom} />
                                <Image
                                    source={require('../../assets/logo3.png')}
                                    style={styles.backgroundImageWatermark}
                                />
                            </View>

                            <View style={styles.glassCard}>
                                {/* Header Section with Icon */}
                                <View style={styles.headerContainer}>
                                    <Logo width={180} height={60} />
                                    <Text style={styles.title}>Two-Step Verification</Text>
                                    <Text style={styles.subtitle}>
                                        Enter the OTP sent to your registered mobile number
                                    </Text>
                                </View>

                                {/* Form Section */}
                                <View style={styles.formContainer}>
                                    <AppInput
                                        label="OTP Code"
                                        value={otp}
                                        onChangeText={setOtp}
                                        leftIcon="shield-check-outline"
                                        placeholder="Enter 4-digit OTP"
                                        keyboardType="number-pad"
                                        maxLength={6}
                                        containerStyle={styles.inputContainer}
                                        inputStyle={styles.inputField}
                                        labelStyle={styles.inputLabel}
                                    />

                                    <AppButton
                                        title="VERIFY"
                                        onPress={handleVerifyParams}
                                        loading={loading}
                                        style={styles.verifyButton}
                                        buttonColor={BRAND_COLOR}
                                        labelStyle={styles.verifyButtonText}
                                    />

                                    <TouchableOpacity style={styles.resendContainer}>
                                        <Text style={styles.resendText}>
                                            Didn't receive code? <Text style={styles.resendLink}>Resend</Text>
                                        </Text>
                                    </TouchableOpacity>
                                </View>
                            </View>
                        </ScrollView>
                    </View>
                </TouchableWithoutFeedback>
            </KeyboardAvoidingView>

            <CustomModal
                visible={modalVisible}
                title={modalConfig.title}
                message={modalConfig.message}
                type={modalConfig.type}
                onClose={() => setModalVisible(false)}
            />
        </Background>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    // --- New Background Styles ---
    backgroundDecorScrollable: {
        position: 'absolute',
        top: 0,
        left: 0,
        width: width,
        height: height,
        zIndex: 0,
        overflow: 'hidden',
        justifyContent: 'center',
        alignItems: 'center',
    },
    backgroundImageWatermark: {
        position: 'absolute',
        bottom: 0,
        zIndex: 99,
        height: width * 1.0,
        opacity: 0.15,
        resizeMode: 'contain',
        transform: [{ rotate: '-15deg' }],
    },
    decorativeBlobBottom: {
        position: 'absolute',
        bottom: -height * 0.1,
        left: -width * 0.2,
        width: width * 0.6,
        height: width * 0.6,
        borderRadius: width * 0.3,
        backgroundColor: BRAND_COLOR,
        opacity: 0.05,
    },
    // ---------------------------

    scrollContent: {
        flexGrow: 1,
        justifyContent: 'center',
        padding: 20,
        paddingBottom: 40,
        minHeight: height,
    },
    glassCard: {
        backgroundColor: '#FFFFFF',
        borderRadius: 24,
        paddingVertical: 45,
        paddingHorizontal: 25,
        width: '100%',
        maxWidth: 420,
        alignSelf: 'center',
        shadowColor: BRAND_COLOR,
        shadowOffset: {
            width: 0,
            height: 15,
        },
        shadowOpacity: 0.15,
        shadowRadius: 25,
        elevation: 15,
        borderWidth: 1,
        borderColor: '#F0F2F5',
        zIndex: 10,
    },
    headerContainer: {
        alignItems: 'center',
        marginBottom: 35,
    },
    iconContainer: {
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: '#EEF2FF', // Very light indigo
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 20,
    },
    title: {
        fontSize: 24,
        fontWeight: '800',
        color: '#1A1A1A',
        textAlign: 'center',
        marginBottom: 10,
        marginTop: 25
    },
    subtitle: {
        fontSize: 15,
        color: '#6B7280',
        textAlign: 'center',
        fontWeight: '500',
        maxWidth: '90%',
        lineHeight: 22,
    },
    formContainer: {
        width: '100%',
    },
    inputLabel: {
        fontSize: 14,
        fontWeight: '600',
        color: '#374151',
        marginBottom: 8,
        marginLeft: 4,
    },
    inputContainer: {
        marginBottom: 20,
        backgroundColor: '#F9FAFB',
        borderRadius: 12,
        borderWidth: 1.5,
        borderColor: '#E5E7EB',
        height: 58,
        justifyContent: 'center',
        paddingHorizontal: 12,
    },
    inputField: {
        fontSize: 20, // Larger for OTP
        fontWeight: '700',
        color: '#1F2937',
        letterSpacing: 4, // Spaced out for OTP feel
    },
    verifyButton: {
        borderRadius: 14,
        height: 56,
        shadowColor: BRAND_COLOR,
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.4,
        shadowRadius: 10,
        elevation: 6,
        marginTop: 10,
        marginBottom: 25,
    },
    verifyButtonText: {
        fontSize: 17,
        fontWeight: '800',
        letterSpacing: 1.2,
    },
    resendContainer: {
        alignItems: 'center',
    },
    resendText: {
        fontSize: 14,
        color: '#6B7280',
        fontWeight: '500',
    },
    resendLink: {
        color: BRAND_COLOR,
        fontWeight: '700',
    },
});

export default OtpScreen;