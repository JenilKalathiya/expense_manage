import { useState } from "react";
import { StatusBar } from "expo-status-bar";
import {
  Alert,
  Image,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import {
  Camera,
  ChartNoAxesCombined,
  ChevronRight,
  IndianRupee,
  LockKeyhole,
  LogOut,
  Pencil,
  X,
  type LucideIcon,
} from "lucide-react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors } from "../constants/theme";

type AccountScreenProps = { onSignOut: () => void };
type ModalType = "profile" | "password" | null;

export default function AccountScreen({ onSignOut }: AccountScreenProps) {
  const insets = useSafeAreaInsets();
  const [name, setName] = useState("Expense User");
  const [email, setEmail] = useState("user@example.com");
  const [photo, setPhoto] = useState<string | null>(null);
  const [modal, setModal] = useState<ModalType>(null);
  const [draftName, setDraftName] = useState(name);
  const [draftEmail, setDraftEmail] = useState(email);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const selectPhoto = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.85,
    });
    if (!result.canceled) setPhoto(result.assets[0].uri);
  };

  const openProfileEditor = () => {
    setDraftName(name);
    setDraftEmail(email);
    setModal("profile");
  };

  const saveProfile = () => {
    if (!draftName.trim() || !draftEmail.trim() || !draftEmail.includes("@")) {
      Alert.alert(
        "Check your details",
        "Enter your name and a valid email address.",
      );
      return;
    }
    setName(draftName.trim());
    setEmail(draftEmail.trim());
    setModal(null);
    Alert.alert("Profile updated", "Your profile details have been updated.");
  };

  const savePassword = () => {
    if (
      !currentPassword ||
      newPassword.length < 8 ||
      newPassword !== confirmPassword
    ) {
      Alert.alert(
        "Check your password",
        "Enter your current password, then a matching new password with at least 8 characters.",
      );
      return;
    }
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
    setModal(null);
    Alert.alert(
      "Password changed",
      "Your password was changed for this demo session.",
    );
  };

  return (
    <View style={styles.root}>
      <StatusBar style="dark" />
      <Text style={[styles.title, { paddingTop: insets.top + 18 }]}>
        Account
      </Text>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.profileCard}>
          <Pressable
            onPress={() => void selectPhoto()}
            accessibilityRole="button"
            accessibilityLabel="Change profile photo"
          >
            {photo ? (
              <Image source={{ uri: photo }} style={styles.avatar} />
            ) : (
              <View style={styles.avatar}>
                <Text style={styles.avatarInitial}>
                  {name.trim().charAt(0).toUpperCase()}
                </Text>
              </View>
            )}
            <View style={styles.cameraBadge}>
              <Camera size={13} color={colors.navy} strokeWidth={2.2} />
            </View>
          </Pressable>
          <Text style={styles.name}>{name}</Text>
          <Text style={styles.email}>{email}</Text>
          <View style={styles.memberPill}>
            <Text style={styles.memberText}>PERSONAL ACCOUNT</Text>
          </View>
        </View>

        <Text style={styles.sectionTitle}>Personal details</Text>
        <View style={styles.optionCard}>
          <AccountOption
            icon={Pencil}
            title="Edit profile"
            subtitle="Update your name, email or photo"
            onPress={openProfileEditor}
          />
          <View style={styles.divider} />
          <AccountOption
            icon={LockKeyhole}
            title="Change password"
            subtitle="Keep your account secure"
            onPress={() => setModal("password")}
          />
        </View>

        {/* <Text style={styles.sectionTitle}>Preferences</Text>
        <View style={styles.optionCard}>
          <AccountOption
            icon={IndianRupee}
            title="Currency"
            subtitle="Indian Rupee (INR)"
            trailing="INR"
          />
          <View style={styles.divider} />
          <AccountOption
            icon={ChartNoAxesCombined}
            title="Reports"
            subtitle="Your monthly summaries"
          />
        </View> */}

        <Pressable
          style={styles.signOutButton}
          onPress={onSignOut}
          accessibilityRole="button"
        >
          <LogOut size={17} color="#D94848" strokeWidth={2.2} />
          <Text style={styles.signOutText}>Log out</Text>
        </Pressable>
      </ScrollView>

      <Modal
        transparent
        visible={modal !== null}
        animationType="slide"
        onRequestClose={() => setModal(null)}
      >
        <KeyboardAvoidingView
          style={[styles.modalOverlay, { paddingBottom: insets.bottom }]}
          behavior={Platform.OS === "ios" ? "padding" : undefined}
        >
          <Pressable
            style={StyleSheet.absoluteFill}
            onPress={() => setModal(null)}
          />
          <View style={styles.sheet}>
            <View style={styles.sheetHandle} />
            <View style={styles.sheetHeading}>
              <Text style={styles.sheetTitle}>
                {modal === "profile" ? "Edit profile" : "Change password"}
              </Text>
              <Pressable onPress={() => setModal(null)}>
                <X size={22} color={colors.muted} />
              </Pressable>
            </View>
            {modal === "profile" ? (
              <>
                <Text style={styles.inputLabel}>FULL NAME</Text>
                <TextInput
                  value={draftName}
                  onChangeText={setDraftName}
                  placeholder="Your name"
                  style={styles.input}
                />
                <Text style={styles.inputLabel}>EMAIL ADDRESS</Text>
                <TextInput
                  value={draftEmail}
                  onChangeText={setDraftEmail}
                  placeholder="you@example.com"
                  keyboardType="email-address"
                  autoCapitalize="none"
                  style={styles.input}
                />
                <Pressable
                  onPress={() => void selectPhoto()}
                  style={styles.photoLink}
                >
                  <Text style={styles.photoLinkText}>
                    Choose a profile photo
                  </Text>
                </Pressable>
                <PrimaryButton label="Save changes" onPress={saveProfile} />
              </>
            ) : (
              <>
                <Text style={styles.inputLabel}>CURRENT PASSWORD</Text>
                <TextInput
                  value={currentPassword}
                  onChangeText={setCurrentPassword}
                  placeholder="Current password"
                  secureTextEntry
                  style={styles.input}
                />
                <Text style={styles.inputLabel}>NEW PASSWORD</Text>
                <TextInput
                  value={newPassword}
                  onChangeText={setNewPassword}
                  placeholder="At least 8 characters"
                  secureTextEntry
                  style={styles.input}
                />
                <Text style={styles.inputLabel}>CONFIRM NEW PASSWORD</Text>
                <TextInput
                  value={confirmPassword}
                  onChangeText={setConfirmPassword}
                  placeholder="Repeat new password"
                  secureTextEntry
                  style={styles.input}
                />
                <PrimaryButton label="Update password" onPress={savePassword} />
              </>
            )}
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}

function AccountOption({
  icon: Icon,
  title,
  subtitle,
  trailing,
  onPress,
}: {
  icon: LucideIcon;
  title: string;
  subtitle: string;
  trailing?: string;
  onPress?: () => void;
}) {
  return (
    <Pressable onPress={onPress} style={styles.option}>
      <View style={styles.optionIcon}>
        <Icon size={17} color={colors.blue} strokeWidth={2} />
      </View>
      <View style={styles.optionText}>
        <Text style={styles.optionTitle}>{title}</Text>
        <Text style={styles.optionSubtitle}>{subtitle}</Text>
      </View>
      {trailing ? (
        <Text style={styles.optionTrailing}>{trailing}</Text>
      ) : (
        <ChevronRight size={17} color="#A5AEC0" />
      )}
    </Pressable>
  );
}

function PrimaryButton({
  label,
  onPress,
}: {
  label: string;
  onPress: () => void;
}) {
  return (
    <Pressable style={styles.primaryButton} onPress={onPress}>
      <Text style={styles.primaryText}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.canvas },
  content: { paddingHorizontal: 20, paddingBottom: 24 },
  title: {
    color: colors.text,
    fontSize: 25,
    fontWeight: "800",
    paddingHorizontal: 20,
  },
  profileCard: {
    alignItems: "center",
    backgroundColor: colors.white,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: 22,
    paddingVertical: 23,
    marginTop: 18,
  },
  avatar: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: "#E5ECFF",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 3,
    borderColor: "#F0F3FF",
  },
  avatarInitial: { color: colors.blue, fontWeight: "900", fontSize: 32 },
  cameraBadge: {
    position: "absolute",
    right: -2,
    bottom: 0,
    width: 27,
    height: 27,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.gold,
    borderColor: colors.white,
    borderWidth: 2,
  },
  name: { color: colors.text, fontSize: 18, fontWeight: "800", marginTop: 13 },
  email: { color: colors.muted, fontSize: 11, marginTop: 4 },
  memberPill: {
    marginTop: 12,
    backgroundColor: "#EFF3FF",
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  memberText: {
    color: colors.blue,
    fontSize: 8,
    fontWeight: "900",
    letterSpacing: 0.7,
  },
  sectionTitle: {
    color: colors.text,
    fontWeight: "800",
    fontSize: 14,
    marginTop: 22,
    marginBottom: 9,
  },
  optionCard: {
    backgroundColor: colors.white,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: 17,
    paddingHorizontal: 13,
  },
  option: { minHeight: 62, flexDirection: "row", alignItems: "center" },
  optionIcon: {
    width: 34,
    height: 34,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 11,
    backgroundColor: "#EFF3FF",
    marginRight: 11,
  },
  optionText: { flex: 1 },
  optionTitle: { color: colors.text, fontSize: 11, fontWeight: "800" },
  optionSubtitle: { color: colors.muted, fontSize: 9, marginTop: 3 },
  optionTrailing: { color: "#A5AEC0", fontSize: 19, marginHorizontal: 4 },
  divider: { height: 1, backgroundColor: "#F0F2F8", marginLeft: 45 },
  signOutButton: {
    height: 50,
    marginTop: 24,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: 8,
    backgroundColor: "#FFF0F0",
    borderWidth: 1,
    borderColor: "#FFE0E0",
  },
  signOutText: { color: "#D94848", fontSize: 12, fontWeight: "800" },
  modalOverlay: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: "rgba(16,36,94,0.28)",
  },
  sheet: {
    backgroundColor: colors.white,
    borderTopLeftRadius: 25,
    borderTopRightRadius: 25,
    paddingHorizontal: 22,
    paddingTop: 11,
    paddingBottom: 30,
  },
  sheetHandle: {
    width: 38,
    height: 4,
    borderRadius: 2,
    backgroundColor: "#D9DEEA",
    alignSelf: "center",
    marginBottom: 15,
  },
  sheetHeading: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 17,
  },
  sheetTitle: { color: colors.text, fontSize: 19, fontWeight: "800" },
  close: { color: colors.muted, fontSize: 27, paddingHorizontal: 3 },
  inputLabel: {
    color: colors.muted,
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 0.8,
    marginTop: 10,
    marginBottom: 6,
  },
  input: {
    height: 46,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 13,
    color: colors.text,
    fontSize: 12,
    backgroundColor: "#FBFCFF",
  },
  photoLink: { alignSelf: "flex-start", paddingVertical: 12 },
  photoLinkText: { color: colors.blue, fontSize: 11, fontWeight: "700" },
  primaryButton: {
    height: 49,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.blue,
    borderRadius: 13,
    marginTop: 17,
  },
  primaryText: { color: colors.white, fontSize: 12, fontWeight: "800" },
});
