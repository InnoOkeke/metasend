import React, { useMemo } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Clipboard,
  Animated,
} from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { RootStackParamList } from "../navigation/RootNavigator";
import { useTheme } from "../providers/ThemeProvider";
import { useAuth } from "../providers/Web3AuthProvider";
import { spacing, typography, borderRadius, shadows } from "../utils/theme";
import type { ColorPalette } from "../utils/theme";
import { useToast } from "../utils/toast";
import { QRCodeGenerator } from "../components/QRCodeGenerator";

type Props = NativeStackScreenProps<RootStackParamList, "Deposit">;

export const DepositScreen: React.FC<Props> = ({ navigation }) => {
  const { colors } = useTheme();
  const { profile } = useAuth();
  const { showToast } = useToast();
  const styles = useMemo(() => createStyles(colors), [colors]);

  const fadeAnim = useMemo(() => new Animated.Value(0), []);

  React.useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 300,
      useNativeDriver: true,
    }).start();
  }, []);

  const handleCopyAddress = () => {
    if (profile?.walletAddress) {
      Clipboard.setString(profile.walletAddress);
      showToast("Wallet address copied!", "success");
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
          <Text style={styles.title}>Deposit from Exchange/Wallet</Text>
          <Text style={styles.subtitle}>
            Send USDC from your exchange or external wallet
          </Text>
        </View>

        {/* QR Code Section */}
        <Animated.View style={[styles.qrSection, { opacity: fadeAnim }]}>
          <View style={styles.qrContainer}>
            <Text style={styles.qrTitle}>Send USDC to this address</Text>
            <Text style={styles.qrSubtitle}>Base Network (Layer 2)</Text>

            <View style={styles.qrCodeWrapper}>
              {profile?.walletAddress && (
                <QRCodeGenerator
                  value={profile.walletAddress}
                  size={220}
                  color={colors.textPrimary}
                  backgroundColor="#FFFFFF"
                />
              )}
            </View>

            <View style={styles.addressContainer}>
              <Text style={styles.addressLabel}>Your Wallet Address</Text>
              <View style={styles.addressBox}>
                <Text style={styles.addressText} numberOfLines={1}>
                  {profile?.walletAddress || "-"}
                </Text>
              </View>
              <TouchableOpacity
                style={styles.copyButton}
                onPress={handleCopyAddress}
                activeOpacity={0.7}
              >
                <Text style={styles.copyButtonText}>📋 Copy Address</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.infoCard}>
              <Text style={styles.infoIcon}>💡</Text>
              <View style={styles.infoContent}>
                <Text style={styles.infoTitle}>How to deposit</Text>
                <Text style={styles.infoText}>
                  1. Copy your wallet address{"\n"}
                  2. Go to your exchange or wallet app{"\n"}
                  3. Select "Send" or "Withdraw"{"\n"}
                  4. Choose USDC on Base network{"\n"}
                  5. Paste the address and send
                </Text>
              </View>
            </View>

            <View style={styles.warningCard}>
              <Text style={styles.warningIcon}>⚠️</Text>
              <View style={styles.warningContent}>
                <Text style={styles.warningTitle}>Important</Text>
                <Text style={styles.warningText}>
                  • Only send USDC on Base network{"\n"}
                  • Sending other tokens will result in permanent loss{"\n"}
                  • Double-check the network before sending{"\n"}
                  • Network fees may apply from your exchange
                </Text>
              </View>
            </View>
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
    qrSection: {
      padding: spacing.lg,
    },
    qrContainer: {
      backgroundColor: colors.cardBackground,
      borderRadius: borderRadius.xl,
      padding: spacing.xl,
      alignItems: "center",
      ...shadows.lg,
    },
    qrTitle: {
      ...typography.h3,
      color: colors.textPrimary,
      marginBottom: spacing.xs,
      textAlign: "center",
    },
    qrSubtitle: {
      ...typography.body,
      color: colors.textSecondary,
      marginBottom: spacing.xl,
      textAlign: "center",
    },
    qrCodeWrapper: {
      backgroundColor: "#FFFFFF",
      padding: spacing.lg,
      borderRadius: borderRadius.lg,
      marginBottom: spacing.xl,
      ...shadows.md,
    },
    addressContainer: {
      width: "100%",
      marginBottom: spacing.lg,
    },
    addressLabel: {
      ...typography.label,
      color: colors.textSecondary,
      marginBottom: spacing.xs,
      textAlign: "center",
    },
    addressBox: {
      backgroundColor: colors.backgroundSecondary,
      borderRadius: borderRadius.md,
      padding: spacing.md,
      marginBottom: spacing.md,
    },
    addressText: {
      ...typography.bodySmall,
      color: colors.textPrimary,
      fontFamily: "monospace",
      textAlign: "center",
    },
    copyButton: {
      backgroundColor: colors.primary,
      borderRadius: borderRadius.lg,
      padding: spacing.md,
      alignItems: "center",
      ...shadows.sm,
    },
    copyButtonText: {
      ...typography.body,
      color: "#FFFFFF",
      fontWeight: "600",
    },
    infoCard: {
      flexDirection: "row",
      backgroundColor: colors.primaryLight || colors.primary + "10",
      borderRadius: borderRadius.lg,
      padding: spacing.md,
      borderLeftWidth: 4,
      borderLeftColor: colors.primary,
      width: "100%",
      marginBottom: spacing.md,
    },
    infoIcon: {
      fontSize: 24,
      marginRight: spacing.sm,
    },
    infoContent: {
      flex: 1,
    },
    infoTitle: {
      ...typography.h4,
      color: colors.textPrimary,
      marginBottom: spacing.xs,
    },
    infoText: {
      ...typography.bodySmall,
      color: colors.textPrimary,
      lineHeight: 20,
    },
    warningCard: {
      flexDirection: "row",
      backgroundColor: colors.warningLight || "#FFF4E5",
      borderRadius: borderRadius.lg,
      padding: spacing.md,
      borderLeftWidth: 4,
      borderLeftColor: colors.warning || "#FF9800",
      width: "100%",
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
  });
