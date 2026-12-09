import { useState } from "react";
import { StatusBar } from "expo-status-bar";
import { Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { Plus, WalletCards, X } from "lucide-react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors } from "../constants/theme";
import { formatCurrency } from "../data/transactions";
import type { Budget } from "../services/firebase";

type Props = { budgets: Budget[]; spentByBudget: Record<string, number>; onAdd: (item: Omit<Budget, "id">) => void; onOpen: (item: Budget) => void };

export default function BudgetScreen({ budgets, spentByBudget, onAdd, onOpen }: Props) {
  const insets = useSafeAreaInsets();
  const [visible, setVisible] = useState(false);
  const [amount, setAmount] = useState("");
  const [type, setType] = useState("");
  const [remark, setRemark] = useState("");
  const [error, setError] = useState("");
  const save = () => {
    const value = Number(amount.replace(/,/g, ""));
    if (!Number.isFinite(value) || value <= 0 || !type.trim()) { setError("Enter a valid amount and budget type."); return; }
    onAdd({ amount: value, type: type.trim(), remark: remark.trim(), createdAt: Date.now() });
    setAmount(""); setType(""); setRemark(""); setError(""); setVisible(false);
  };
  return <View style={styles.root}>
    <StatusBar style="dark" />
    <View style={[styles.header, { paddingTop: insets.top + 16 }]}>
      <View><Text style={styles.title}>Budgets</Text><Text style={styles.subtitle}>Plan your spending and track what remains.</Text></View>
      <Pressable accessibilityRole="button" accessibilityLabel="Add budget" onPress={() => setVisible(true)} style={styles.add}><Plus size={23} color={colors.white}/></Pressable>
    </View>
    <ScrollView contentContainerStyle={styles.list} showsVerticalScrollIndicator={false}>
      {budgets.length ? budgets.map((budget) => {
        const spent = spentByBudget[budget.id] ?? 0;
        const remaining = Math.max(0, budget.amount - spent);
        const progress = Math.min(1, spent / budget.amount);
        return <Pressable key={budget.id} onPress={() => onOpen(budget)} style={styles.card}>
          <View style={styles.cardTop}><View style={styles.mark}><WalletCards size={19} color={colors.blue}/></View><View style={styles.info}><Text style={styles.type}>{budget.type}</Text><Text style={styles.remark} numberOfLines={1}>{budget.remark || "Budget"}</Text></View><Text style={styles.amount}>{formatCurrency(budget.amount)}</Text></View>
          <View style={styles.track}><View style={[styles.fill, { width: `${progress * 100}%` }]} /></View>
          <View style={styles.cardFoot}><Text style={styles.spent}>{formatCurrency(spent)} spent</Text><Text style={styles.left}>{formatCurrency(remaining)} left</Text></View>
        </Pressable>;
      }) : <View style={styles.empty}><View style={styles.emptyIcon}><WalletCards size={25} color={colors.blue}/></View><Text style={styles.emptyTitle}>No budgets yet</Text><Text style={styles.emptyText}>Add a budget to keep an eye on spending.</Text></View>}
    </ScrollView>
    <Modal transparent visible={visible} animationType="fade" onRequestClose={() => setVisible(false)}>
      <View style={styles.overlay}><Pressable style={StyleSheet.absoluteFill} onPress={() => setVisible(false)}/><View style={styles.modal}>
        <View style={styles.modalHead}><Text style={styles.modalTitle}>Add budget</Text><Pressable onPress={() => setVisible(false)} style={styles.close}><X size={18} color={colors.muted}/></Pressable></View>
        <Text style={styles.label}>AMOUNT</Text><TextInput value={amount} onChangeText={(v) => {setAmount(v.replace(/[^\d.,]/g, "")); setError("");}} keyboardType="decimal-pad" placeholder="e.g. 10000" placeholderTextColor={colors.muted} style={styles.input}/>
        <Text style={styles.label}>TYPE</Text><TextInput value={type} onChangeText={setType} placeholder="e.g. Groceries" placeholderTextColor={colors.muted} style={styles.input} maxLength={40}/>
        <Text style={styles.label}>REMARK</Text><TextInput value={remark} onChangeText={setRemark} placeholder="Optional note" placeholderTextColor={colors.muted} style={[styles.input, styles.remarkInput]} multiline maxLength={120}/>
        {error ? <Text style={styles.error}>{error}</Text> : null}<Pressable onPress={save} style={styles.save}><Text style={styles.saveText}>Save budget</Text></Pressable>
      </View></View>
    </Modal>
  </View>;
}

const styles = StyleSheet.create({ root:{flex:1,backgroundColor:colors.canvas}, header:{paddingHorizontal:20,paddingBottom:18,flexDirection:"row",alignItems:"center",justifyContent:"space-between"}, title:{color:colors.text,fontSize:25,fontWeight:"800"}, subtitle:{color:colors.muted,fontSize:11,marginTop:5}, add:{width:44,height:44,borderRadius:15,backgroundColor:colors.blue,alignItems:"center",justifyContent:"center"}, list:{paddingHorizontal:20,paddingBottom:28,gap:12}, card:{backgroundColor:colors.white,borderWidth:1,borderColor:colors.border,borderRadius:18,padding:15}, cardTop:{flexDirection:"row",alignItems:"center"}, mark:{width:42,height:42,borderRadius:14,backgroundColor:"#EAF0FF",alignItems:"center",justifyContent:"center",marginRight:11}, info:{flex:1,minWidth:0}, type:{color:colors.text,fontSize:13,fontWeight:"800"}, remark:{color:colors.muted,fontSize:10,marginTop:4}, amount:{color:colors.text,fontSize:12,fontWeight:"800",marginLeft:8}, track:{height:8,backgroundColor:"#EEF1F8",borderRadius:5,overflow:"hidden",marginTop:17}, fill:{height:"100%",backgroundColor:colors.blue,borderRadius:5}, cardFoot:{flexDirection:"row",justifyContent:"space-between",marginTop:9}, spent:{color:colors.muted,fontSize:10,fontWeight:"600"}, left:{color:colors.green,fontSize:10,fontWeight:"800"}, empty:{alignItems:"center",paddingTop:90}, emptyIcon:{width:56,height:56,borderRadius:19,backgroundColor:"#EAF0FF",alignItems:"center",justifyContent:"center"}, emptyTitle:{color:colors.text,fontSize:15,fontWeight:"800",marginTop:14}, emptyText:{color:colors.muted,fontSize:11,marginTop:6}, overlay:{flex:1,backgroundColor:"rgba(16,36,94,0.3)",justifyContent:"center",padding:22}, modal:{backgroundColor:colors.white,borderRadius:22,padding:19}, modalHead:{flexDirection:"row",alignItems:"center",justifyContent:"space-between",marginBottom:17}, modalTitle:{color:colors.text,fontSize:17,fontWeight:"800"}, close:{width:34,height:34,borderRadius:12,backgroundColor:colors.canvas,alignItems:"center",justifyContent:"center"}, label:{color:colors.muted,fontSize:9,fontWeight:"800",letterSpacing:.5,marginBottom:7,marginTop:8}, input:{height:46,borderWidth:1,borderColor:colors.border,borderRadius:13,paddingHorizontal:12,color:colors.text,fontSize:12}, remarkInput:{height:68,textAlignVertical:"top",paddingTop:12}, error:{color:"#C44752",fontSize:10,marginTop:9}, save:{height:48,borderRadius:14,backgroundColor:colors.blue,alignItems:"center",justifyContent:"center",marginTop:16}, saveText:{color:colors.white,fontSize:11,fontWeight:"800"} });
