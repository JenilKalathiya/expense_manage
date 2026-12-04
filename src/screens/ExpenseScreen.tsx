import { useMemo, useState } from "react";
import { StatusBar } from "expo-status-bar";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import {
  Search,
  Plus,
  Utensils,
  CarFront,
  ShoppingBag,
  ReceiptText,
  HeartPulse,
  House,
  GraduationCap,
  CircleEllipsis,
  BriefcaseBusiness,
} from "lucide-react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors } from "../constants/theme";
import { formatCurrency, type Transaction } from "../data/transactions";
import AddTransactionScreen from "./AddTransactionScreen";

const categoryStyle: Record<
  string,
  { icon: typeof Utensils; tint: string; ink: string }
> = {
  Food: { icon: Utensils, tint: "#FFF4DD", ink: "#D79500" },
  Transport: { icon: CarFront, tint: "#EAF0FF", ink: colors.blue },
  Shopping: { icon: ShoppingBag, tint: "#FCEAF3", ink: "#C4477C" },
  Bills: { icon: ReceiptText, tint: "#EBEDFF", ink: colors.blueDark },
  Health: { icon: HeartPulse, tint: "#E5F8EF", ink: colors.green },
  Home: { icon: House, tint: "#FFF4DD", ink: "#D79500" },
  Housing: { icon: House, tint: "#FFF4DD", ink: "#D79500" },
  Education: { icon: GraduationCap, tint: "#EAF0FF", ink: colors.blue },
  Other: { icon: CircleEllipsis, tint: "#EEF1F8", ink: colors.muted },
  Salary: { icon: BriefcaseBusiness, tint: "#E5F8EF", ink: colors.green },
  Freelance: { icon: BriefcaseBusiness, tint: "#E5F8EF", ink: colors.green },
  Investment: { icon: BriefcaseBusiness, tint: "#E5F8EF", ink: colors.green },
  Personal: { icon: CircleEllipsis, tint: "#EEF1F8", ink: colors.muted },
};

type Props = {
  transactions: Transaction[];
  onAdd: (transaction: Transaction) => void;
};

export default function ExpenseScreen({ transactions, onAdd }: Props) {
  const insets = useSafeAreaInsets();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("All");
  const [adding, setAdding] = useState(false);
  const filters = useMemo(
    () => Array.from(new Set([
      "All",
      "Income",
      "Expense",
      "Other",
      ...Array.from(new Set(transactions.map((item) => item.category))).sort(
        (a, b) => a.localeCompare(b),
      ),
    ])),
    [transactions],
  );
  const visibleTransactions = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return transactions.filter((item) => {
      const matchesFilter =
        filter === "All" || item.kind === filter || item.category === filter;
      const matchesQuery =
        !normalizedQuery ||
        `${item.title} ${item.category} ${item.date}`
          .toLowerCase()
          .includes(normalizedQuery);
      return matchesFilter && matchesQuery;
    });
  }, [filter, query, transactions]);
  const groupedTransactions = useMemo(() => {
    const groups = new Map<string, Transaction[]>();
    visibleTransactions.forEach((item) => {
      const group = groups.get(item.date) ?? [];
      group.push(item);
      groups.set(item.date, group);
    });
    return Array.from(groups.entries());
  }, [visibleTransactions]);

  if (adding) {
    return (
      <AddTransactionScreen
        onBack={() => setAdding(false)}
        onSave={(transaction) => {
          onAdd(transaction);
          setAdding(false);
        }}
      />
    );
  }

  return (
    <View style={styles.root}>
      <StatusBar style="dark" />
      <View style={[styles.header, { paddingTop: insets.top + 16 }]}>
        <View>
          <Text style={styles.title}>Transactions</Text>
          <Text style={styles.subtitle}>
            Every earning and expense, all in one place.
          </Text>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Add transaction"
          onPress={() => setAdding(true)}
          style={styles.addButton}
        >
          <Plus size={23} color={colors.white} strokeWidth={2.5} />
        </Pressable>
      </View>

      <View style={styles.searchBox}>
        <Search size={17} color={colors.muted} />
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Search transactions..."
          placeholderTextColor={colors.muted}
          style={styles.searchInput}
          returnKeyType="search"
        />
      </View>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.filterScroll}
        contentContainerStyle={styles.filters}
      >
        {filters.map((item) => (
          <Pressable
            key={item}
            onPress={() => setFilter(item)}
            style={[
              styles.filterButton,
              filter === item && styles.activeFilter,
            ]}
          >
            <Text
              style={[
                styles.filterText,
                filter === item && styles.activeFilterText,
              ]}
            >
              {item}
            </Text>
          </Pressable>
        ))}
      </ScrollView>

      <ScrollView
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
      >
        {groupedTransactions.length ? (
          groupedTransactions.map(([date, items]) => (
            <View key={date} style={styles.dateGroup}>
              <Text style={styles.dateHeading}>{date.toUpperCase()}</Text>
              <View style={styles.groupItems}>
                {items.map((item) => (
                  <TransactionItem key={item.id} item={item} />
                ))}
              </View>
            </View>
          ))
        ) : (
          <View style={styles.emptyState}>
            <Text style={styles.emptyTitle}>No transactions found</Text>
            <Text style={styles.emptyHint}>Try another search or filter.</Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

function TransactionItem({ item }: { item: Transaction }) {
  const isIncome = item.kind === "Income";
  const appearance = categoryStyle[item.category] ?? categoryStyle.Other;
  const Icon = appearance.icon;
  return (
    <View style={styles.transactionRow}>
      <View style={[styles.categoryIcon, { backgroundColor: appearance.tint }]}>
        <Icon size={18} color={appearance.ink} strokeWidth={2.1} />
      </View>
      <View style={styles.transactionInfo}>
        <Text numberOfLines={1} style={styles.transactionTitle}>
          {item.title}
        </Text>
        <Text style={styles.transactionMeta}>
          {item.date} · {item.category}
        </Text>
      </View>
      <Text
        style={[
          styles.amount,
          { color: isIncome ? colors.green : colors.text },
        ]}
      >
        {isIncome ? "+" : "−"}
        {formatCurrency(item.amount)}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.canvas },
  header: {
    paddingHorizontal: 20,
    paddingBottom: 17,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  title: { color: colors.text, fontSize: 25, fontWeight: "800" },
  subtitle: { color: colors.muted, fontSize: 11, marginTop: 5 },
  addButton: {
    width: 44,
    height: 44,
    borderRadius: 15,
    backgroundColor: colors.blue,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: colors.blue,
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 3,
  },
  searchBox: {
    minHeight: 44,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 14,
    paddingHorizontal: 13,
    marginHorizontal: 20,
  },
  searchInput: {
    flex: 1,
    color: colors.text,
    fontSize: 12,
    paddingVertical: 10,
  },
  filterScroll: { height: 54, flexGrow: 0, marginBottom: 14, marginTop: 14 },
  filters: { height: 38, alignItems: "center", paddingHorizontal: 20, gap: 8 },
  filterButton: {
    minWidth: 44,
    height: 36,
    flexShrink: 0,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    paddingHorizontal: 13,
    justifyContent: "center",
    alignItems: "center",
  },
  activeFilter: { backgroundColor: colors.blue, borderColor: colors.blue },
  filterText: {
    color: colors.muted,
    fontSize: 10,
    lineHeight: 14,
    includeFontPadding: false,
    fontWeight: "700",
    textAlign: "center",
  },
  activeFilterText: { color: colors.white },
  listContent: { paddingHorizontal: 20, paddingBottom: 28, gap: 10 },
  dateGroup: { gap: 8 },
  dateHeading: {
    color: colors.muted,
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 0.5,
    marginLeft: 2,
  },
  groupItems: { gap: 9 },
  transactionRow: {
    flexDirection: "row",
    alignItems: "center",
    minHeight: 72,
    padding: 12,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 17,
  },
  categoryIcon: {
    width: 42,
    height: 42,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 11,
  },
  transactionInfo: { flex: 1, minWidth: 0 },
  transactionTitle: { color: colors.text, fontSize: 12, fontWeight: "800" },
  transactionMeta: { color: colors.muted, fontSize: 9, marginTop: 5 },
  amount: {
    color: colors.text,
    fontSize: 11,
    fontWeight: "800",
    marginLeft: 6,
  },
  emptyState: { paddingVertical: 42, alignItems: "center" },
  emptyTitle: { color: colors.text, fontSize: 14, fontWeight: "800" },
  emptyHint: { color: colors.muted, fontSize: 11, marginTop: 6 },
});
