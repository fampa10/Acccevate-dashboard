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
    TouchableOpacity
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
                await saveToken(response.token);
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
            {/* --- Decorative Background Layer --- */}
            <View style={styles.backgroundDecorContainer} pointerEvents="none">
                {/* <View style={styles.decorativeBlobTop} /> */}
                <View style={styles.decorativeBlobBottom} />
                <Image
                    source={require('../../assets/logo3.png')}
                    style={styles.backgroundImageWatermark}
                />
            </View>

            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : undefined}
                style={styles.container}
            >
                <ScrollView
                    contentContainerStyle={styles.scrollContent}
                    keyboardShouldPersistTaps="handled"
                    showsVerticalScrollIndicator={false}
                >
                    <View style={styles.glassCard}>
                        {/* Header Section with Icon */}
                        <View style={styles.headerContainer}>
                            {/* <View style={styles.iconContainer}> */}
                            <Logo width={180} height={60} />

                            {/* </View> */}

                            <Text style={styles.title}>Two-Step Verification</Text>

                            {/* Improved Text Copy */}
                            <Text style={styles.subtitle}>
                                For your security, we have sent a code to your registered ID <Text style={styles.highlightText}>{userid}</Text>.
                            </Text>
                            <Text style={styles.instructionText}>
                                Please enter the 6-digit code below to access your dashboard.
                            </Text>
                        </View>

                        {/* Form Section */}
                        <View style={styles.formContainer}>
                            <AppInput
                                label="Verification Code"
                                value={otp}
                                onChangeText={(text) => setOtp(text.replace(/[^0-9]/g, '').slice(0, 6))}
                                keyboardType="number-pad"
                                leftIcon="shield-check-outline"
                                placeholder="• • • • • •"
                                containerStyle={styles.inputContainer}
                                inputStyle={styles.inputField}
                                labelStyle={styles.inputLabel}
                                maxLength={6} // Limit input length if it's a 6-digit OTP
                            />

                            <AppButton
                                title="VERIFY IDENTITY"
                                onPress={handleVerifyParams}
                                loading={loading}
                                style={styles.verifyButton}
                                buttonColor={BRAND_COLOR}
                                labelStyle={styles.verifyButtonText}
                            />

                            {/* New Resend Section to fill space nicely */}
                            <View style={styles.resendContainer}>
                                <Text style={styles.resendLabel}>Didn't receive the code?</Text>
                                <TouchableOpacity onPress={() => showModal('Resend', 'OTP Resent successfully.', 'success')}>
                                    <Text style={styles.resendLink}>Resend Code</Text>
                                </TouchableOpacity>
                            </View>
                        </View>
                    </View>
                </ScrollView>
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
    // --- Background Styles ---
    backgroundDecorContainer: {
        ...StyleSheet.absoluteFillObject,
        zIndex: 0,
        overflow: 'hidden',
        justifyContent: 'center',
        alignItems: 'center',
    },
    backgroundImageWatermark: {
        position: 'absolute',
        bottom: 0,
        right: -width * 0.2,
        width: width * 1.0,
        height: width * 1.0,
        opacity: 0.1, // Reduced opacity for subtlety
        resizeMode: 'contain',
        transform: [{ rotate: '-15deg' }],
    },
    decorativeBlobTop: {
        position: 'absolute',
        top: -height * 0.2,
        right: -width * 0.3,
        width: width * 0.8,
        height: width * 0.8,
        borderRadius: width * 0.4,
        backgroundColor: BRAND_COLOR,
        opacity: 0.05,
    },
    decorativeBlobBottom: {
        position: 'absolute',
        bottom: -height * 0.1,
        left: -width * 0.2,
        width: width * 0.6,
        height: width * 0.6,
        borderRadius: width * 0.3,
        backgroundColor: BRAND_COLOR,
        opacity: 0.08,
    },
    // -----------------------

    scrollContent: {
        flexGrow: 1,
        justifyContent: 'center',
        padding: 20,
        zIndex: 1,
    },
    glassCard: {
        backgroundColor: '#FFFFFF',
        borderRadius: 24,
        paddingVertical: 50, // More vertical padding for a spacious feel
        paddingHorizontal: 30,
        width: '100%',
        maxWidth: 420,
        alignSelf: 'center',
        // Classy Shadow
        shadowColor: BRAND_COLOR,
        shadowOffset: { width: 0, height: 15 },
        shadowOpacity: 0.15,
        shadowRadius: 25,
        elevation: 15,
        borderWidth: 1,
        borderColor: '#F0F2F5',
    },
    headerContainer: {
        alignItems: 'center',
        marginBottom: 35,
    },
    iconContainer: {
        width: 80,
        height: 80,
        backgroundColor: '#F5F7FF', // Light circle background for the icon
        borderRadius: 40,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 20,
        borderWidth: 1,
        borderColor: '#E3E8FF',
    },
    logoIcon: {
        width: 50,
        height: 50,
        resizeMode: 'contain',
    },
    title: {
        fontSize: 26,
        fontWeight: '800',
        color: '#1A1A1A',
        marginBottom: 12,
        textAlign: 'center',
    },
    subtitle: {
        fontSize: 15,
        color: '#6B7280',
        textAlign: 'center',
        fontWeight: '500',
        lineHeight: 22,
        marginBottom: 8,
    },
    highlightText: {
        color: BRAND_COLOR,
        fontWeight: '700',
    },
    instructionText: {
        fontSize: 14,
        color: '#9CA3AF',
        textAlign: 'center',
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
        marginBottom: 25,
        backgroundColor: '#F9FAFB',
        borderRadius: 12,
        borderWidth: 1.5,
        borderColor: '#E5E7EB',
        height: 60,
        justifyContent: 'center',
        paddingHorizontal: 12,
    },
    inputField: {
        fontSize: 24, // Large font for OTP
        fontWeight: '700',
        color: '#1F2937',
        letterSpacing: 8, // Wide spacing for digits
        textAlign: 'center', // Center the OTP code
        paddingLeft: 0, // Reset padding if AppInput adds it
    },
    verifyButton: {
        borderRadius: 14,
        height: 56,
        shadowColor: BRAND_COLOR,
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.4,
        shadowRadius: 10,
        elevation: 6,
        // backgroundColor: BRAND_COLOR, // Removed
        marginTop: 5,
    },
    verifyButtonText: {
        fontSize: 16,
        fontWeight: '800',
        letterSpacing: 1.5,
        textTransform: 'uppercase',
    },
    resendContainer: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 25,
    },
    resendLabel: {
        fontSize: 14,
        color: '#6B7280',
        marginRight: 5,
    },
    resendLink: {
        fontSize: 14,
        color: BRAND_COLOR,
        fontWeight: '700',
    }
});

export default OtpScreen;