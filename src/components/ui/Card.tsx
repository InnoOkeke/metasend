import React, { ReactNode } from 'react';
import {
    View,
    StyleSheet,
    ViewStyle,
    TouchableOpacity,
    TouchableOpacityProps,
} from 'react-native';
import { useTheme } from '../../providers/ThemeProvider';
import { spacing, borderRadius, shadows } from '../../utils/theme';

type CardVariant = 'elevated' | 'flat' | 'outlined';

interface CardProps extends Omit<TouchableOpacityProps, 'style'> {
    children: ReactNode;
    variant?: CardVariant;
    pressable?: boolean;
    style?: ViewStyle;
    padding?: keyof typeof spacing;
}

export const Card: React.FC<CardProps> = ({
    children,
    variant = 'elevated',
    pressable = false,
    style,
    padding = 'base',
    ...rest
}) => {
    const { colors } = useTheme();

    // Variant styles
    const getVariantStyles = (): ViewStyle => {
        switch (variant) {
            case 'elevated':
                return {
                    backgroundColor: colors.cardBackground,
                    ...shadows.md,
                };
            case 'flat':
                return {
                    backgroundColor: colors.cardBackground,
                };
            case 'outlined':
                return {
                    backgroundColor: colors.cardBackground,
                    borderWidth: 1,
                    borderColor: colors.border,
                };
        }
    };

    const variantStyles = getVariantStyles();
    const paddingValue = spacing[padding];

    const cardStyle: ViewStyle = {
        ...variantStyles,
        padding: paddingValue,
    };

    if (pressable) {
        return (
            <TouchableOpacity
                {...rest}
                activeOpacity={0.7}
                style={[styles.container, cardStyle, style]}
            >
                {children}
            </TouchableOpacity>
        );
    }

    return (
        <View style={[styles.container, cardStyle, style]}>
            {children}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        borderRadius: borderRadius.lg,
    },
});
