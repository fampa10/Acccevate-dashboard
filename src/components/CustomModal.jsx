import React from 'react';
import { StyleSheet, View, Text, Modal, TouchableOpacity, Dimensions } from 'react-native';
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
            case 'error': return '#F56565';
            case 'success': return '#48BB78';
            case 'warning': return '#ED8936';
            default: return '#4299E1';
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
                        {/* Light Theme Background */}
                        <LinearGradient
                            colors={['#FFFFFF', '#F7FAFC']}
                            start={{ x: 0, y: 0 }}
                            end={{ x: 1, y: 1 }}
                            style={styles.gradientBackground}
                        >
                            {/* Icon Header */}
                            <View style={[styles.iconContainer, { backgroundColor: themeColor + '15' }]}>
                                <MaterialCommunityIcons name={iconName} size={36} color={themeColor} />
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
                                            style={[styles.button, { backgroundColor: themeColor, shadowColor: themeColor }]}
                                        >
                                            <Text style={styles.confirmText}>Confirm</Text>
                                        </TouchableOpacity>
                                    </>
                                ) : (
                                    <TouchableOpacity
                                        onPress={onClose}
                                        style={[styles.button, { backgroundColor: themeColor, width: '100%', shadowColor: themeColor }]}
                                    >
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
        backgroundColor: 'rgba(0, 0, 0, 0.4)', // Slightly lighter backdrop
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
    },
    modalContainer: {
        width: width * 0.85,
        borderRadius: 24,
        overflow: 'hidden',
        // Modern shadow
        shadowColor: "#000",
        shadowOffset: {
            width: 0,
            height: 10,
        },
        shadowOpacity: 0.15,
        shadowRadius: 24,
        elevation: 10,
    },
    gradientBackground: {
        padding: 24,
        alignItems: 'center',
        backgroundColor: '#fff',
    },
    iconContainer: {
        width: 70,
        height: 70,
        borderRadius: 35,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 20,
    },
    title: {
        fontSize: 20,
        fontWeight: '800',
        color: '#1A202C', // Dark Navy
        marginBottom: 10,
        textAlign: 'center',
    },
    message: {
        fontSize: 15,
        color: '#718096', // Slate Gray
        textAlign: 'center',
        marginBottom: 25,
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
        // Button Shadow
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 8,
        elevation: 4,
    },
    cancelButton: {
        backgroundColor: '#EDF2F7', // Light Gray
        shadowColor: '#CBD5E0',
    },
    cancelText: {
        color: '#4A5568',
        fontSize: 16,
        fontWeight: '700',
    },
    confirmText: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: '700',
    },
});

export default CustomModal;
