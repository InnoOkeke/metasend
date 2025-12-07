import React, { useState, useMemo } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  TextInput,
  Animated,
} from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "../providers/Web3AuthProvider";
import { useTheme } from "../providers/ThemeProvider";
import { RootStackParamList } from "../navigation/RootNavigator";
import { spacing, typography, borderRadius, shadows } from "../utils/theme";
import type { ColorPalette } from "../utils/theme";
import { useToast } from "../utils/toast";
import { getUsdcBalance } from "../services/blockchain";

type OffRampScreenProps = NativeStackScreenProps<RootStackParamList, "OffRamp">;

export const OffRampScreen: React.FC<OffRampScreenProps> = ({ navigation }) => {
  const { profile } = useAuth();
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const { showToast } = useToast();

  // Query USDC balance
  const { data: usdcBalance } = useQuery({
    queryKey: ["usdcBalance", profile?.walletAddress],
    queryFn: () => {
      if (!profile?.walletAddress) throw new Error("No wallet");
      return getUsdcBalance(profile.walletAddress);
    },
    enabled: !!profile?.walletAddress,
  });

  const balance = usdcBalance ? parseFloat(usdcBalance) : 0;

  const [walletAddress, setWalletAddress] = useState("");
  const [amount, setAmount] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);

  const fadeAnim = useMemo(() => new Animated.Value(0), []);

  React.useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 300,
      useNativeDriver: true,
    }).start();
  }, []);

  const handleMaxAmount = () => {
    if (balance) {
      setAmount(balance.toString());
    }
  };

  const handleManualWithdraw = async () => {
    if (!walletAddress || !amount) {
      showToast("Please enter wallet address and amount", "error");
      return;
    }

    const amountNum = parseFloat(amount);
    if (isNaN(amountNum) || amountNum <= 0) {
      showToast("Please enter a valid amount", "error");
      return;
    }

    if (balance && amountNum > balance) {
      showToast("Insufficient balance", "error");
      return;
    }

    setIsProcessing(true);
    try {
      // TODO: Implement manual withdrawal logic
      showToast("Manual withdrawal coming soon", "info");
    } catch (error) {
      console.error("Withdrawal error:", error);
      showToast("Withdrawal failed", "error");
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <View style={styles.container}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <Text style={styles.backButtonText}>← Back</Text>
          </TouchableOpacity>
          <Text style={styles.title}>Withdraw to External Wallet</Text>
          <Text style={styles.subtitle}>
            Send USDC to your exchange or external wallet
          </Text>

          {/* Balance Display */}
          <View style={styles.balanceCard}>
            <Text style={styles.balanceLabel}>Available Balance</Text>
            <Text style={styles.balanceAmount}>{balance?.toFixed(2) || "0.00"} USDC</Text>
          </View>
        </View>

        {/* Form */}
        <Animated.View style={[styles.formSection, { opacity: fadeAnim }]}>
          <View style={styles.formContainer}>
            <Text style={styles.sectionTitle}>Transfer Details</Text>

            {/* Wallet Address Input */}
            <Text style={styles.inputLabel}>Recipient Wallet Address</Text>
            <TextInput
              style={styles.input}
              placeholder="0x..."
              placeholderTextColor={colors.textTertiary}
              value={walletAddress}
              onChangeText={setWalletAddress}
              autoCapitalize="none"
              autoCorrect={false}
            />

            {/* Network Display */}
            <Text style={styles.inputLabel}>Network</Text>
            <View style={styles.networkCard}>
              <Text style={styles.networkText}>Base (Layer 2)</Text>
            </View>

            {/* Amount Input */}
            <Text style={styles.inputLabel}>Amount (USDC)</Text>
            <View style={styles.amountContainer}>
              <TextInput
                style={[styles.input, styles.amountInput]}
                placeholder="0.00"
                placeholderTextColor={colors.textTertiary}
                value={amount}
                onChangeText={setAmount}
                keyboardType="decimal-pad"
              />
              <TouchableOpacity style={styles.maxButton} onPress={handleMaxAmount} activeOpacity={0.7}>
                <Text style={styles.maxButtonText}>Max</Text>
              </TouchableOpacity>
            </View>

            {/* Important Notice */}
            <View style={styles.warningCard}>
              <Text style={styles.warningIcon}>⚠️</Text>
              <View style={styles.warningContent}>
                <Text style={styles.warningTitle}>Important</Text>
                <Text style={styles.warningText}>
                  • Ensure address is on Base network{"\n"}
                  • Wrong network = permanent loss{"\n"}
                  • Double-check before confirming{"\n"}
                  • Minimum withdrawal: 1 USDC
                </Text>
              </View>
            </View>

            {/* Withdraw Button */}
            <TouchableOpacity
              style={[styles.withdrawButton, (!walletAddress || !amount || isProcessing) && styles.withdrawButtonDisabled]}
              onPress={handleManualWithdraw}
              disabled={!walletAddress || !amount || isProcessing}
              activeOpacity={0.7}
            >
              {isProcessing ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.withdrawButtonText}>Withdraw USDC</Text>
              )}
            </TouchableOpacity>
          </View>
        </Animated.View>
      </ScrollView>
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
    balanceCard: {
      backgroundColor: colors.cardBackground,
      borderRadius: borderRadius.lg,
      padding: spacing.lg,
      marginTop: spacing.md,
      alignItems: "center",
      ...shadows.md,
    },
    balanceLabel: {
      ...typography.bodySmall,
      color: colors.textSecondary,
      marginBottom: spacing.xs,
    },
    balanceAmount: {
      ...typography.h2,
      color: colors.primary,
      fontWeight: "700",
    },
    formSection: {
      padding: spacing.lg,
    },
    formContainer: {
      backgroundColor: colors.cardBackground,
      borderRadius: borderRadius.xl,
      padding: spacing.xl,
      ...shadows.lg,
    },
    sectionTitle: {
      ...typography.h3,
      color: colors.textPrimary,
      marginBottom: spacing.lg,
    },
    inputLabel: {
      ...typography.label,
      color: colors.textSecondary,
      marginBottom: spacing.xs,
      marginTop: spacing.md,
    },
    input: {
      ...typography.body,
      backgroundColor: colors.backgroundSecondary,
      borderRadius: borderRadius.md,
      padding: spacing.base,
      color: colors.textPrimary,
      borderWidth: 1,
      borderColor: colors.border,
    },
    networkCard: {
      backgroundColor: colors.backgroundSecondary,
      borderRadius: borderRadius.md,
      padding: spacing.base,
      borderWidth: 1,
      borderColor: colors.border,
    },
    networkText: {
      ...typography.body,
      color: colors.textPrimary,
      fontWeight: "500",
    },
    amountContainer: {
      flexDirection: "row",
      gap: spacing.sm,
      alignItems: "center",
    },
    amountInput: {
      flex: 1,
    },
    maxButton: {
      backgroundColor: colors.primary,
      borderRadius: borderRadius.md,
      paddingVertical: spacing.base,
      paddingHorizontal: spacing.lg,
      ...shadows.sm,
    },
    maxButtonText: {
      ...typography.body,
      color: "#FFFFFF",
      fontWeight: "600",
    },
    warningCard: {
      flexDirection: "row",
      backgroundColor: colors.warningLight || "#FFF4E5",
      borderRadius: borderRadius.lg,
      padding: spacing.md,
      marginTop: spacing.lg,
      borderLeftWidth: 4,
      borderLeftColor: colors.warning || "#FF9800",
    },
    warningIcon: {
      fontSize: 24,
      marginRight: spacing.sm,
    },
    warningContent: {
      flex: 1,
    },
    warningTitle: {
      ...typography.h4,
      color: colors.textPrimary,
      marginBottom: spacing.xs,
    },
    warningText: {
      ...typography.bodySmall,
      color: colors.textPrimary,
      lineHeight: 20,
    },
    withdrawButton: {
      backgroundColor: colors.primary,
      borderRadius: borderRadius.lg,
      padding: spacing.lg,
      alignItems: "center",
      marginTop: spacing.lg,
      ...shadows.lg,
    },
    withdrawButtonDisabled: {
      opacity: 0.5,
    },
    withdrawButtonText: {
      ...typography.h4,
      color: "#FFFFFF",
      fontWeight: "600",
    },
  });
