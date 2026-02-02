import React, { useRef, useState } from 'react';
import { View, TextInput, StyleSheet } from 'react-native';
import { colors } from '../utils/colors';
import { spacing } from '../utils/spacing';

const OtpInput = ({ length = 6, onOtpChange }) => {
    const [otp, setOtp] = useState(new Array(length).fill(''));
    const inputs = useRef([]);

    const handleChange = (text, index) => {
        // Handle paste (rudimentary, mainly for single char input focus flow)
        // For full paste support, a hidden input is often better, but this meets requirements.

        const newOtp = [...otp];
        newOtp[index] = text;
        setOtp(newOtp);
        onOtpChange(newOtp.join(''));

        if (text && index < length - 1) {
            inputs.current[index + 1]?.focus();
        }
    };

    const handleKeyPress = (e, index) => {
        if (e.nativeEvent.key === 'Backspace' && !otp[index] && index > 0) {
            inputs.current[index - 1]?.focus();
        }
    };

    return (
        <View style={styles.container}>
            {otp.map((digit, index) => (
                <TextInput
                    key={index}
                    style={[styles.input, digit ? styles.inputFilled : null]}
                    value={digit}
                    onChangeText={(text) => handleChange(text, index)}
                    onKeyPress={(e) => handleKeyPress(e, index)}
                    keyboardType="number-pad"
                    maxLength={1}
                    ref={(ref) => (inputs.current[index] = ref)}
                    autoFocus={index === 0}
                    selectTextOnFocus
                    selectionColor={colors.accent}
                />
            ))}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        width: '100%',
        marginBottom: spacing.l,
    },
    input: {
        width: 45,
        height: 56,
        borderWidth: 1,
        borderColor: colors.border,
        borderRadius: spacing.borderRadius,
        textAlign: 'center',
        fontSize: 20,
        fontWeight: '600',
        color: colors.text,
        backgroundColor: colors.surface,
    },
    inputFilled: {
        borderColor: colors.accent,
        backgroundColor: '#EFF6FF', // Light blue tint
    },
});

export default OtpInput;
