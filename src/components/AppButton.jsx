import React from 'react';
import { StyleSheet } from 'react-native';
import { Button } from 'react-native-paper';
import { colors } from '../utils/colors';

const AppButton = ({ title, onPress, loading, disabled, style, labelStyle, buttonColor, icon }) => {
    return (
        <Button
            mode="contained"
            onPress={onPress}
            loading={loading}
            disabled={disabled || loading}
            style={[styles.button, style]}
            contentStyle={styles.content}
            labelStyle={[styles.label, labelStyle]}
            icon={icon}
            buttonColor={buttonColor || colors.secondary}
            textColor={colors.white}
            uppercase={false} // Prevent default Material uppercase if user wants custom casing
        >
            {title}
        </Button>
    );
};

const styles = StyleSheet.create({
    button: {
        borderRadius: 14, // Matches new design
        marginVertical: 10,
        elevation: 4,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        shadowRadius: 4,
    },
    content: {
        height: 56, // Taller buttons
        width: '100%',
    },
    label: {
        fontSize: 16,
        fontWeight: 'bold',
        letterSpacing: 0.5,
    },
});

export default AppButton;
