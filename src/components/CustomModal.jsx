import React from 'react';
import { StyleSheet, View, Text, Modal, TouchableOpacity, Dimensions } from 'react-native';
import { colors } from '../utils/colors';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import * as Animatable from 'react-native-animatable';

const { width } = Dimensions.get('window');

const CustomModal = ({ visible, title, message, onClose, type = 'info', onConfirm }) => {
    // Determine styles based on type
    const getIcon = () => {
        switch (type) {
            case 'error': return 'alert-circle-outline';
            case 'success': return 'check-circle-outline';
            case 'warning': return 'alert-outline';
            default: return 'information-outline';
        }
    };

    const getColor = () => {
        switch (type) {
            case 'error': return '#FF5252';
            case 'success': return '#00E676';
            case 'warning': return '#FFAB00';
            default: return '#448AFF';
        }
    };

    const themeColor = getColor();
    const iconName = getIcon();

    return (
        <Modal
            transparent={true}
            visible={visible}
            onRequestClose={onClose}
            animationType="fade"
        >
            <View style={styles.overlay}>
                {visible && (
                    <Animatable.View
                        animation="zoomIn"
                        duration={300}
                        style={styles.modalContainer}
                    >
                        <LinearGradient
                            colors={['#5a4dc0ff', '#000020']}
                            start={{ x: 0, y: 0 }}
                            end={{ x: 1, y: 1 }}
                            style={styles.gradientBackground}
                        >
                            {/* Glass Border */}
                            <View style={styles.glassBorder} />

                            {/* Icon Header */}
                            <View style={[styles.iconContainer, { backgroundColor: themeColor + '20' }]}>
                                <MaterialCommunityIcons name={iconName} size={40} color={themeColor} />
                            </View>

                            <Text style={styles.title}>{title}</Text>
                            <Text style={styles.message}>{message}</Text>

                            <View style={styles.buttonContainer}>
                                {onConfirm ? (
                                    <>
                                        <TouchableOpacity
                                            onPress={onClose}
                                            style={[styles.button, styles.cancelButton]}
                                        >
                                            <Text style={styles.cancelText}>Cancel</Text>
                                        </TouchableOpacity>

                                        <TouchableOpacity
                                            onPress={onConfirm}
                                            style={[styles.button, { backgroundColor: themeColor }]}
                                        >
                                            <LinearGradient
                                                colors={['rgba(255,255,255,0.2)', 'transparent']}
                                                style={StyleSheet.absoluteFill}
                                            />
                                            <Text style={styles.confirmText}>Confirm</Text>
                                        </TouchableOpacity>
                                    </>
                                ) : (
                                    <TouchableOpacity
                                        onPress={onClose}
                                        style={[styles.button, { backgroundColor: themeColor, width: '100%' }]}
                                    >
                                        <LinearGradient
                                            colors={['rgba(255,255,255,0.2)', 'transparent']}
                                            style={StyleSheet.absoluteFill}
                                        />
                                        <Text style={styles.confirmText}>Okay</Text>
                                    </TouchableOpacity>
                                )}
                            </View>
                        </LinearGradient>
                    </Animatable.View>
                )}
            </View>
        </Modal>
    );
};

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.85)', // Darker overlay for focus
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
    },
    modalContainer: {
        width: width * 0.85,
        borderRadius: 24,
        overflow: 'hidden',
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.1)',
        elevation: 20,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.5,
        shadowRadius: 20,
    },
    gradientBackground: {
        padding: 24,
        alignItems: 'center',
    },
    glassBorder: {
        ...StyleSheet.absoluteFillObject,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.1)',
        borderRadius: 24,
    },
    iconContainer: {
        width: 70,
        height: 70,
        borderRadius: 35,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 20,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.1)',
    },
    title: {
        fontSize: 22,
        fontWeight: 'bold',
        color: '#FFFFFF',
        marginBottom: 10,
        textAlign: 'center',
        letterSpacing: 0.5,
    },
    message: {
        fontSize: 15,
        color: 'rgba(255,255,255,0.7)',
        textAlign: 'center',
        marginBottom: 30,
        lineHeight: 22,
    },
    buttonContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        width: '100%',
    },
    button: {
        flex: 1,
        paddingVertical: 14,
        borderRadius: 14,
        alignItems: 'center',
        justifyContent: 'center',
        marginHorizontal: 6,
        overflow: 'hidden',
        position: 'relative',
    },
    cancelButton: {
        backgroundColor: 'rgba(255,255,255,0.1)',
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.1)',
    },
    cancelText: {
        color: 'rgba(255,255,255,0.8)',
        fontWeight: '600',
        fontSize: 16,
    },
    confirmText: {
        color: '#FFFFFF',
        fontWeight: 'bold',
        fontSize: 16,
    }
});

export default CustomModal;
