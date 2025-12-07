import React, { useState, useEffect, useMemo } from "react";
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    ScrollView,
    ActivityIndicator,
    Modal,
    Pressable,
    Animated,
} from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { WebView } from "react-native-webview";
import { useAuth } from "../providers/Web3AuthProvider";
import { useTheme } from "../providers/ThemeProvider";
import { RootStackParamList } from "../navigation/RootNavigator";
import { spacing, typography, borderRadius, shadows } from "../utils/theme";
import type { ColorPalette } from "../utils/theme";
import {
    buildRampUrlWithSession,
    getAvailableProviders,
    getCoinbasePaymentMethods,
    fetchCoinbasePaymentMethods,
    getPaymentMethodName,
    getPaymentMethodDescription,
    getProviderInfo,
    type PaymentMethod,
    type RampProvider,
} from "../services/ramp";
import { useToast } from "../utils/toast";

type AddFundsScreenProps = NativeStackScreenProps<RootStackParamList, "AddFunds">;

export const AddFundsScreen: React.FC<AddFundsScreenProps> = ({ navigation }) => {
    const { profile } = useAuth();
    const { colors } = useTheme();
    const styles = useMemo(() => createStyles(colors), [colors]);
    const { showToast } = useToast();

    const [selectedProvider, setSelectedProvider] = useState<RampProvider | null>(null);
    const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<PaymentMethod | null>(null);
    const [availableProviders, setAvailableProviders] = useState<RampProvider[]>([]);
    const [availablePaymentMethods, setAvailablePaymentMethods] = useState<PaymentMethod[]>([]);
    const [loadingPaymentMethods, setLoadingPaymentMethods] = useState(false);
    const [showWebView, setShowWebView] = useState(false);
    const [webViewLoading, setWebViewLoading] = useState(true);
    const [rampUrl, setRampUrl] = useState<string | null>(null);

    const fadeAnim = useMemo(() => new Animated.Value(0), []);

    // Fetch available providers on mount
    useEffect(() => {
        getAvailableProviders("onramp").then(providers => {
            setAvailableProviders(providers);
        });

        // Fade in animation
        Animated.timing(fadeAnim, {
            toValue: 1,
            duration: 300,
            useNativeDriver: true,
        }).start();
    }, []);

    // Fetch payment methods when Coinbase is selected
    useEffect(() => {
        if (selectedProvider === "coinbase" && profile?.walletAddress) {
            setLoadingPaymentMethods(true);
            fetchCoinbasePaymentMethods("onramp", profile.walletAddress)
                .then(methods => {
                    setAvailablePaymentMethods(methods);
                })
                .catch(error => {
                    console.error("Error fetching payment methods:", error);
                    setAvailablePaymentMethods(getCoinbasePaymentMethods("onramp"));
                })
                .finally(() => {
                    setLoadingPaymentMethods(false);
                });
        } else {
            setAvailablePaymentMethods([]);
        }
    }, [selectedProvider, profile?.walletAddress]);

    const handleProviderSelect = (provider: RampProvider) => {
        setSelectedProvider(provider);
        const info = getProviderInfo(provider);

        if (info.supportsPaymentMethods) {
            setSelectedPaymentMethod(null);
        } else {
            openRamp(provider, null);
        }
    };

    const handlePaymentMethodSelect = (method: PaymentMethod) => {
        setSelectedPaymentMethod(method);
        if (selectedProvider) {
            openRamp(selectedProvider, method);
        }
    };

    const openRamp = async (provider: RampProvider, paymentMethod: PaymentMethod | null) => {
        if (!profile?.walletAddress) {
            console.error("No wallet address available");
            return;
        }

        try {
            setWebViewLoading(true);

            const url = await buildRampUrlWithSession({
                provider,
                type: "onramp",
                walletAddress: profile.walletAddress,
                assetSymbol: "USDC",
                destinationNetwork: "base",
                paymentMethod: paymentMethod ?? undefined,
            });

            setRampUrl(url);
            setShowWebView(true);
        } catch (error) {
            console.error("Failed to build ramp URL:", error);
            showToast("Failed to open payment provider", "error");
        }
    };

    const closeRamp = () => {
        setShowWebView(false);
        setWebViewLoading(true);
        setRampUrl(null);
        setSelectedProvider(null);
        setSelectedPaymentMethod(null);
    };

    const handleBack = () => {
        if (selectedProvider) {
            setSelectedProvider(null);
            setSelectedPaymentMethod(null);
        } else {
            navigation.goBack();
        }
    };

    return (
        <View style={styles.container}>
            <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
                {/* Header */}
                <View style={styles.header}>
                    <TouchableOpacity onPress={handleBack} style={styles.backButton}>
                        <Text style={styles.backButtonText}>← Back</Text>
                    </TouchableOpacity>
                    <Text style={styles.title}>Local Payment Methods</Text>
                    <Text style={styles.subtitle}>
                        Choose a payment provider to add funds to your wallet
                    </Text>
                </View>

                {/* Provider Selection */}
                {!selectedProvider && (
                    <Animated.View style={[styles.providerSection, { opacity: fadeAnim }]}>
                        <Text style={styles.sectionTitle}>Select Payment Provider</Text>
                        {availableProviders.map((provider) => {
                            const info = getProviderInfo(provider);
                            if (!info.supportsBuy) return null;

                            return (
                                <TouchableOpacity
                                    key={provider}
                                    style={styles.providerCard}
                                    onPress={() => handleProviderSelect(provider)}
                                    activeOpacity={0.7}
                                >
                                    <View style={styles.providerContent}>
                                        <Text style={styles.providerLogo}>{info.logo}</Text>
                                        <View style={styles.providerInfo}>
                                            <Text style={styles.providerName}>{info.name}</Text>
                                            <Text style={styles.providerDescription}>
                                                {info.description}
                                            </Text>
                                        </View>
                                    </View>
                                    <Text style={styles.chevron}>›</Text>
                                </TouchableOpacity>
                            );
                        })}
                    </Animated.View>
                )}

                {/* Payment Method Selection (Coinbase only) */}
                {selectedProvider === "coinbase" && (
                    <Animated.View style={[styles.paymentMethodSection, { opacity: fadeAnim }]}>
                        <Text style={styles.sectionTitle}>Select Payment Method</Text>

                        {loadingPaymentMethods ? (
                            <View style={styles.loadingContainer}>
                                <ActivityIndicator size="large" color={colors.primary} />
                                <Text style={styles.loadingText}>Loading payment methods...</Text>
                            </View>
                        ) : availablePaymentMethods.length > 0 ? (
                            availablePaymentMethods.map((method) => (
                                <TouchableOpacity
                                    key={method}
                                    style={styles.paymentMethodCard}
                                    onPress={() => handlePaymentMethodSelect(method)}
                                    activeOpacity={0.7}
                                >
                                    <View style={styles.paymentMethodContent}>
                                        <Text style={styles.paymentMethodName}>
                                            {getPaymentMethodName(method)}
                                        </Text>
                                        <Text style={styles.paymentMethodDescription}>
                                            {getPaymentMethodDescription(method)}
                                        </Text>
                                    </View>
                                    <Text style={styles.chevron}>›</Text>
                                </TouchableOpacity>
                            ))
                        ) : (
                            <Text style={styles.emptyText}>
                                No payment methods available for your region
                            </Text>
                        )}
                    </Animated.View>
                )}
            </ScrollView>

            {/* WebView Modal */}
            <Modal
                visible={showWebView}
                animationType="slide"
                presentationStyle="fullScreen"
                onRequestClose={closeRamp}
            >
                <View style={styles.webViewContainer}>
                    <View style={styles.webViewHeader}>
                        <Text style={styles.webViewTitle}>
                            {selectedProvider && getProviderInfo(selectedProvider).name}
                        </Text>
                        <Pressable style={styles.closeButton} onPress={closeRamp}>
                            <Text style={styles.closeButtonText}>✕</Text>
                        </Pressable>
                    </View>

                    {webViewLoading && (
                        <View style={styles.loadingContainer}>
                            <ActivityIndicator size="large" color={colors.primary} />
                            <Text style={styles.loadingText}>Loading...</Text>
                        </View>
                    )}

                    {rampUrl && (
                        <WebView
                            source={{ uri: rampUrl }}
                            style={styles.webView}
                            onLoadStart={() => setWebViewLoading(true)}
                            onLoadEnd={() => setWebViewLoading(false)}
                            onError={(syntheticEvent) => {
                                const { nativeEvent } = syntheticEvent;
                                console.error("WebView error:", nativeEvent);
                                setWebViewLoading(false);
                            }}
                        />
                    )}
                </View>
            </Modal>
        </View>
    );
};

const createStyles = (colors: ColorPalette) =>
    StyleSheet.create({
        container: {
            flex: 1,
            backgroundColor: colors.background,
        },
        scrollView: {
            flex: 1,
        },
        header: {
            padding: spacing.lg,
            paddingTop: spacing.xxl,
        },
        backButton: {
            paddingVertical: spacing.sm,
            marginBottom: spacing.md,
            alignSelf: "flex-start",
        },
        backButtonText: {
            ...typography.body,
            color: colors.primary,
            fontWeight: "600",
        },
        title: {
            ...typography.h1,
            color: colors.textPrimary,
            marginBottom: spacing.xs,
        },
        subtitle: {
            ...typography.body,
            color: colors.textSecondary,
            marginBottom: spacing.lg,
        },
        providerSection: {
            padding: spacing.lg,
        },
        sectionTitle: {
            ...typography.h3,
            color: colors.textPrimary,
            marginBottom: spacing.lg,
        },
        providerCard: {
            flexDirection: "row",
            alignItems: "center",
            backgroundColor: colors.cardBackground,
            borderRadius: borderRadius.lg,
            padding: spacing.lg,
            marginBottom: spacing.md,
            ...shadows.md,
        },
        providerContent: {
            flex: 1,
            flexDirection: "row",
            alignItems: "center",
        },
        providerLogo: {
            fontSize: 40,
            marginRight: spacing.md,
        },
        providerInfo: {
            flex: 1,
        },
        providerName: {
            ...typography.h4,
            color: colors.textPrimary,
            marginBottom: spacing.xs,
        },
        providerDescription: {
            ...typography.bodySmall,
            color: colors.textSecondary,
            lineHeight: 18,
        },
        chevron: {
            fontSize: 28,
            color: colors.textSecondary,
            marginLeft: spacing.sm,
        },
        paymentMethodSection: {
            padding: spacing.lg,
        },
        paymentMethodCard: {
            flexDirection: "row",
            alignItems: "center",
            backgroundColor: colors.cardBackground,
            borderRadius: borderRadius.lg,
            padding: spacing.lg,
            marginBottom: spacing.md,
            ...shadows.md,
        },
        paymentMethodContent: {
            flex: 1,
        },
        paymentMethodName: {
            ...typography.h4,
            color: colors.textPrimary,
            marginBottom: spacing.xs,
        },
        paymentMethodDescription: {
            ...typography.bodySmall,
            color: colors.textSecondary,
            lineHeight: 18,
        },
        loadingContainer: {
            padding: spacing.xxl,
            alignItems: "center",
        },
        loadingText: {
            ...typography.body,
            color: colors.textSecondary,
            marginTop: spacing.md,
        },
        emptyText: {
            ...typography.body,
            color: colors.textSecondary,
            textAlign: "center",
            padding: spacing.xxl,
        },
        webViewContainer: {
            flex: 1,
            backgroundColor: colors.background,
        },
        webViewHeader: {
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
            padding: spacing.lg,
            borderBottomWidth: 1,
            borderBottomColor: colors.border,
            backgroundColor: colors.cardBackground,
            ...shadows.sm,
        },
        webViewTitle: {
            ...typography.h3,
            color: colors.textPrimary,
        },
        closeButton: {
            width: 40,
            height: 40,
            borderRadius: borderRadius.full,
            backgroundColor: colors.backgroundSecondary,
            justifyContent: "center",
            alignItems: "center",
        },
        closeButtonText: {
            fontSize: 24,
            color: colors.textPrimary,
        },
        webView: {
            flex: 1,
        },
    });
