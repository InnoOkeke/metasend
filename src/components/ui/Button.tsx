import React from 'react';
import {
    TouchableOpacity,
    Text,
    ActivityIndicator,
    StyleSheet,
    ViewStyle,
    TextStyle,
    TouchableOpacityProps,
} from 'react-native';
import { useTheme } from '../../providers/ThemeProvider';
import { spacing, borderRadius, shadows, typography } from '../../utils/theme';

type ButtonVariant = 'primary' | 'secondary' | 'tertiary' | 'ghost';
type ButtonSize = 'small' | 'medium' | 'large';

interface ButtonProps extends Omit<TouchableOpacityProps, 'style'> {
    title: string;
    variant?: ButtonVariant;
    size?: ButtonSize;
    loading?: boolean;
    disabled?: boolean;
    icon?: React.ReactNode;
    iconPosition?: 'left' | 'right';
    fullWidth?: boolean;
    style?: ViewStyle;
}

export const Button: React.FC<ButtonProps> = ({
    title,
    variant = 'primary',
    size = 'medium',
    loading = false,
    disabled = false,
    icon,
    iconPosition = 'left',
    fullWidth = false,
    style,
    ...rest
}) => {
    const { colors } = useTheme();

    const isDisabled = disabled || loading;

    // Variant styles
    const getVariantStyles = (): { container: ViewStyle; text: TextStyle } => {
        switch (variant) {
            case 'primary':
                return {
                    container: {
                        backgroundColor: isDisabled ? colors.primaryDisabled : colors.primary,
                        ...shadows.md,
                    },
                    text: {
                        color: colors.inverseText,
                    },
                };
            case 'secondary':
                return {
                    container: {
                        backgroundColor: isDisabled ? colors.accentDisabled : colors.accent,
                        ...shadows.sm,
                    },
                    text: {
                        color: colors.inverseText,
                    },
                };
            case 'tertiary':
                return {
                    container: {
                        backgroundColor: 'transparent',
                        borderWidth: 1.5,
                        borderColor: isDisabled ? colors.border : colors.primary,
                    },
                    text: {
                        color: isDisabled ? colors.textTertiary : colors.primary,
                    },
                };
            case 'ghost':
                return {
                    container: {
                        backgroundColor: 'transparent',
                    },
                    text: {
                        color: isDisabled ? colors.textTertiary : colors.textPrimary,
                    },
                };
        }
    };

    // Size styles
    const getSizeStyles = (): { container: ViewStyle; text: TextStyle } => {
        switch (size) {
            case 'small':
                return {
                    container: {
                        paddingVertical: spacing.sm,
                        paddingHorizontal: spacing.md,
                        borderRadius: borderRadius.md,
                        minHeight: 36,
                    },
                    text: {
                        ...typography.bodySmall,
                        fontWeight: '600',
                    },
                };
            case 'medium':
                return {
                    container: {
                        paddingVertical: spacing.md,
                        paddingHorizontal: spacing.lg,
                        borderRadius: borderRadius.lg,
                        minHeight: 48,
                    },
                    text: {
                        ...typography.body,
                        fontWeight: '600',
                    },
                };
            case 'large':
                return {
                    container: {
                        paddingVertical: spacing.base,
                        paddingHorizontal: spacing.xl,
                        borderRadius: borderRadius.lg,
                        minHeight: 56,
                    },
                    text: {
                        ...typography.bodyLarge,
                        fontWeight: '600',
                    },
                };
        }
    };

    const variantStyles = getVariantStyles();
    const sizeStyles = getSizeStyles();

    return (
        <TouchableOpacity
            {...rest}
            disabled={isDisabled}
            activeOpacity={0.7}
            style={[
                styles.container,
                variantStyles.container,
                sizeStyles.container,
                fullWidth && styles.fullWidth,
                isDisabled && styles.disabled,
                style,
            ]}
        >
            {loading ? (
                <ActivityIndicator
                    size="small"
                    color={variant === 'primary' || variant === 'secondary' ? colors.inverseText : colors.primary}
                />
            ) : (
                <>
                    {icon && iconPosition === 'left' && <>{icon}</>}
                    <Text style={[styles.text, variantStyles.text, sizeStyles.text]}>{title}</Text>
                    {icon && iconPosition === 'right' && <>{icon}</>}
                </>
            )}
        </TouchableOpacity>
    );
};

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: spacing.sm,
    },
    text: {
        textAlign: 'center',
    },
    fullWidth: {
        width: '100%',
    },
    disabled: {
        opacity: 0.6,
    },
});
