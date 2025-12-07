import React, { useEffect, useState } from 'react';
import { View, StyleSheet, ActivityIndicator } from 'react-native';
import QRCode from 'qrcode';
import Svg, { Path } from 'react-native-svg';

interface QRCodeGeneratorProps {
    value: string;
    size?: number;
    color?: string;
    backgroundColor?: string;
}

export const QRCodeGenerator: React.FC<QRCodeGeneratorProps> = ({
    value,
    size = 200,
    color = '#000000',
    backgroundColor = '#FFFFFF',
}) => {
    const [qrPath, setQrPath] = useState<string>('');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        generateQRCode();
    }, [value, size, color, backgroundColor]);

    const generateQRCode = async () => {
        if (!value) {
            setLoading(false);
            return;
        }

        try {
            setLoading(true);

            // Generate QR code as SVG path data
            const qrSvg = await QRCode.toString(value, {
                type: 'svg',
                width: size,
                margin: 1,
                color: {
                    dark: color,
                    light: backgroundColor,
                },
                errorCorrectionLevel: 'M',
            });

            // Extract the path data from the SVG string
            const pathMatch = qrSvg.match(/<path[^>]*d="([^"]*)"/);
            if (pathMatch && pathMatch[1]) {
                setQrPath(pathMatch[1]);
            }

            setLoading(false);
        } catch (error) {
            console.error('Error generating QR code:', error);
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <View style={[styles.container, { width: size, height: size }]}>
                <ActivityIndicator size="large" color={color} />
            </View>
        );
    }

    if (!qrPath) {
        return <View style={[styles.container, { width: size, height: size }]} />;
    }

    return (
        <View style={[styles.container, { width: size, height: size }]}>
            <Svg width={size} height={size} viewBox="0 0 100 100">
                <Path d={qrPath} fill={color} />
            </Svg>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        justifyContent: 'center',
        alignItems: 'center',
        overflow: 'hidden',
    },
});
