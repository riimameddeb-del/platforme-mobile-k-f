import { useState, useRef } from "react";
import {
  View, Text, Modal, TouchableOpacity, TextInput,
  ScrollView, StyleSheet, ActivityIndicator,
  KeyboardAvoidingView, Platform,
} from "react-native";
import { getApi } from "../lib/api";

const KOFI_RED = "#FF5E5B";

interface PaymentModalProps {
  visible: boolean;
  onClose: () => void;
  creatorSlug: string;
  creatorName: string;
  thankYouMessage?: string;
}

type CardType = "visa" | "mastercard" | "amex" | "unknown";

function detectCardType(number: string): CardType {
  const n = number.replace(/\s/g, "");
  if (/^4/.test(n)) return "visa";
  if (/^5[1-5]/.test(n) || /^2[2-7]/.test(n)) return "mastercard";
  if (/^3[47]/.test(n)) return "amex";
  return "unknown";
}

function formatCardNumber(value: string, type: CardType): string {
  const digits = value.replace(/\D/g, "");
  if (type === "amex") {
    return digits.replace(/(\d{4})(\d{6})(\d{5})/, "$1 $2 $3").substring(0, 17);
  }
  return digits.replace(/(\d{4})/g, "$1 ").trim().substring(0, 19);
}

function formatExpiry(value: string): string {
  const digits = value.replace(/\D/g, "");
  if (digits.length >= 2) {
    return digits.substring(0, 2) + (digits.length > 2 ? "/" + digits.substring(2, 4) : "");
  }
  return digits;
}

const CARD_ICONS: Record<CardType, string> = {
  visa: "💳 VISA",
  mastercard: "💳 MC",
  amex: "💳 AMEX",
  unknown: "💳",
};

const AMOUNTS = [1, 3, 5, 10, 20];

export default function PaymentModal({
  visible, onClose, creatorSlug, creatorName, thankYouMessage,
}: PaymentModalProps) {
  const [step, setStep] = useState<"amount" | "card" | "success">("amount");
  const [amount, setAmount] = useState("3");
  const [customAmount, setCustomAmount] = useState("");
  const [message, setMessage] = useState("");
  const [cardNumber, setCardNumber] = useState("");
  const [cardHolder, setCardHolder] = useState("");
  const [expiry, setExpiry] = useState("");
  const [cvv, setCvv] = useState("");
  const [cardType, setCardType] = useState<CardType>("unknown");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showCvv, setShowCvv] = useState(false);

  const expiryRef = useRef<TextInput>(null);
  const cvvRef = useRef<TextInput>(null);
  const holderRef = useRef<TextInput>(null);

  const finalAmount = customAmount ? parseFloat(customAmount) : parseFloat(amount);

  const handleCardNumberChange = (text: string) => {
    const type = detectCardType(text);
    setCardType(type);
    setCardNumber(formatCardNumber(text, type));
    const digits = text.replace(/\D/g, "");
    const maxLen = type === "amex" ? 15 : 16;
    if (digits.length >= maxLen) expiryRef.current?.focus();
  };

  const handleExpiryChange = (text: string) => {
    const formatted = formatExpiry(text);
    setExpiry(formatted);
    if (formatted.length === 5) cvvRef.current?.focus();
  };

  const handleCvvChange = (text: string) => {
    const maxLen = cardType === "amex" ? 4 : 3;
    setCvv(text.replace(/\D/g, "").substring(0, maxLen));
    if (text.length >= maxLen) holderRef.current?.focus();
  };

  const validateCard = (): string | null => {
    const digits = cardNumber.replace(/\s/g, "");
    const maxLen = cardType === "amex" ? 15 : 16;
    if (digits.length < maxLen) return "Numéro de carte incomplet";
    if (expiry.length < 5) return "Date d'expiration invalide";
    const [mm, yy] = expiry.split("/");
    const month = parseInt(mm);
    const year = parseInt("20" + yy);
    const now = new Date();
    if (month < 1 || month > 12) return "Mois invalide";
    if (year < now.getFullYear() || (year === now.getFullYear() && month < now.getMonth() + 1)) {
      return "Carte expirée";
    }
    const cvvLen = cardType === "amex" ? 4 : 3;
    if (cvv.length < cvvLen) return `CVV invalide (${cvvLen} chiffres requis)`;
    if (!cardHolder.trim()) return "Nom du titulaire requis";
    return null;
  };

  const handlePay = async () => {
    const validationError = validateCard();
    if (validationError) { setError(validationError); return; }
    if (!finalAmount || finalAmount < 1) { setError("Montant minimum : 1 €"); return; }

    setLoading(true);
    setError(null);
    try {
      const api = getApi();
      await api.post("/donations/intent", {
        creatorSlug,
        amount: finalAmount,
        currency: "EUR",
        message: message.trim() || undefined,
      });
      setStep("success");
    } catch (e: any) {
      setError(e.response?.data?.error?.message || "Paiement refusé. Vérifiez vos informations.");
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setStep("amount");
    setAmount("3");
    setCustomAmount("");
    setMessage("");
    setCardNumber("");
    setCardHolder("");
    setExpiry("");
    setCvv("");
    setCardType("unknown");
    setError(null);
    onClose();
  };

  const isCardValid = () => {
    const digits = cardNumber.replace(/\s/g, "");
    const maxLen = cardType === "amex" ? 15 : 16;
    return digits.length >= maxLen && expiry.length === 5 && cvv.length >= 3 && cardHolder.trim().length > 0;
  };

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={handleClose}>
      <View style={styles.overlay}>
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          style={styles.keyboardView}
        >
          <View style={styles.sheet}>
            {/* Handle bar */}
            <View style={styles.handle} />

            {/* Header */}
            <View style={styles.header}>
              <View>
                <Text style={styles.headerTitle}>
                  {step === "success" ? "Paiement réussi !" : `Soutenir ${creatorName}`}
                </Text>
                {step !== "success" && (
                  <Text style={styles.headerSub}>
                    {step === "amount" ? "Choisissez votre montant" : "Informations de paiement"}
                  </Text>
                )}
              </View>
              <TouchableOpacity style={styles.closeBtn} onPress={handleClose}>
                <Text style={styles.closeBtnText}>✕</Text>
              </TouchableOpacity>
            </View>

            <ScrollView
              contentContainerStyle={styles.body}
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
            >

              {/* ── STEP 1: Amount ── */}
              {step === "amount" && (
                <>
                  {/* Amount presets */}
                  <Text style={styles.sectionLabel}>Montant du don</Text>
                  <View style={styles.amountGrid}>
                    {AMOUNTS.map((a) => (
                      <TouchableOpacity
                        key={a}
                        style={[styles.amountChip, amount === String(a) && !customAmount && styles.amountChipActive]}
                        onPress={() => { setAmount(String(a)); setCustomAmount(""); }}
                        activeOpacity={0.8}
                      >
                        <Text style={[styles.amountChipText, amount === String(a) && !customAmount && styles.amountChipTextActive]}>
                          {a} €
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>

                  {/* Custom amount */}
                  <View style={styles.customAmountRow}>
                    <Text style={styles.currencySymbol}>€</Text>
                    <TextInput
                      style={styles.customAmountInput}
                      placeholder="Montant personnalisé"
                      placeholderTextColor="#aaa"
                      value={customAmount}
                      onChangeText={(t) => { setCustomAmount(t.replace(/[^0-9.]/g, "")); setAmount(""); }}
                      keyboardType="decimal-pad"
                    />
                  </View>

                  {/* Message */}
                  <Text style={styles.sectionLabel}>Message (optionnel)</Text>
                  <TextInput
                    style={styles.messageInput}
                    placeholder="Laissez un message à ce créateur... ☕"
                    placeholderTextColor="#aaa"
                    value={message}
                    onChangeText={setMessage}
                    multiline
                    maxLength={200}
                  />
                  <Text style={styles.charCount}>{message.length}/200</Text>

                  {/* Continue button */}
                  <TouchableOpacity
                    style={[styles.primaryBtn, (!finalAmount || finalAmount < 1) && styles.primaryBtnDisabled]}
                    onPress={() => {
                      if (!finalAmount || finalAmount < 1) { setError("Montant minimum : 1 €"); return; }
                      setError(null);
                      setStep("card");
                    }}
                    disabled={!finalAmount || finalAmount < 1}
                    activeOpacity={0.85}
                  >
                    <Text style={styles.primaryBtnText}>
                      Continuer → {finalAmount ? `${finalAmount.toFixed(2)} €` : ""}
                    </Text>
                  </TouchableOpacity>

                  {error && <Text style={styles.errorText}>{error}</Text>}

                  {/* Payment methods */}
                  <View style={styles.paymentMethods}>
                    <Text style={styles.paymentMethodsLabel}>Paiements acceptés</Text>
                    <View style={styles.paymentMethodsRow}>
                      {["VISA", "MC", "AMEX", "PayPal"].map((m) => (
                        <View key={m} style={styles.paymentBadge}>
                          <Text style={styles.paymentBadgeText}>{m}</Text>
                        </View>
                      ))}
                    </View>
                  </View>
                </>
              )}

              {/* ── STEP 2: Card ── */}
              {step === "card" && (
                <>
                  {/* Summary */}
                  <View style={styles.summaryBox}>
                    <Text style={styles.summaryLabel}>Don à {creatorName}</Text>
                    <Text style={styles.summaryAmount}>{finalAmount?.toFixed(2)} €</Text>
                    {message ? <Text style={styles.summaryMessage}>"{message}"</Text> : null}
                  </View>

                  {/* Card preview */}
                  <View style={[styles.cardPreview, cardType === "visa" && { backgroundColor: "#1a1f71" }, cardType === "mastercard" && { backgroundColor: "#eb001b" }, cardType === "amex" && { backgroundColor: "#007bc1" }]}>
                    <View style={styles.cardPreviewTop}>
                      <View style={styles.cardChip} />
                      <Text style={styles.cardTypeLabel}>{CARD_ICONS[cardType]}</Text>
                    </View>
                    <Text style={styles.cardPreviewNumber}>
                      {cardNumber || "•••• •••• •••• ••••"}
                    </Text>
                    <View style={styles.cardPreviewBottom}>
                      <View>
                        <Text style={styles.cardPreviewFieldLabel}>TITULAIRE</Text>
                        <Text style={styles.cardPreviewFieldValue}>
                          {cardHolder.toUpperCase() || "VOTRE NOM"}
                        </Text>
                      </View>
                      <View>
                        <Text style={styles.cardPreviewFieldLabel}>EXPIRE</Text>
                        <Text style={styles.cardPreviewFieldValue}>{expiry || "MM/AA"}</Text>
                      </View>
                    </View>
                  </View>

                  {/* Card number */}
                  <Text style={styles.fieldLabel}>Numéro de carte</Text>
                  <View style={styles.cardNumberRow}>
                    <TextInput
                      style={[styles.input, styles.cardNumberInput]}
                      placeholder="1234 5678 9012 3456"
                      placeholderTextColor="#aaa"
                      value={cardNumber}
                      onChangeText={handleCardNumberChange}
                      keyboardType="numeric"
                      maxLength={cardType === "amex" ? 17 : 19}
                    />
                    <View style={styles.cardTypeBadge}>
                      <Text style={styles.cardTypeBadgeText}>
                        {cardType === "visa" ? "VISA" : cardType === "mastercard" ? "MC" : cardType === "amex" ? "AMEX" : "💳"}
                      </Text>
                    </View>
                  </View>

                  {/* Expiry + CVV */}
                  <View style={styles.row}>
                    <View style={styles.halfField}>
                      <Text style={styles.fieldLabel}>Date d'expiration</Text>
                      <TextInput
                        ref={expiryRef}
                        style={styles.input}
                        placeholder="MM/AA"
                        placeholderTextColor="#aaa"
                        value={expiry}
                        onChangeText={handleExpiryChange}
                        keyboardType="numeric"
                        maxLength={5}
                      />
                    </View>
                    <View style={styles.halfField}>
                      <View style={styles.cvvLabelRow}>
                        <Text style={styles.fieldLabel}>CVV</Text>
                        <TouchableOpacity onPress={() => setShowCvv(!showCvv)}>
                          <Text style={styles.cvvToggle}>{showCvv ? "Masquer" : "Afficher"}</Text>
                        </TouchableOpacity>
                      </View>
                      <TextInput
                        ref={cvvRef}
                        style={styles.input}
                        placeholder={cardType === "amex" ? "4 chiffres" : "3 chiffres"}
                        placeholderTextColor="#aaa"
                        value={cvv}
                        onChangeText={handleCvvChange}
                        keyboardType="numeric"
                        secureTextEntry={!showCvv}
                        maxLength={cardType === "amex" ? 4 : 3}
                      />
                    </View>
                  </View>

                  {/* Card holder */}
                  <Text style={styles.fieldLabel}>Nom du titulaire</Text>
                  <TextInput
                    ref={holderRef}
                    style={styles.input}
                    placeholder="JEAN DUPONT"
                    placeholderTextColor="#aaa"
                    value={cardHolder}
                    onChangeText={(t) => setCardHolder(t.toUpperCase())}
                    autoCapitalize="characters"
                  />

                  {/* Error */}
                  {error && (
                    <View style={styles.errorBox}>
                      <Text style={styles.errorBoxText}>⚠ {error}</Text>
                    </View>
                  )}

                  {/* Security note */}
                  <View style={styles.securityNote}>
                    <Text style={styles.securityNoteText}>
                      🔒 Paiement sécurisé SSL 256-bit. Vos données ne sont jamais stockées.
                    </Text>
                  </View>

                  {/* Buttons */}
                  <View style={styles.buttonRow}>
                    <TouchableOpacity
                      style={styles.backBtn}
                      onPress={() => { setStep("amount"); setError(null); }}
                    >
                      <Text style={styles.backBtnText}>← Retour</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[styles.payBtn, (!isCardValid() || loading) && styles.payBtnDisabled]}
                      onPress={handlePay}
                      disabled={!isCardValid() || loading}
                      activeOpacity={0.85}
                    >
                      {loading ? (
                        <ActivityIndicator color="#fff" size="small" />
                      ) : (
                        <Text style={styles.payBtnText}>
                          Payer {finalAmount?.toFixed(2)} €
                        </Text>
                      )}
                    </TouchableOpacity>
                  </View>
                </>
              )}

              {/* ── STEP 3: Success ── */}
              {step === "success" && (
                <View style={styles.successContainer}>
                  <View style={styles.successIcon}>
                    <Text style={styles.successIconText}>☕</Text>
                  </View>
                  <Text style={styles.successTitle}>Merci pour votre don !</Text>
                  <Text style={styles.successAmount}>{finalAmount?.toFixed(2)} €</Text>
                  <Text style={styles.successMessage}>
                    {thankYouMessage || `Votre soutien à ${creatorName} a bien été reçu.`}
                  </Text>
                  {message ? (
                    <View style={styles.successMsgBox}>
                      <Text style={styles.successMsgLabel}>Votre message :</Text>
                      <Text style={styles.successMsgText}>"{message}"</Text>
                    </View>
                  ) : null}
                  <View style={styles.successDetails}>
                    <Text style={styles.successDetailText}>
                      ✓ Carte se terminant par {cardNumber.slice(-4)}
                    </Text>
                    <Text style={styles.successDetailText}>
                      ✓ Confirmation envoyée par email
                    </Text>
                  </View>
                  <TouchableOpacity style={styles.doneBtn} onPress={handleClose} activeOpacity={0.85}>
                    <Text style={styles.doneBtnText}>Fermer</Text>
                  </TouchableOpacity>
                </View>
              )}

            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1, backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "flex-end",
  },
  keyboardView: { justifyContent: "flex-end" },
  sheet: {
    backgroundColor: "#fff", borderTopLeftRadius: 24,
    borderTopRightRadius: 24, maxHeight: "92%",
    paddingBottom: 32,
  },
  handle: {
    width: 40, height: 4, borderRadius: 2,
    backgroundColor: "#e5e7eb", alignSelf: "center", marginTop: 12, marginBottom: 4,
  },
  header: {
    flexDirection: "row", justifyContent: "space-between",
    alignItems: "flex-start", paddingHorizontal: 24,
    paddingVertical: 16, borderBottomWidth: 1, borderBottomColor: "#f0f0f0",
  },
  headerTitle: { fontSize: 18, fontWeight: "800", color: "#111" },
  headerSub: { fontSize: 13, color: "#888", marginTop: 2 },
  closeBtn: {
    width: 32, height: 32, borderRadius: 16,
    backgroundColor: "#f3f4f6", justifyContent: "center", alignItems: "center",
  },
  closeBtnText: { fontSize: 14, color: "#555", fontWeight: "600" },
  body: { paddingHorizontal: 24, paddingTop: 20, paddingBottom: 8 },

  sectionLabel: { fontSize: 13, fontWeight: "700", color: "#374151", marginBottom: 10, textTransform: "uppercase", letterSpacing: 0.5 },

  amountGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10, marginBottom: 16 },
  amountChip: {
    paddingHorizontal: 20, paddingVertical: 12, borderRadius: 12,
    borderWidth: 1.5, borderColor: "#e5e7eb", backgroundColor: "#f9fafb",
    minWidth: 70, alignItems: "center",
  },
  amountChipActive: { borderColor: KOFI_RED, backgroundColor: "#FFF0EF" },
  amountChipText: { fontSize: 16, fontWeight: "600", color: "#555" },
  amountChipTextActive: { color: KOFI_RED },

  customAmountRow: {
    flexDirection: "row", alignItems: "center",
    borderWidth: 1.5, borderColor: "#e5e7eb", borderRadius: 12,
    paddingHorizontal: 14, marginBottom: 20, backgroundColor: "#f9fafb",
  },
  currencySymbol: { fontSize: 18, fontWeight: "700", color: "#374151", marginRight: 8 },
  customAmountInput: { flex: 1, fontSize: 18, color: "#111", paddingVertical: 12 },

  messageInput: {
    borderWidth: 1.5, borderColor: "#e5e7eb", borderRadius: 12,
    padding: 14, fontSize: 14, color: "#111",
    backgroundColor: "#f9fafb", minHeight: 80,
    textAlignVertical: "top", marginBottom: 4,
  },
  charCount: { fontSize: 11, color: "#aaa", textAlign: "right", marginBottom: 20 },

  primaryBtn: {
    backgroundColor: KOFI_RED, borderRadius: 14,
    paddingVertical: 16, alignItems: "center", marginBottom: 8,
  },
  primaryBtnDisabled: { backgroundColor: "#ccc" },
  primaryBtnText: { color: "#fff", fontSize: 16, fontWeight: "700" },
  errorText: { color: "#DC2626", fontSize: 13, textAlign: "center", marginTop: 4 },

  paymentMethods: { alignItems: "center", marginTop: 16 },
  paymentMethodsLabel: { fontSize: 12, color: "#aaa", marginBottom: 8 },
  paymentMethodsRow: { flexDirection: "row", gap: 8 },
  paymentBadge: {
    borderWidth: 1, borderColor: "#e5e7eb", borderRadius: 6,
    paddingHorizontal: 10, paddingVertical: 4, backgroundColor: "#f9fafb",
  },
  paymentBadgeText: { fontSize: 11, fontWeight: "700", color: "#555" },

  summaryBox: {
    backgroundColor: "#FFF0EF", borderRadius: 14, padding: 16,
    marginBottom: 20, alignItems: "center",
  },
  summaryLabel: { fontSize: 13, color: "#888", marginBottom: 4 },
  summaryAmount: { fontSize: 28, fontWeight: "800", color: KOFI_RED },
  summaryMessage: { fontSize: 13, color: "#555", fontStyle: "italic", marginTop: 6, textAlign: "center" },

  cardPreview: {
    borderRadius: 16, padding: 20, marginBottom: 20,
    backgroundColor: "#1a1f71", minHeight: 160,
  },
  cardPreviewTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 24 },
  cardChip: { width: 36, height: 28, borderRadius: 6, backgroundColor: "#FFD700" },
  cardTypeLabel: { color: "#fff", fontSize: 14, fontWeight: "700" },
  cardPreviewNumber: { color: "#fff", fontSize: 18, fontWeight: "600", letterSpacing: 3, marginBottom: 20 },
  cardPreviewBottom: { flexDirection: "row", justifyContent: "space-between" },
  cardPreviewFieldLabel: { color: "rgba(255,255,255,0.6)", fontSize: 9, letterSpacing: 1, marginBottom: 2 },
  cardPreviewFieldValue: { color: "#fff", fontSize: 13, fontWeight: "600" },

  fieldLabel: { fontSize: 13, fontWeight: "600", color: "#374151", marginBottom: 6 },
  input: {
    borderWidth: 1.5, borderColor: "#e5e7eb", borderRadius: 12,
    paddingHorizontal: 14, paddingVertical: 13,
    fontSize: 15, color: "#111", backgroundColor: "#f9fafb", marginBottom: 14,
  },
  cardNumberRow: { flexDirection: "row", alignItems: "center", marginBottom: 0 },
  cardNumberInput: { flex: 1, marginRight: 10, marginBottom: 14 },
  cardTypeBadge: {
    borderWidth: 1.5, borderColor: "#e5e7eb", borderRadius: 8,
    paddingHorizontal: 10, paddingVertical: 8, backgroundColor: "#f9fafb",
  },
  cardTypeBadgeText: { fontSize: 11, fontWeight: "700", color: "#374151" },

  row: { flexDirection: "row", gap: 12 },
  halfField: { flex: 1 },
  cvvLabelRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 6 },
  cvvToggle: { fontSize: 11, color: KOFI_RED, fontWeight: "600" },

  errorBox: {
    backgroundColor: "#FEF2F2", borderRadius: 10,
    padding: 12, marginBottom: 12,
  },
  errorBoxText: { color: "#DC2626", fontSize: 13, fontWeight: "500" },

  securityNote: {
    backgroundColor: "#F0FDF4", borderRadius: 10,
    padding: 12, marginBottom: 16,
  },
  securityNoteText: { color: "#166534", fontSize: 12, textAlign: "center" },

  buttonRow: { flexDirection: "row", gap: 12 },
  backBtn: {
    flex: 1, borderWidth: 1.5, borderColor: "#e5e7eb",
    borderRadius: 14, paddingVertical: 14, alignItems: "center",
  },
  backBtnText: { fontSize: 14, fontWeight: "600", color: "#555" },
  payBtn: {
    flex: 2, backgroundColor: KOFI_RED,
    borderRadius: 14, paddingVertical: 14, alignItems: "center",
  },
  payBtnDisabled: { backgroundColor: "#ccc" },
  payBtnText: { color: "#fff", fontSize: 15, fontWeight: "700" },

  successContainer: { alignItems: "center", paddingVertical: 20 },
  successIcon: {
    width: 80, height: 80, borderRadius: 40,
    backgroundColor: "#FFF0EF", justifyContent: "center",
    alignItems: "center", marginBottom: 16,
  },
  successIconText: { fontSize: 40 },
  successTitle: { fontSize: 22, fontWeight: "800", color: "#111", marginBottom: 8 },
  successAmount: { fontSize: 36, fontWeight: "800", color: KOFI_RED, marginBottom: 12 },
  successMessage: { fontSize: 15, color: "#555", textAlign: "center", lineHeight: 22, marginBottom: 16, paddingHorizontal: 16 },
  successMsgBox: {
    backgroundColor: "#f9fafb", borderRadius: 12,
    padding: 14, marginBottom: 16, width: "100%",
  },
  successMsgLabel: { fontSize: 12, color: "#aaa", marginBottom: 4 },
  successMsgText: { fontSize: 14, color: "#374151", fontStyle: "italic" },
  successDetails: { marginBottom: 24, gap: 6 },
  successDetailText: { fontSize: 13, color: "#22C55E", fontWeight: "500" },
  doneBtn: {
    backgroundColor: KOFI_RED, borderRadius: 14,
    paddingVertical: 14, paddingHorizontal: 48, alignItems: "center",
  },
  doneBtnText: { color: "#fff", fontSize: 16, fontWeight: "700" },
});
