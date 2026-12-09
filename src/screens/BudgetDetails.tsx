import { useState } from "react";
import { StatusBar } from "expo-status-bar";
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { ArrowLeft, Plus } from "lucide-react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors } from "../constants/theme";
import { formatCurrency, type Transaction } from "../data/transactions";
import type { Budget } from "../services/firebase";
import { exportTransactions, type ExportFormat } from "../utils/exportTransactions";
import ExpenseAddScreen from "./ExpenseAddScreen";

type Props = { budget: Budget; transactions: Transaction[]; onBack: () => void; onAdd: (transaction: Transaction) => Promise<void> };

export default function BudgetDetails({ budget, transactions, onBack, onAdd }: Props) {
  const insets = useSafeAreaInsets();
  const [adding, setAdding] = useState(false);
  const [busy, setBusy] = useState(false);
  const spent = transactions.filter((item) => item.kind === "Expense").reduce((sum, item) => sum + item.amount, 0);
  const remaining = Math.max(0, budget.amount - spent);
  const progress = Math.min(1, spent / budget.amount);
  const exportData = async (format: ExportFormat) => {
    setBusy(true);
    try { await exportTransactions(format, transactions, `${budget.type} budget`); }
    catch (error) { Alert.alert("Could not export budget", error instanceof Error ? error.message : "Please try again."); }
    finally { setBusy(false); }
  };
  if (adding) return <ExpenseAddScreen onBack={() => setAdding(false)} onSave={(transaction) => { void onAdd(transaction).then(() => setAdding(false)).catch(() => Alert.alert("Could not save transaction", "Check your internet connection and try again.")); }} />;
  return <View style={styles.root}>
    <StatusBar style="dark" />
    <View style={[styles.header,{paddingTop:insets.top+12}]}><Pressable onPress={onBack} style={styles.back}><ArrowLeft size={19} color={colors.text}/></Pressable><Text style={styles.headerTitle}>Budget details</Text><Pressable onPress={() => setAdding(true)} style={styles.add} accessibilityRole="button" accessibilityLabel="Add transaction"><Plus size={22} color={colors.white}/></Pressable></View>
    <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <View style={styles.hero}><Text style={styles.eyebrow}>{budget.type.toUpperCase()} BUDGET</Text><Text style={styles.budgetAmount}>{formatCurrency(budget.amount)}</Text>{budget.remark ? <Text style={styles.remark}>{budget.remark}</Text> : null}<View style={styles.track}><View style={[styles.fill,{width:`${progress*100}%`}]}/></View><View style={styles.metrics}><View><Text style={styles.metricLabel}>SPENT</Text><Text style={styles.metricValue}>{formatCurrency(spent)}</Text></View><View style={styles.rightMetric}><Text style={styles.metricLabel}>REMAINING</Text><Text style={[styles.metricValue,{color:colors.green}]}>{formatCurrency(remaining)}</Text></View></View></View>
      <Text style={styles.sectionTitle}>Budget transactions</Text>
      {transactions.length ? transactions.slice().sort((a,b)=>b.id.localeCompare(a.id)).map((item) => <View key={item.id} style={styles.transaction}><View style={styles.transactionInfo}><Text style={styles.transactionTitle}>{item.title}</Text><Text style={styles.transactionMeta}>{item.date} · {item.category}</Text></View><Text style={styles.transactionAmount}>{item.kind === "Income" ? "+" : "−"}{formatCurrency(item.amount)}</Text></View>) : <View style={styles.empty}><Text style={styles.emptyTitle}>No transactions yet</Text><Text style={styles.emptyHint}>Add a transaction to track this budget.</Text></View>}
      <Text style={styles.sectionTitle}>Export this budget</Text><View style={styles.exportCard}><Text style={styles.exportHint}>Download transactions linked to {budget.type} only.</Text><View style={styles.exportButtons}>{([ ["pdf","PDF","Print-ready"], ["csv","CSV","CSV data"], ["xls","XLS","Excel sheet"] ] as const).map(([format,label,detail])=><Pressable key={format} disabled={busy} onPress={() => void exportData(format)} style={styles.exportButton}><Text style={styles.exportLabel}>{busy ? "…" : label}</Text><Text style={styles.exportDetail}>{detail}</Text></Pressable>)}</View></View>
    </ScrollView>
  </View>;
}

const styles=StyleSheet.create({root:{flex:1,backgroundColor:colors.canvas},header:{paddingHorizontal:20,paddingBottom:16,flexDirection:"row",alignItems:"center",justifyContent:"space-between"},back:{width:38,height:38,borderRadius:13,backgroundColor:colors.white,borderWidth:1,borderColor:colors.border,alignItems:"center",justifyContent:"center"},headerTitle:{color:colors.text,fontSize:16,fontWeight:"800"},add:{width:42,height:42,borderRadius:14,backgroundColor:colors.blue,alignItems:"center",justifyContent:"center"},content:{paddingHorizontal:20,paddingBottom:30},hero:{backgroundColor:colors.blueDark,borderRadius:22,padding:20},eyebrow:{color:"#C7D2FF",fontSize:9,fontWeight:"800",letterSpacing:.8},budgetAmount:{color:colors.white,fontSize:30,fontWeight:"900",marginTop:8},remark:{color:"#DCE4FF",fontSize:11,marginTop:5},track:{height:9,backgroundColor:"rgba(255,255,255,.25)",borderRadius:6,overflow:"hidden",marginTop:21},fill:{height:"100%",backgroundColor:"#82F1B0",borderRadius:6},metrics:{flexDirection:"row",justifyContent:"space-between",marginTop:15},rightMetric:{alignItems:"flex-end"},metricLabel:{color:"#C7D2FF",fontSize:8,fontWeight:"800",letterSpacing:.6},metricValue:{color:colors.white,fontSize:13,fontWeight:"800",marginTop:4},sectionTitle:{color:colors.text,fontSize:16,fontWeight:"800",marginTop:22,marginBottom:10},transaction:{minHeight:63,backgroundColor:colors.white,borderWidth:1,borderColor:colors.border,borderRadius:15,marginBottom:8,paddingHorizontal:13,flexDirection:"row",alignItems:"center"},transactionInfo:{flex:1},transactionTitle:{color:colors.text,fontSize:11,fontWeight:"800"},transactionMeta:{color:colors.muted,fontSize:9,marginTop:4},transactionAmount:{color:colors.text,fontSize:11,fontWeight:"800",marginLeft:8},empty:{backgroundColor:colors.white,borderWidth:1,borderColor:colors.border,borderRadius:16,padding:20,alignItems:"center"},emptyTitle:{color:colors.text,fontSize:12,fontWeight:"800"},emptyHint:{color:colors.muted,fontSize:10,marginTop:5},exportCard:{backgroundColor:colors.white,borderWidth:1,borderColor:colors.border,borderRadius:17,padding:14},exportHint:{color:colors.muted,fontSize:10,marginBottom:11},exportButtons:{flexDirection:"row",gap:8},exportButton:{flex:1,paddingVertical:11,alignItems:"center",backgroundColor:"#F3F6FF",borderRadius:12,borderWidth:1,borderColor:"#E0E7FF"},exportLabel:{color:colors.blue,fontWeight:"900",fontSize:12},exportDetail:{color:colors.muted,fontSize:8,marginTop:3}});
