import { useState } from "react";
import { StatusBar } from "expo-status-bar";
import {
  ArrowLeft,
  BriefcaseBusiness,
  CalendarDays,
  CarFront,
  ChartNoAxesCombined,
  ChevronLeft,
  ChevronRight,
  CircleEllipsis,
  CircleDollarSign,
  Gift,
  GraduationCap,
  HeartPulse,
  House,
  Landmark,
  Laptop,
  PencilLine,
  ReceiptText,
  ShoppingBag,
  Utensils,
  Wallet,
  X,
} from "lucide-react-native";
import {
  Pressable,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors } from "../constants/theme";
import type { Transaction, TransactionKind } from "../data/transactions";

const expenseCategories = [
  { name: "Food", icon: Utensils },
  { name: "Transport", icon: CarFront },
  { name: "Shopping", icon: ShoppingBag },
  { name: "Bills", icon: ReceiptText },
  { name: "Entertainment", icon: CircleEllipsis },
  { name: "Health", icon: HeartPulse },
  { name: "Home", icon: House },
  { name: "Education", icon: GraduationCap },
  { name: "Other", icon: BriefcaseBusiness },
];
const incomeCategories = [
  { name: "Salary", icon: Wallet },
  { name: "Business", icon: BriefcaseBusiness },
  { name: "Freelance", icon: Laptop },
  { name: "Investments", icon: ChartNoAxesCombined },
  { name: "Rental", icon: House },
  { name: "Gifts", icon: Gift },
  { name: "Interest", icon: Landmark },
  { name: "Other", icon: CircleDollarSign },
];

type Props = { onBack: () => void; onSave: (transaction: Transaction) => void };

export default function AddTransactionScreen({ onBack, onSave }: Props) {
  const insets = useSafeAreaInsets();
  const [kind, setKind] = useState<TransactionKind>("Expense");
  const [category, setCategory] = useState("Food");
  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState("");
  const [selectedDate, setSelectedDate] = useState(() => new Date());
  const [draftDate, setDraftDate] = useState(() => new Date());
  const [displayMonth, setDisplayMonth] = useState(() => new Date());
  const [datePickerVisible, setDatePickerVisible] = useState(false);
  const categories = kind === "Income" ? incomeCategories : expenseCategories;
  const dateLabel = selectedDate.toLocaleDateString("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  });
  const monthLabel = displayMonth.toLocaleDateString("en-IN", { month: "long", year: "numeric" });
  const firstWeekday = new Date(displayMonth.getFullYear(), displayMonth.getMonth(), 1).getDay();
  const daysInMonth = new Date(displayMonth.getFullYear(), displayMonth.getMonth() + 1, 0).getDate();
  const calendarCells: (number | null)[] = [
    ...Array.from({ length: firstWeekday }, () => null),
    ...Array.from({ length: daysInMonth }, (_, index) => index + 1),
  ];
  while (calendarCells.length % 7 !== 0) calendarCells.push(null);

  const save = () => {
    const value = Number(amount.replace(/,/g, ""));
    if (!Number.isFinite(value) || value <= 0) {
      setError("Enter an amount greater than zero.");
      return;
    }
    onSave({
      id: `${Date.now()}`,
      title: description.trim() || category,
      category,
      date: `${selectedDate.getDate()} ${selectedDate.toLocaleDateString("en-IN", { month: "short" })} ${selectedDate.getFullYear()}`,
      amount: value,
      kind,
    });
  };

  return (
    <View style={styles.root}>
      <StatusBar style="dark" />
      <View style={[styles.header, { paddingTop: insets.top + 12 }]}>
        <Pressable
          onPress={onBack}
          accessibilityRole="button"
          accessibilityLabel="Go back"
          style={styles.backButton}
        >
          <ArrowLeft size={19} color={colors.text} />
        </Pressable>
        <Text style={styles.headerTitle}>Add Transaction</Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.typePicker}>
          {(["Expense", "Income"] as const).map((option) => (
            <Pressable
              key={option}
              onPress={() => {
                setKind(option);
                setCategory(option === "Income" ? "Salary" : "Food");
              }}
              style={[
                styles.typeOption,
                kind === option && styles.typeOptionActive,
              ]}
            >
              <Text
                style={[
                  styles.typeText,
                  kind === option && styles.typeTextActive,
                ]}
              >
                {option}
              </Text>
            </Pressable>
          ))}
        </View>

        <View style={styles.amountCard}>
          <Text style={styles.amountLabel}>
            {kind === "Expense" ? "AMOUNT SPENT" : "AMOUNT RECEIVED"}
          </Text>
          <View style={styles.amountEntry}>
            <Text style={styles.currency}>₹</Text>
            <TextInput
              value={amount}
              onChangeText={(text) => {
                setAmount(text.replace(/[^\d.,]/g, ""));
                setError("");
              }}
              keyboardType="decimal-pad"
              placeholder="0"
              placeholderTextColor={colors.muted}
              style={styles.amountInput}
              accessibilityLabel="Transaction amount"
            />
          </View>
        </View>

        <Text style={styles.sectionLabel}>SELECT CATEGORY</Text>
        <View style={styles.categoryGrid}>
          {categories.map(({ name, icon: Icon }) => (
            <Pressable
              key={name}
              onPress={() => setCategory(name)}
              style={styles.categoryOption}
            >
              <View
                style={[
                  styles.categoryIcon,
                  category === name && styles.categoryIconActive,
                ]}
              >
                <Icon
                  size={18}
                  color={category === name ? colors.blue : colors.muted}
                  strokeWidth={2}
                />
              </View>
              <Text
                numberOfLines={1}
                style={[
                  styles.categoryName,
                  category === name && styles.categoryNameActive,
                ]}
              >
                {name}
              </Text>
            </Pressable>
          ))}
        </View>

        <View style={styles.inputCard}>
          <PencilLine size={15} color={colors.muted} />
          <TextInput
            value={description}
            onChangeText={setDescription}
            placeholder="Add a description..."
            placeholderTextColor={colors.muted}
            style={styles.descriptionInput}
            maxLength={60}
          />
        </View>
        <Pressable
          style={styles.dateCard}
          onPress={() => {
            setDraftDate(selectedDate);
            setDisplayMonth(new Date(selectedDate.getFullYear(), selectedDate.getMonth(), 1));
            setDatePickerVisible(true);
          }}
          accessibilityRole="button"
          accessibilityLabel={`Choose transaction date, ${dateLabel}`}
        >
          <CalendarDays size={15} color={colors.muted} />
          <Text style={styles.dateText}>{dateLabel}</Text>
        </Pressable>
        {error ? <Text style={styles.errorText}>{error}</Text> : null}
        <Pressable
          onPress={save}
          style={({ pressed }) => [
            styles.saveButton,
            pressed && { opacity: 0.82 },
          ]}
          accessibilityRole="button"
        >
          <Text style={styles.saveText}>Save Transaction</Text>
        </Pressable>
      </ScrollView>
      <Modal
        visible={datePickerVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setDatePickerVisible(false)}
      >
        <View style={styles.modalBackdrop}>
          <Pressable
            style={StyleSheet.absoluteFill}
            onPress={() => setDatePickerVisible(false)}
            accessibilityLabel="Close date picker"
          />
          <View style={styles.calendarCard}>
            <View style={styles.calendarTopRow}>
              <Text style={styles.calendarTitle}>Choose date</Text>
              <Pressable
                onPress={() => setDatePickerVisible(false)}
                accessibilityRole="button"
                accessibilityLabel="Close date picker"
                style={styles.closeButton}
              >
                <X size={18} color={colors.muted} />
              </Pressable>
            </View>
            <View style={styles.monthRow}>
              <Pressable
                onPress={() => setDisplayMonth(new Date(displayMonth.getFullYear(), displayMonth.getMonth() - 1, 1))}
                style={styles.monthArrow}
                accessibilityRole="button"
                accessibilityLabel="Previous month"
              >
                <ChevronLeft size={19} color={colors.text} />
              </Pressable>
              <Text style={styles.monthTitle}>{monthLabel}</Text>
              <Pressable
                onPress={() => setDisplayMonth(new Date(displayMonth.getFullYear(), displayMonth.getMonth() + 1, 1))}
                style={styles.monthArrow}
                accessibilityRole="button"
                accessibilityLabel="Next month"
              >
                <ChevronRight size={19} color={colors.text} />
              </Pressable>
            </View>
            <View style={styles.calendarGrid}>
              {["S", "M", "T", "W", "T", "F", "S"].map((day, index) => (
                <Text key={`${day}-${index}`} style={styles.weekday}>{day}</Text>
              ))}
              {calendarCells.map((day, index) => {
                const selected = day !== null
                  && draftDate.getDate() === day
                  && draftDate.getMonth() === displayMonth.getMonth()
                  && draftDate.getFullYear() === displayMonth.getFullYear();
                if (day === null) return <View key={`empty-${index}`} style={styles.dayCell} />;
                return (
                  <Pressable
                    key={`${displayMonth.getFullYear()}-${displayMonth.getMonth()}-${day}`}
                    onPress={() => setDraftDate(new Date(displayMonth.getFullYear(), displayMonth.getMonth(), day))}
                    style={[styles.dayCell, selected && styles.selectedDay]}
                    accessibilityRole="button"
                    accessibilityLabel={`${monthLabel} ${day}`}
                    accessibilityState={{ selected }}
                  >
                    <Text style={[styles.dayText, selected && styles.selectedDayText]}>{day}</Text>
                  </Pressable>
                );
              })}
            </View>
            <View style={styles.calendarActions}>
              <Pressable onPress={() => setDatePickerVisible(false)} style={styles.cancelButton}>
                <Text style={styles.cancelText}>Cancel</Text>
              </Pressable>
              <Pressable
                onPress={() => { setSelectedDate(draftDate); setDatePickerVisible(false); }}
                style={styles.confirmButton}
              >
                <Text style={styles.confirmText}>Set date</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.canvas },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingBottom: 18,
  },
  backButton: {
    width: 38,
    height: 38,
    borderRadius: 13,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: { color: colors.text, fontSize: 16, fontWeight: "800" },
  headerSpacer: { width: 38 },
  content: { paddingHorizontal: 20, paddingBottom: 28 },
  typePicker: {
    flexDirection: "row",
    padding: 4,
    backgroundColor: "#EEF1F8",
    borderRadius: 15,
    marginBottom: 17,
  },
  typeOption: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    minHeight: 39,
    borderRadius: 12,
  },
  typeOptionActive: {
    backgroundColor: colors.blue,
    shadowColor: colors.blue,
    shadowOpacity: 0.16,
    shadowRadius: 6,
    elevation: 2,
  },
  typeText: { color: colors.muted, fontSize: 11, fontWeight: "700" },
  typeTextActive: { color: colors.white },
  amountCard: {
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 20,
    paddingVertical: 20,
    paddingHorizontal: 18,
    marginBottom: 20,
  },
  amountLabel: {
    textAlign: "center",
    color: colors.muted,
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 0.7,
  },
  amountEntry: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 2,
  },
  currency: {
    color: colors.blue,
    fontSize: 26,
    fontWeight: "800",
    marginRight: 8,
  },
  amountInput: {
    minWidth: 90,
    color: colors.text,
    fontSize: 29,
    fontWeight: "800",
    textAlign: "center",
    paddingVertical: 3,
  },
  sectionLabel: {
    color: colors.muted,
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 0.6,
    marginBottom: 11,
  },
  categoryGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    rowGap: 13,
    marginBottom: 19,
  },
  categoryOption: { width: "22%", alignItems: "center", gap: 5 },
  categoryIcon: {
    width: 43,
    height: 43,
    borderRadius: 15,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: "center",
    justifyContent: "center",
  },
  categoryIconActive: {
    backgroundColor: "#EAF0FF",
    borderColor: colors.blue,
    borderWidth: 1.5,
  },
  categoryName: { color: colors.muted, fontSize: 8, fontWeight: "700" },
  categoryNameActive: { color: colors.blue },
  inputCard: {
    minHeight: 48,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 14,
    paddingHorizontal: 13,
    marginBottom: 9,
  },
  descriptionInput: {
    flex: 1,
    color: colors.text,
    fontSize: 11,
    paddingVertical: 11,
  },
  dateCard: {
    minHeight: 46,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 14,
    paddingHorizontal: 13,
  },
  dateText: { flex: 1, color: colors.text, fontSize: 10, fontWeight: "700" },
  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(24,36,71,0.28)",
    justifyContent: "center",
    alignItems: "center",
    padding: 22,
  },
  calendarCard: {
    width: "100%",
    maxWidth: 360,
    backgroundColor: colors.white,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 19,
    shadowColor: colors.navy,
    shadowOpacity: 0.18,
    shadowRadius: 20,
    elevation: 8,
  },
  calendarTopRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  calendarTitle: { color: colors.text, fontSize: 16, fontWeight: "800" },
  closeButton: { width: 34, height: 34, alignItems: "center", justifyContent: "center", borderRadius: 12, backgroundColor: colors.canvas },
  monthRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginTop: 15, marginBottom: 12 },
  monthArrow: { width: 36, height: 36, alignItems: "center", justifyContent: "center", borderRadius: 12, backgroundColor: colors.canvas },
  monthTitle: { color: colors.text, fontSize: 13, fontWeight: "800" },
  calendarGrid: { flexDirection: "row", flexWrap: "wrap" },
  weekday: { width: "14.2857%", textAlign: "center", color: colors.muted, fontSize: 10, fontWeight: "800", paddingVertical: 8 },
  dayCell: { width: "14.2857%", height: 40, alignItems: "center", justifyContent: "center", borderRadius: 13 },
  dayText: { color: colors.text, fontSize: 12, fontWeight: "600" },
  selectedDay: { backgroundColor: colors.blue },
  selectedDayText: { color: colors.white, fontWeight: "800" },
  calendarActions: { flexDirection: "row", justifyContent: "flex-end", gap: 9, marginTop: 14 },
  cancelButton: { paddingHorizontal: 16, height: 42, alignItems: "center", justifyContent: "center", borderRadius: 13, backgroundColor: colors.canvas },
  cancelText: { color: colors.muted, fontSize: 11, fontWeight: "700" },
  confirmButton: { paddingHorizontal: 19, height: 42, alignItems: "center", justifyContent: "center", borderRadius: 13, backgroundColor: colors.blue },
  confirmText: { color: colors.white, fontSize: 11, fontWeight: "800" },
  errorText: { color: "#C44752", fontSize: 10, marginTop: 10 },
  saveButton: {
    minHeight: 48,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.blue,
    borderRadius: 14,
    marginTop: 16,
  },
  saveText: { color: colors.white, fontSize: 11, fontWeight: "800" },
});
