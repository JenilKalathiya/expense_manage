import { useMemo, useState } from "react";
import { StatusBar } from "expo-status-bar";
import {
  Image,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import Svg, { Circle } from "react-native-svg";
import {
  ArrowDownLeft,
  ArrowUpRight,
  BriefcaseBusiness,
  ChartNoAxesCombined,
  CircleArrowDown,
  CircleArrowUp,
  CircleDollarSign,
  CarFront,
  CircleEllipsis,
  GraduationCap,
  Gift,
  HeartPulse,
  House,
  Landmark,
  Laptop,
  ReceiptText,
  ShoppingBag,
  TrendingUp,
  Utensils,
  Wallet,
  type LucideIcon,
} from "lucide-react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { appIcon, colors } from "../constants/theme";
import { formatCurrency, type Transaction } from "../data/transactions";
import { useToast } from "../components/AuthComponents";
import {
  exportPeriodLabel,
  exportTransactions,
  filterTransactionsByPeriod,
  type ExportFormat,
  type ExportPeriod,
} from "../utils/exportTransactions";

const spendingColors = [colors.green, colors.gold, "#D6508A", colors.blue];
type SpendingPeriod = "Week" | "Month" | "Year";
const categoryIcons: Record<string, LucideIcon> = {
  Food: Utensils,
  Transport: CarFront,
  Shopping: ShoppingBag,
  Bills: ReceiptText,
  Entertainment: CircleEllipsis,
  Health: HeartPulse,
  Home: House,
  Housing: House,
  Education: GraduationCap,
  Salary: Wallet,
  Business: BriefcaseBusiness,
  Freelance: Laptop,
  Investments: ChartNoAxesCombined,
  Investment: ChartNoAxesCombined,
  Rental: House,
  Gifts: Gift,
  Interest: Landmark,
  Other: CircleEllipsis,
  Personal: CircleEllipsis,
};
const monthIndexes: Record<string, number> = {
  Jan: 0,
  Feb: 1,
  Mar: 2,
  Apr: 3,
  May: 4,
  Jun: 5,
  Jul: 6,
  Aug: 7,
  Sep: 8,
  Oct: 9,
  Nov: 10,
  Dec: 11,
};

function parseTransactionDate(value: unknown) {
  if (typeof value === "number" || value instanceof Date) {
    const parsed = value instanceof Date ? new Date(value.getTime()) : new Date(value);
    return Number.isFinite(parsed.getTime()) ? parsed : null;
  }
  if (typeof value !== "string" || !value.trim()) return null;
  const match = /^(\d{1,2})\s+([A-Za-z]{3})\s+(\d{4})$/.exec(value.trim());
  const month = match?.[2]
    ? `${match[2][0].toUpperCase()}${match[2].slice(1).toLowerCase()}`
    : undefined;
  if (match && month && monthIndexes[month] !== undefined) {
    return new Date(Number(match[3]), monthIndexes[month], Number(match[1]));
  }
  const parsed = new Date(value);
  return Number.isFinite(parsed.getTime()) ? parsed : null;
}

export default function HomeScreen({
  transactions: transactionList,
  onViewAll,
}: {
  transactions: Transaction[];
  onViewAll: () => void;
}) {
  const insets = useSafeAreaInsets();
  const showToast = useToast();
  const [exportPeriodVisible, setExportPeriodVisible] = useState(false);
  const [exportFormat, setExportFormat] = useState<ExportFormat | null>(null);
  const [currentMonthLabel] = useState(() =>
    new Date().toLocaleDateString("en-US", { month: "long", year: "numeric" }),
  );
  const [period, setPeriod] = useState<SpendingPeriod>("Week");
  const [chartKind, setChartKind] = useState<"Expense" | "Income">("Expense");
  const income = transactionList
    .filter((item) => item.kind === "Income")
    .reduce((sum, item) => sum + item.amount, 0);
  const expense = transactionList
    .filter((item) => item.kind === "Expense")
    .reduce((sum, item) => sum + item.amount, 0);
  const chartCategories = useMemo(() => {
    const datedTransactions = transactionList
      .map((item) => ({ item, date: parseTransactionDate(item.date) }))
      .filter((entry): entry is { item: Transaction; date: Date } => entry.date !== null);
    const timestamps = datedTransactions
      .map(({ date }) => date.getTime())
      .filter((value): value is number => value !== undefined);
    if (!timestamps.length) return [];

    const latestDate = new Date(Math.max(...timestamps));
    const start = new Date(latestDate.getFullYear(), latestDate.getMonth(), latestDate.getDate());
    let end: Date;
    if (period === "Year") {
      start.setMonth(0, 1);
      end = new Date(start.getFullYear() + 1, 0, 1);
    } else if (period === "Month") {
      start.setDate(1);
      end = new Date(start.getFullYear(), start.getMonth() + 1, 1);
    } else {
      start.setDate(start.getDate() - ((start.getDay() + 6) % 7));
      end = new Date(start);
      end.setDate(end.getDate() + 7);
    }

    const matching = datedTransactions
      .filter(({ date }) => date >= start && date < end)
      .map(({ item }) => item)
      .filter((item) => item.kind === chartKind);
    const totals = new Map<string, number>();
    matching.forEach((item) =>
      totals.set(item.category, (totals.get(item.category) ?? 0) + item.amount),
    );
    return Array.from(totals, ([label, value]) => ({
      label,
      value,
    })).sort((a, b) => b.value - a.value);
  }, [chartKind, period, transactionList]);
  const periodTotal = chartCategories.reduce(
    (sum, item) => sum + item.value,
    0,
  );

  const chooseExportPeriod = async (exportPeriod: ExportPeriod) => {
    setExportPeriodVisible(false);
    if (!exportFormat) return;
    const filteredTransactions = filterTransactionsByPeriod(transactionList, exportPeriod);
    if (!filteredTransactions.length) {
      showToast(`No transactions found for ${exportPeriodLabel[exportPeriod].toLowerCase()}.`, "error");
      return;
    }
    try {
      await exportTransactions(exportFormat, filteredTransactions, exportPeriodLabel[exportPeriod]);
      showToast("Your report is ready to share or save.", "success");
    } catch (error) {
      const message = error instanceof Error ? error.message : "Could not create this report. Please try again.";
      showToast(message, "error");
    }
  };

  return (
    <View style={styles.root}>
      <StatusBar style="dark" />
      <View style={[styles.header, { paddingTop: insets.top + 18 }]}>
        <View style={styles.brand}>
          <Image source={appIcon} style={styles.logo} />
          <View>
            <Text style={styles.title}>Dashboard</Text>
            <Text style={styles.headerSubtitle}>{currentMonthLabel}</Text>
          </View>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.balanceCard}>
          <Text style={styles.cardLabel}>TOTAL BALANCE</Text>
          <Text style={styles.balance}>{formatCurrency(income - expense)}</Text>
          <View style={styles.cardFoot}>
            <Text style={styles.balanceNote}>
              Income and expenses this month
            </Text>
            <TrendingUp size={22} color="#82F1B0" strokeWidth={2.5} />
          </View>
        </View>

        <View style={styles.summaryRow}>
          <SummaryCard
            label="Income"
            value={income}
            icon={CircleArrowDown}
            tone="green"
          />
          <SummaryCard
            label="Expenses"
            value={expense}
            icon={CircleArrowUp}
            tone="gold"
          />
        </View>
        <View style={styles.periodRow}>
          {(["Week", "Month", "Year"] as const).map((option) => (
            <Pressable
              key={option}
              onPress={() => setPeriod(option)}
              style={[
                styles.periodButton,
                period === option && styles.periodButtonActive,
              ]}
            >
              <Text
                style={[
                  styles.periodText,
                  period === option && styles.periodTextActive,
                ]}
              >
                {option}
              </Text>
            </Pressable>
          ))}
        </View>
        <View style={styles.chartCard}>
          <View style={styles.chartTypeRow}>
            {(["Expense", "Income"] as const).map((option) => (
              <Pressable
                key={option}
                onPress={() => setChartKind(option)}
                style={[styles.chartTypeButton, chartKind === option && styles.chartTypeButtonActive]}
              >
                <Text style={[styles.chartTypeText, chartKind === option && styles.chartTypeTextActive]}>{option}</Text>
              </Pressable>
            ))}
          </View>
          <View style={styles.chartHeading}>
            <Text style={styles.chartTitle}>
              {period === "Week" ? "Weekly" : period === "Year" ? "Yearly" : "Monthly"}{" "}
              {chartKind === "Income" ? "income" : "spending"}
            </Text>
          </View>
          <SpendingDonut categories={chartCategories} total={periodTotal} />
          <View style={styles.spendingLegend}>
            {chartCategories.map((item, index) => (
              <View key={item.label} style={styles.spendingLegendItem}>
                <View
                  style={[
                    styles.legendDot,
                    {
                      backgroundColor:
                        spendingColors[index % spendingColors.length],
                    },
                  ]}
                />
                <Text numberOfLines={1} style={styles.legendText}>
                  {item.label}
                </Text>
              </View>
            ))}
          </View>
        </View>

        <View style={styles.sectionHead}>
          <View>
            <Text style={styles.sectionTitle}>
              {chartKind === "Income" ? "Income categories" : "Spending categories"}
            </Text>
            <Text style={styles.sectionSub}>
              Category breakdown for this {period.toLowerCase()}
            </Text>
          </View>
         
        </View>
        <View style={styles.categorySpendCard}>
          {chartCategories.length ? chartCategories.map((item, index) => {
            const percentage = periodTotal > 0 ? Math.round((item.value / periodTotal) * 100) : 0;
            const CategoryIcon = item.label === "Other" && chartKind === "Income"
              ? CircleDollarSign
              : categoryIcons[item.label] ?? CircleEllipsis;
            const color = spendingColors[index % spendingColors.length];
            return (
              <View key={item.label} style={styles.categorySpendRow}>
                <View style={styles.categorySpendTop}>
                  <View style={[styles.categorySpendIcon, { backgroundColor: `${color}18` }]}>
                    <CategoryIcon size={16} color={color} strokeWidth={2.1} />
                  </View>
                  <View style={styles.categorySpendInfo}>
                    <Text style={styles.categorySpendName} numberOfLines={1}>
                      {item.label === "Food" ? "Food & Dining" : item.label}
                    </Text>
                    <Text style={styles.categorySpendShare}>{percentage}% OF {chartKind === "Income" ? "INCOME" : "SPENDING"}</Text>
                  </View>
                  <Text style={styles.categorySpendAmount}>{formatCurrency(item.value)}</Text>
                </View>
                <View style={styles.categorySpendTrack}>
                  <View style={[styles.categorySpendFill, { width: `${percentage}%`, backgroundColor: color }]} />
                </View>
              </View>
            );
          }) : (
            <Text style={styles.noCategoryData}>No {chartKind.toLowerCase()} for this period yet.</Text>
          )}
        </View>

        <Text style={styles.exportSectionTitle}>Export report</Text>
        <View style={styles.exportCard}>
          <Text style={styles.exportHint}>
            Choose a format and period to export transactions from your account.
          </Text>
          <View style={styles.exportButtons}>
            <ExportButton
              label="PDF"
              detail="Print-ready"
              onPress={() => { setExportFormat("pdf"); setExportPeriodVisible(true); }}
            />
            <ExportButton
              label="CSV"
              detail="CSV data"
              onPress={() => { setExportFormat("csv"); setExportPeriodVisible(true); }}
            />
            <ExportButton
              label="XLS"
              detail="Excel sheet"
              onPress={() => { setExportFormat("xls"); setExportPeriodVisible(true); }}
            />
          </View>
        </View>
      </ScrollView>

      <Modal
        transparent
        visible={exportPeriodVisible}
        animationType="slide"
        onRequestClose={() => setExportPeriodVisible(false)}
      >
        <View style={[styles.periodModalOverlay, { paddingBottom: insets.bottom }]}>
          <Pressable style={StyleSheet.absoluteFill} onPress={() => setExportPeriodVisible(false)} />
          <View style={styles.periodSheet}>
            <View style={styles.periodSheetHandle} />
            <Text style={styles.periodSheetTitle}>Choose report period</Text>
            <Text style={styles.periodSheetSubtitle}>Select which transactions to include.</Text>
            {([
              ["weekly", "Weekly", "This week, Monday through Sunday"],
              ["monthly", "Monthly", "This calendar month"],
              ["yearly", "Yearly", "This calendar year"],
              ["all", "All transactions", "Every transaction in your account"],
            ] as const).map(([value, title, subtitle]) => (
              <Pressable
                key={value}
                onPress={() => void chooseExportPeriod(value)}
                style={({ pressed }) => [styles.periodOption, pressed && styles.periodOptionPressed]}
              >
                <View style={styles.periodOptionText}>
                  <Text style={styles.periodOptionTitle}>{title}</Text>
                  <Text style={styles.periodOptionSubtitle}>{subtitle}</Text>
                </View>
                <Text style={styles.periodOptionChevron}>›</Text>
              </Pressable>
            ))}
          </View>
        </View>
      </Modal>
    </View>
  );
}

function ExportButton({
  label,
  detail,
  onPress,
}: {
  label: string;
  detail: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => [
        styles.exportButton,
        pressed && { opacity: 0.7 },
      ]}
    >
      <Text style={styles.exportLabel}>{label}</Text>
      <Text style={styles.exportDetail}>{detail}</Text>
    </Pressable>
  );
}

function SpendingDonut({
  categories,
  total,
}: {
  categories: { label: string; value: number }[];
  total: number;
}) {
  const size = 174;
  const strokeWidth = 15;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const gap = categories.length ? 4 : 0;
  const available = Math.max(0, circumference - gap * categories.length);
  let offset = 0;

  return (
    <View style={styles.donutWrap}>
      <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={colors.border}
          strokeWidth={strokeWidth}
        />
        {total > 0 &&
          categories.map((item, index) => {
            const length = (item.value / total) * available;
            const segment = (
              <Circle
                key={item.label}
                cx={size / 2}
                cy={size / 2}
                r={radius}
                fill="none"
                stroke={spendingColors[index % spendingColors.length]}
                strokeWidth={strokeWidth}
                strokeDasharray={[length, circumference - length]}
                strokeDashoffset={-offset}
                transform={`rotate(-90 ${size / 2} ${size / 2})`}
              />
            );
            offset += length + gap;
            return segment;
          })}
      </Svg>
      <View style={styles.donutCenter}>
        <Text style={styles.donutAmount} numberOfLines={1} adjustsFontSizeToFit>
          {formatCurrency(total)}
        </Text>
        <Text style={styles.donutCaption}>SPENT</Text>
      </View>
    </View>
  );
}

function SummaryCard({
  label,
  value,
  icon: Icon,
  tone,
}: {
  label: string;
  value: number;
  icon: LucideIcon;
  tone: "green" | "gold";
}) {
  return (
    <View style={styles.summaryCard}>
      <View style={styles.summaryTop}>
        <View
          style={[
            styles.summaryIcon,
            { backgroundColor: tone === "green" ? "#E5F8EF" : "#FFF5D9" },
          ]}
        >
          <Icon
            size={18}
            color={tone === "green" ? colors.green : "#D79500"}
            strokeWidth={2.2}
          />
        </View>
        <Text style={styles.summaryLabel}>{label}</Text>
      </View>
      <Text style={styles.summaryValue}>{formatCurrency(value)}</Text>
      <Text style={styles.summaryCaption}>This month</Text>
    </View>
  );
}

export function TableHeader() {
  return (
    <View style={styles.tableHeader}>
      <Text style={[styles.columnHeader, { flex: 1.6 }]}>DETAIL</Text>
      <Text style={styles.columnHeader}>DATE</Text>
      <Text style={[styles.columnHeader, { textAlign: "right" }]}>AMOUNT</Text>
    </View>
  );
}

export function TransactionRow({
  item,
}: {
  item: Transaction;
}) {
  const isIncome = item.kind === "Income";
  const Icon = isIncome ? ArrowDownLeft : ArrowUpRight;
  return (
    <View style={styles.transactionRow}>
      <View
        style={[
          styles.transactionMark,
          { backgroundColor: isIncome ? "#E5F8EF" : "#FFF5D9" },
        ]}
      >
        <Icon
          size={15}
          color={isIncome ? colors.green : "#D79500"}
          strokeWidth={2.2}
        />
      </View>
      <View style={styles.transactionName}>
        <Text numberOfLines={1} style={styles.rowTitle}>
          {item.title}
        </Text>
        <Text style={styles.rowCategory}>{item.category}</Text>
      </View>
      <Text style={styles.rowDate}>{item.date.split(" ")[0]}</Text>
      <Text
        style={[
          styles.rowAmount,
          { color: isIncome ? colors.green : colors.text },
        ]}
      >
        {isIncome ? "+" : "−"}
        {formatCurrency(item.amount)}
      </Text>
    </View>
  );
}
export function Legend({ color, label }: { color: string; label: string }) {
  return (
    <View style={styles.legendItem}>
      <View style={[styles.legendDot, { backgroundColor: color }]} />
      <Text style={styles.legendText}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.canvas },
  content: { paddingHorizontal: 20, paddingBottom: 20 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 20,
    paddingHorizontal: 20,
  },
  brand: { flexDirection: "row", alignItems: "center" },
  logo: { width: 46, height: 46, borderRadius: 14, marginRight: 11 },
  title: { color: colors.text, fontSize: 23, fontWeight: "800" },
  headerSubtitle: { color: colors.muted, fontSize: 11, fontWeight: "600", marginTop: 2 },
  balanceCard: {
    backgroundColor: colors.blueDark,
    padding: 22,
    borderRadius: 23,
    overflow: "hidden",
  },
  cardLabel: {
    color: "#C8D5FF",
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 1.2,
  },
  balance: {
    color: colors.white,
    fontSize: 34,
    fontWeight: "800",
    marginTop: 9,
  },
  cardFoot: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 7,
  },
  balanceNote: { color: "#C8D5FF", fontSize: 11 },
  summaryRow: { flexDirection: "row", gap: 12, marginTop: 13 },
  summaryCard: {
    flex: 1,
    backgroundColor: colors.white,
    borderRadius: 18,
    padding: 15,
    borderColor: colors.border,
    borderWidth: 1,
  },
  summaryTop: { flexDirection: "row", alignItems: "center", gap: 8 },
  summaryIcon: {
    width: 30,
    height: 30,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
  },
  summaryLabel: { color: colors.muted, fontSize: 12, fontWeight: "700" },
  summaryValue: {
    color: colors.text,
    fontSize: 18,
    fontWeight: "800",
    marginTop: 11,
  },
  summaryCaption: { color: colors.muted, fontSize: 10, marginTop: 4 },
  sectionHead: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 24,
    marginBottom: 12,
  },
  sectionTitle: { color: colors.text, fontSize: 17, fontWeight: "800" },
  sectionSub: { color: colors.muted, fontSize: 10, marginTop: 3 },
  chartCard: {
    backgroundColor: colors.white,
    borderRadius: 18,
    padding: 15,
    borderColor: colors.border,
    borderWidth: 1,
  },
  periodRow: { flexDirection: "row", gap: 10, marginVertical: 14 },
  periodButton: {
    paddingHorizontal: 15,
    paddingVertical: 7,
    borderRadius: 15,
    backgroundColor: colors.white,
  },
  periodButtonActive: { backgroundColor: colors.blue },
  periodText: { color: colors.muted, fontSize: 13, fontWeight: "500" },
  periodTextActive: { color: colors.white },
  chartTypeRow: { flexDirection: "row", gap: 7, marginBottom: 13 },
  chartTypeButton: { minWidth: 62, alignItems: "center", paddingHorizontal: 12, paddingVertical: 7, borderRadius: 11, backgroundColor: colors.canvas },
  chartTypeButtonActive: { backgroundColor: colors.blue },
  chartTypeText: { color: colors.muted, fontSize: 9, fontWeight: "700" },
  chartTypeTextActive: { color: colors.white },
  chartHeading: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  chartTitle: { color: colors.text, fontSize: 14, fontWeight: "800" },
  donutWrap: {
    alignSelf: "center",
    width: 174,
    height: 174,
    alignItems: "center",
    justifyContent: "center",
    marginVertical: 2,
  },
  donutCenter: {
    position: "absolute",
    width: 105,
    alignItems: "center",
    justifyContent: "center",
  },
  donutAmount: {
    maxWidth: "100%",
    color: colors.text,
    fontSize: 15,
    fontWeight: "900",
  },
  donutCaption: {
    color: colors.muted,
    fontSize: 7,
    fontWeight: "800",
    letterSpacing: 0.6,
    marginTop: 3,
  },
  spendingLegend: {
    flexDirection: "row",
    flexWrap: "wrap",
    columnGap: 14,
    rowGap: 9,
    marginTop: 25,
  },
  spendingLegendItem: {
    width: "46%",
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  legendItem: { flexDirection: "row", alignItems: "center", gap: 6 },
  legendDot: { width: 7, height: 7, borderRadius: 4 },
  legendText: { color: colors.muted, fontSize: 10, fontWeight: "600" },
  categorySpendCard: {
    backgroundColor: colors.white,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: 18,
    paddingHorizontal: 14,
  },
  categorySpendRow: {
    paddingVertical: 13,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  categorySpendTop: { flexDirection: "row", alignItems: "center" },
  categorySpendIcon: {
    width: 34,
    height: 34,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 10,
  },
  categorySpendInfo: { flex: 1, minWidth: 0 },
  categorySpendName: { color: colors.text, fontSize: 11, fontWeight: "800" },
  categorySpendShare: { color: colors.muted, fontSize: 7, fontWeight: "700", marginTop: 3, letterSpacing: 0.2 },
  categorySpendAmount: { color: colors.text, fontSize: 10, fontWeight: "800", marginLeft: 8 },
  categorySpendTrack: { height: 6, backgroundColor: colors.canvas, borderRadius: 5, overflow: "hidden", marginTop: 10 },
  categorySpendFill: { height: "100%", borderRadius: 5 },
  noCategoryData: { color: colors.muted, textAlign: "center", fontSize: 11, paddingVertical: 26 },
  tableCard: {
    backgroundColor: colors.white,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: 18,
    paddingHorizontal: 12,
    paddingBottom: 3,
  },
  tableHeader: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  columnHeader: {
    flex: 1,
    color: "#9AA4B5",
    fontSize: 8,
    fontWeight: "800",
    letterSpacing: 0.5,
  },
  transactionRow: {
    minHeight: 54,
    flexDirection: "row",
    alignItems: "center",
    borderBottomColor: "#F0F2F8",
    borderBottomWidth: 1,
  },
  transactionMark: {
    width: 28,
    height: 28,
    borderRadius: 9,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 8,
  },
  transactionName: { flex: 1.45 },
  rowTitle: { color: colors.text, fontSize: 10, fontWeight: "700" },
  rowCategory: { color: colors.muted, fontSize: 9, marginTop: 2 },
  rowDate: { flex: 0.72, color: colors.muted, fontSize: 9 },
  rowAmount: { flex: 1.1, textAlign: "right", fontSize: 10, fontWeight: "800" },
  exportSectionTitle: {
    color: colors.text,
    fontSize: 17,
    fontWeight: "800",
    marginTop: 22,
    marginBottom: 10,
  },
  exportCard: {
    backgroundColor: colors.white,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: 17,
    padding: 14,
  },
  exportHint: { color: colors.muted, fontSize: 10, marginBottom: 11 },
  exportButtons: { flexDirection: "row", gap: 8 },
  exportButton: {
    flex: 1,
    paddingVertical: 11,
    alignItems: "center",
    backgroundColor: "#F3F6FF",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#E0E7FF",
  },
  exportLabel: { color: colors.blue, fontWeight: "900", fontSize: 12 },
  exportDetail: { color: colors.muted, fontSize: 8, marginTop: 3 },
  periodModalOverlay: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: "rgba(16,36,94,0.28)",
  },
  periodSheet: {
    backgroundColor: colors.white,
    borderTopLeftRadius: 25,
    borderTopRightRadius: 25,
    paddingHorizontal: 22,
    paddingTop: 12,
    paddingBottom: 30,
  },
  periodSheetHandle: {
    width: 38,
    height: 4,
    borderRadius: 2,
    backgroundColor: "#D9DEEA",
    alignSelf: "center",
    marginBottom: 17,
  },
  periodSheetTitle: { color: colors.text, fontSize: 19, fontWeight: "800" },
  periodSheetSubtitle: { color: colors.muted, fontSize: 11, marginTop: 5, marginBottom: 14 },
  periodOption: {
    minHeight: 63,
    paddingHorizontal: 12,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: "#FBFCFF",
    flexDirection: "row",
    alignItems: "center",
    marginTop: 8,
  },
  periodOptionPressed: { opacity: 0.7, backgroundColor: "#F3F6FF" },
  periodOptionText: { flex: 1 },
  periodOptionTitle: { color: colors.text, fontSize: 12, fontWeight: "800" },
  periodOptionSubtitle: { color: colors.muted, fontSize: 10, marginTop: 4 },
  periodOptionChevron: { color: colors.blue, fontSize: 23, marginLeft: 10 },
});
