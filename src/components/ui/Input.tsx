import React, { useState } from 'react';
import {
    TextInput,
    View,
    Text,
    StyleSheet,
    TextInputProps,
    ViewStyle,
} from 'react-native';
import { useTheme } from '../../providers/ThemeProvider';
import { spacing, borderRadius, typography } from '../../utils/theme';

interface InputProps extends TextInputProps {
    label?: string;
    error?: string;
    helperText?: string;
    leftIcon?: React.ReactNode;
    rightIcon?: React.ReactNode;
    containerStyle?: ViewStyle;
}

export const Input: React.FC<InputProps> = ({
    label,
    error,
    helperText,
    leftIcon,
    rightIcon,
    containerStyle,
    style,
    onFocus,
    onBlur,
    ...rest
}) => {
    const { colors } = useTheme();
    const [isFocused, setIsFocused] = useState(false);

    const handleFocus = (e: any) => {
        setIsFocused(true);
        onFocus?.(e);
    };

    const handleBlur = (e: any) => {
        setIsFocused(false);
        onBlur?.(e);
    };

    return (
        <View style={[styles.container, containerStyle]}>
            {label && (
                <Text style={[styles.label, { color: colors.textPrimary }]}>
                    {label}
                </Text>
            )}
            <View
                style={[
                    styles.inputContainer,
                    {
                        backgroundColor: colors.cardBackground,
                        borderColor: error
                            ? colors.error
                            : isFocused
                                ? colors.primary
                                : colors.border,
                    },
                ]}
            >
                {leftIcon && (
                    <View style={styles.iconContainer}>{leftIcon}</View>
                )}
                <TextInput
                    {...rest}
                    style={[
                        styles.input,
                        {
                            color: colors.textPrimary,
                            ...typography.body,
                        },
                        style,
                    ]}
                    placeholderTextColor={colors.textTertiary}
                    onFocus={handleFocus}
                    onBlur={handleBlur}
                />
                {rightIcon && (
                    <View style={styles.iconContainer}>{rightIcon}</View>
                )}
            </View>
            {error && (
                <Text style={[styles.helperText, { color: colors.error }]}>
                    {error}
                </Text>
            )}
            {helperText && !error && (
                <Text style={[styles.helperText, { color: colors.textSecondary }]}>
                    {helperText}
                </Text>
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        marginBottom: spacing.base,
    },
    label: {
        ...typography.label,
        marginBottom: spacing.xs,
    },
    inputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        borderWidth: 1.5,
        borderRadius: borderRadius.md,
        paddingHorizontal: spacing.md,
        height: 52,
    },
    input: {
        flex: 1,
        paddingVertical: spacing.sm,
    },
    iconContainer: {
        marginHorizontal: spacing.xs,
    },
    helperText: {
        ...typography.caption,
        marginTop: spacing.xs,
    },
});
