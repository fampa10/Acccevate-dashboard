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
import { useNavigation } from '@react-navigation/native';
import Background from '../components/Background';
import AppInput from '../components/AppInput';
import AppButton from '../components/AppButton';
import CustomModal from '../components/CustomModal';
import { colors } from '../utils/colors';
import { loginUser } from '../api/auth';
import Logo from '../components/Logo';

// Get screen dimensions for background element sizing
const { width, height } = Dimensions.get('window');

// Fallback brand color if colors.primary isn't set to a deep blue/indigo
const BRAND_COLOR = colors.primary || '#1a237e';

const LoginScreen = () => {
    const navigation = useNavigation();
    const [userid, setUserid] = useState('sandeep');
    const [password, setPassword] = useState('Sandeep@2025');
    const [isPasswordVisible, setIsPasswordVisible] = useState(false);
    const [loading, setLoading] = useState(false);

    // Modal State
    const [modalVisible, setModalVisible] = useState(false);
    const [modalConfig, setModalConfig] = useState({ title: '', message: '', type: 'info' });

    const showModal = (title, message, type = 'info') => {
        setModalConfig({ title, message, type });
        setModalVisible(true);
    };

    const handleLogin = async () => {
        if (!userid || !password) {
            showModal('Missing Info', 'Please enter both User ID and Password', 'error');
            return;
        }

        setLoading(true);
        try {
            const response = await loginUser(userid, password);
            setLoading(false);

            if (response.status) {
                navigation.navigate('Otp', { userid: response.userid || userid });
            } else {
                showModal('Login Failed', response.msg || 'Invalid credentials', 'error');
            }
        } catch (error) {
            setLoading(false);
            showModal('Connection Error', 'Unable to connect to server.', 'error');
        }
    };

    return (
        <Background>
            {/* --- NEW: Background Decorative Layer --- */}
            <View style={styles.backgroundDecorContainer} pointerEvents="none">
                {/* Subtle glowing blobs to create depth like the reference site */}
                <View style={styles.decorativeBlobTop} />
                <View style={styles.decorativeBlobBottom} />

                {/* Faint Background Logo3 Illustration */}
                <Image
                    source={require('../../assets/logo3.png')}
                    style={styles.backgroundImageWatermark}
                />
            </View>
            {/* ---------------------------------------- */}

            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : undefined}
                style={styles.container}
            >
                <ScrollView
                    contentContainerStyle={styles.scrollContent}
                    showsVerticalScrollIndicator={false}
                    keyboardShouldPersistTaps="handled"
                >
                    <View style={styles.glassCard}>
                        {/* Header Section */}
                        <View style={styles.headerContainer}>
                            <View style={styles.logoWrapper}>
                                {/* Increased logo size slightly for prominence */}
                                <Logo width={180} height={60} />
                            </View>
                            <Text style={styles.title}>Welcome Back</Text>
                            <Text style={styles.subtitle}>Sign in to continue to your dashboard</Text>
                        </View>

                        {/* REMOVED: The inline illustration container was here. 
                           It is now in the background layer above.
                        */}

                        {/* Form Section */}
                        <View style={styles.formContainer}>
                            <AppInput
                                label="User ID"
                                value={userid}
                                onChangeText={setUserid}
                                leftIcon="account-outline"
                                placeholder="Enter your ID"
                                containerStyle={styles.inputContainer}
                                inputStyle={styles.inputField}
                                labelStyle={styles.inputLabel}
                            />

                            <AppInput
                                label="Password"
                                value={password}
                                onChangeText={setPassword}
                                secureTextEntry={!isPasswordVisible}
                                leftIcon="lock-outline"
                                placeholder="Enter your password"
                                containerStyle={styles.inputContainer}
                                inputStyle={styles.inputField}
                                labelStyle={styles.inputLabel}
                                rightIcon={isPasswordVisible ? 'eye-off' : 'eye'}
                                onRightIconPress={() => setIsPasswordVisible(!isPasswordVisible)}
                            />



                            <AppButton
                                title="LOGIN"
                                onPress={handleLogin}
                                loading={loading}
                                style={styles.loginButton} // Keep container styles (shadows etc)
                                buttonColor={BRAND_COLOR} // Explicitly set color prop
                                labelStyle={styles.loginButtonText} // Correctly pass label styles
                            />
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
    // --- New Background Styles ---
    backgroundDecorContainer: {
        ...StyleSheet.absoluteFillObject,
        zIndex: 0, // Behind the main content
        overflow: 'hidden',
        justifyContent: 'center',
        alignItems: 'center',
    },
    backgroundImageWatermark: {
        position: 'absolute',
        bottom: 0, // Align to bottom
        // right: -width * 0.2, // Offset to right
        // width: width * 1.0, // Make it large

        zIndex: 99,
        height: width * 1.0,
        opacity: 0.15, // Increased opacity for visibility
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
        opacity: 0.05, // Faint glow
    },
    decorativeBlobBottom: {
        position: 'absolute',
        bottom: -height * 0.1,
        left: -width * 0.2,
        width: width * 0.6,
        height: width * 0.6,
        borderRadius: width * 0.3,
        backgroundColor: BRAND_COLOR,
        opacity: 0.08, // Faint glow
    },
    // ---------------------------

    scrollContent: {
        flexGrow: 1,
        justifyContent: 'center',
        padding: 20,
        paddingBottom: 40,
        zIndex: 1, // Ensure content sits above background
    },
    // The "Glass" Card Effect - Made slightly more solid for better contrast against background patterns
    glassCard: {
        backgroundColor: '#FFFFFF',
        borderRadius: 24,
        paddingVertical: 45,
        paddingHorizontal: 25,
        width: '100%',
        maxWidth: 420,
        alignSelf: 'center',
        // Deeper, softer shadow for a "floating" effect
        shadowColor: BRAND_COLOR,
        shadowOffset: {
            width: 0,
            height: 15,
        },
        shadowOpacity: 0.15,
        shadowRadius: 25,
        elevation: 15,
        borderWidth: 1,
        borderColor: '#F0F2F5', // Subtle crisp border
    },
    headerContainer: {
        alignItems: 'center',
        marginBottom: 35,
    },
    logoWrapper: {
        marginBottom: 25,
    },
    title: {
        fontSize: 30,
        fontWeight: '800',
        color: '#1A1A1A',
        letterSpacing: 0.5,
        marginBottom: 10,
    },
    subtitle: {
        fontSize: 15,
        color: '#6B7280', // Cool gray
        textAlign: 'center',
        fontWeight: '500',
        maxWidth: '80%',
    },
    formContainer: {
        width: '100%',
    },
    // Modern Input Styling Hooks
    inputLabel: {
        fontSize: 14,
        fontWeight: '600',
        color: '#374151',
        marginBottom: 8,
        marginLeft: 4,
    },
    inputContainer: {
        marginBottom: 20,
        backgroundColor: '#F9FAFB', // Extremely light gray
        borderRadius: 12,
        borderWidth: 1.5,
        borderColor: '#E5E7EB',
        height: 58,
        justifyContent: 'center',
        paddingHorizontal: 12,
    },
    inputField: {
        fontSize: 16,
        fontWeight: '500',
        color: '#1F2937',
    },
    forgotPasswordContainer: {
        alignItems: 'flex-end',
        marginBottom: 28,
        marginTop: -8,
        marginRight: 4,
    },
    forgotPasswordText: {
        color: BRAND_COLOR,
        fontSize: 14,
        fontWeight: '700',
    },
    loginButton: {
        borderRadius: 14,
        height: 56,
        shadowColor: BRAND_COLOR,
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.4,
        shadowRadius: 10,
        elevation: 6,
        // backgroundColor: BRAND_COLOR, // Removed: Passed via buttonColor prop
    },
    loginButtonText: {
        fontSize: 17,
        fontWeight: '800',
        letterSpacing: 1.2,
    }
});

export default LoginScreen;