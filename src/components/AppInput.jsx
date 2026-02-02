import React from 'react';
import { StyleSheet, View } from 'react-native';
import { TextInput } from 'react-native-paper';
import { colors } from '../utils/colors';

const AppInput = ({ label, value, onChangeText, secureTextEntry, keyboardType, disabled, leftIcon, rightIcon, onRightIconPress, error }) => {
    return (
        <View style={styles.container}>
            <TextInput
                label={label}
                value={value}
                onChangeText={onChangeText}
                secureTextEntry={secureTextEntry}
                keyboardType={keyboardType}
                disabled={disabled}
                mode="flat"
                style={styles.input}
                underlineColor="transparent"
                activeUnderlineColor={colors.secondary}
                textColor={colors.text}
                left={leftIcon ? <TextInput.Icon icon={leftIcon} color={colors.primary} /> : null}
                right={rightIcon ? <TextInput.Icon icon={rightIcon} onPress={onRightIconPress} color={colors.primary} /> : null}
                theme={{
                    colors: {
                        onSurfaceVariant: colors.textSecondary, // Placeholder color
                        background: colors.white, // In case of flat, this handles background
                    },
                    roundness: 10,
                }}
            />
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        marginVertical: 10,
        width: '100%',
    },
    input: {
        backgroundColor: colors.inputBackground,
        fontSize: 16,
        height: 55,
        borderTopLeftRadius: 10,
        borderTopRightRadius: 10,
        borderBottomLeftRadius: 10,
        borderBottomRightRadius: 10,
        overflow: 'hidden', // Ensures border radius clips content
        elevation: 2,
    },
});

export default AppInput;
