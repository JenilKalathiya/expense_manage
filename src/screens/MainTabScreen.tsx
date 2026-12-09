import { useEffect, useState } from "react";
import type { User } from "firebase/auth";
import { Alert, Pressable, StyleSheet, Text, View } from "react-native";
import {
  House,
  ReceiptText,
  WalletCards,
  UserRound,
  type LucideIcon,
} from "lucide-react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import AccountScreen from "./AccountScreen";
import ExpenseScreen from "./ExpenseScreen";
import HomeScreen from "./HomeScreen";
import { colors } from "../constants/theme";
import type { Transaction } from "../data/transactions";
import { addTransaction, listenToTransactions } from "../services/firebase";
import { addBudget, addBudgetTransaction, listenToBudgets, listenToBudgetTransactions, type Budget } from "../services/firebase";
import BudgetScreen from "./BudgetScreen";
import BudgetDetails from "./BudgetDetails";

type Tab = "Home" | "Expense" | "Budget" | "Account";

type MainTabScreenProps = {
  user: User;
  onSignOut: () => void;
};

const tabIcons: Record<Tab, LucideIcon> = {
  Home: House,
  Expense: ReceiptText,
  Budget: WalletCards,
  Account: UserRound,
};

export default function MainTabScreen({ user, onSignOut }: MainTabScreenProps) {
  const [activeTab, setActiveTab] = useState<Tab>("Home");
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [selectedBudget, setSelectedBudget] = useState<Budget | null>(null);
  const [budgetTransactions, setBudgetTransactions] = useState<Transaction[]>([]);
  const insets = useSafeAreaInsets();

  useEffect(
    () =>
      listenToTransactions(user.uid, setTransactions, (error) => {
        Alert.alert("Could not load transactions", error.message);
      }),
    [user.uid],
  );

  useEffect(() => listenToBudgets(user.uid, setBudgets, (error) => Alert.alert("Could not load budgets", error.message)), [user.uid]);
  useEffect(() => {
    if (!selectedBudget) return;
    return listenToBudgetTransactions(user.uid, selectedBudget.id, setBudgetTransactions, (error) => Alert.alert("Could not load budget transactions", error.message));
  }, [selectedBudget, user.uid]);

  const saveTransaction = async (transaction: Transaction) => {
    try {
      await addTransaction(user.uid, transaction);
    } catch {
      Alert.alert(
        "Could not save transaction",
        "Check your internet connection and database rules, then try again.",
      );
    }
  };

  const saveBudgetTransaction = async (transaction: Transaction) => {
    if (!selectedBudget) return;
    await addBudgetTransaction(user.uid, selectedBudget.id, transaction);
  };

  return (
    <View style={styles.root}>
      <View style={styles.content}>
        {selectedBudget ? <BudgetDetails budget={selectedBudget} transactions={budgetTransactions} onBack={() => { setBudgetTransactions([]); setSelectedBudget(null); }} onAdd={saveBudgetTransaction} /> : null}
        {!selectedBudget && activeTab === "Home" ? (
          <HomeScreen
            transactions={transactions}
            onViewAll={() => setActiveTab("Expense")}
          />
        ) : null}
        {!selectedBudget && activeTab === "Expense" ? (
          <ExpenseScreen
            transactions={transactions}
            onAdd={(transaction) => void saveTransaction(transaction)}
          />
        ) : null}
        {!selectedBudget && activeTab === "Budget" ? (
          <BudgetScreen budgets={budgets} spentByBudget={Object.fromEntries(budgets.map((budget) => [budget.id, transactions.filter((item) => item.budgetId === budget.id && item.kind === "Expense").reduce((sum, item) => sum + item.amount, 0)]))} onAdd={(budget) => { void addBudget(user.uid, budget).catch(() => Alert.alert("Could not save budget", "Check your internet connection and database rules, then try again.")); }} onOpen={(budget) => { setBudgetTransactions([]); setSelectedBudget(budget); }} />
        ) : null}
        {!selectedBudget && activeTab === "Account" ? (
          <AccountScreen user={user} onSignOut={onSignOut} />
        ) : null}
      </View>
      <View
        style={[
          styles.tabDock,
          { marginBottom: Math.max(insets.bottom + 10, 10) },
        ]}
      >
        {(["Home", "Expense", "Budget", "Account"] as const).map((tab) => {
          const selected = activeTab === tab;
          const TabIcon = tabIcons[tab];
          return (
            <Pressable
              key={tab}
              accessibilityRole="tab"
              accessibilityState={{ selected }}
              accessibilityLabel={tab}
              onPress={() => setActiveTab(tab)}
              style={styles.tabButton}
            >
              <View
                style={[styles.iconBubble, selected && styles.selectedBubble]}
              >
                <TabIcon
                  size={21}
                  strokeWidth={selected ? 2.5 : 2}
                  color={selected ? colors.blue : "#A8B0C0"}
                />
              </View>
              <Text
                style={[styles.tabLabel, selected && styles.selectedTabLabel]}
              >
                {tab}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.canvas },
  content: { flex: 1 },
  tabDock: {
    height: 66,
    marginHorizontal: 22,
    borderRadius: 20,
    backgroundColor: colors.white,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
    shadowColor: "#17234B",
    shadowOpacity: 0.13,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 7 },
    elevation: 8,
  },
  tabButton: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    height: "100%",
  },
  iconBubble: {
    width: 36,
    height: 34,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  selectedBubble: {
    width: 48,
    height: 48,
    marginTop: -25,
    marginBottom: 5,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: "#E6EAF2",
    shadowColor: "#17234B",
    shadowOpacity: 0.15,
    shadowRadius: 7,
    shadowOffset: { width: 0, height: 3 },
    elevation: 4,
    borderRadius: 24,
  },
  tabLabel: { color: "#9AA4B5", fontSize: 10, fontWeight: "600", marginTop: 1 },
  selectedTabLabel: { color: colors.blue, fontWeight: "800" },
});
