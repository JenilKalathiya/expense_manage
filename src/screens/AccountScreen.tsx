import { useEffect, useState } from "react";
import type { User } from "firebase/auth";
import { StatusBar } from "expo-status-bar";
import {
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
  ChevronRight,
  ImagePlus,
  LockKeyhole,
  LogOut,
  Pencil,
  Trash2,
  X,
  type LucideIcon,
} from "lucide-react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors } from "../constants/theme";
import { useToast } from "../components/AuthComponents";
import {
  changeUserPassword,
  listenToProfile,
  saveProfilePhoto,
  saveUserProfile,
  type UserProfile,
} from "../services/firebase";

type AccountScreenProps = { user: User; onSignOut: () => void };
type ModalType = "profile" | "password" | "photo" | null;

export default function AccountScreen({ user, onSignOut }: AccountScreenProps) {
  const insets = useSafeAreaInsets();
  const showToast = useToast();
  const [profile, setProfile] = useState<UserProfile>({
    name: user.displayName ?? "Expense User",
    email: user.email ?? "",
    photoBase64: null,
    photoMimeType: null,
    photoURL: user.photoURL,
  });
  const { name, email } = profile;
  const photo = profile.photoBase64
    ? `data:${profile.photoMimeType ?? "image/jpeg"};base64,${profile.photoBase64}`
    : profile.photoURL ?? user.photoURL;
  const [modal, setModal] = useState<ModalType>(null);
  const [draftName, setDraftName] = useState(name);
  const [draftEmail, setDraftEmail] = useState(email);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  useEffect(
    () =>
      listenToProfile(user.uid, (saved) => {
        if (saved) setProfile(saved);
      }),
    [user.uid],
  );

  const selectPhoto = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.7,
        base64: true,
      });
      if (!result.canceled) {
        const asset = result.assets[0];
        const encodedImage = asset.base64;
        if (!encodedImage) throw new Error("The selected image could not be encoded.");
        const mimeType = asset.mimeType ?? "image/jpeg";
        await saveProfilePhoto(user.uid, encodedImage, mimeType);
        setProfile((current) => ({ ...current, photoBase64: encodedImage, photoMimeType: mimeType, photoURL: null }));
        setModal(null);
        showToast("Profile image saved successfully.", "success");
      }
    } catch {
      setModal(null);
      showToast("Could not save that image. Check your connection and try again.", "error");
    }
  };

  const removePhoto = async () => {
    try {
      await saveProfilePhoto(user.uid, null, null);
      setProfile((current) => ({ ...current, photoBase64: null, photoMimeType: null, photoURL: null }));
      setModal(null);
      showToast("Profile image removed successfully.", "success");
    } catch {
      setModal(null);
      showToast("Could not remove the profile image. Check your connection and try again.", "error");
    }
  };

  const openImagePicker = () => {
    setModal(null);
    setTimeout(() => void selectPhoto(), 250);
  };

  const openProfileEditor = () => {
    setDraftName(name);
    setDraftEmail(email);
    setModal("profile");
  };

  const saveProfile = async () => {
    if (!draftName.trim() || !draftEmail.trim() || !draftEmail.includes("@")) {
      setModal(null);
      showToast("Enter your name and a valid email address.", "error");
      return;
    }
    try {
      const updated = {
        ...profile,
        name: draftName.trim(),
        email: draftEmail.trim(),
      };
      await saveUserProfile(user, updated);
      setProfile(updated);
      setModal(null);
      showToast("Your profile was updated successfully.", "success");
    } catch (error) {
      const code = (error as { code?: string }).code;
      setModal(null);
      showToast(
        code === "auth/requires-recent-login"
          ? "Sign in again before changing your email."
          : "Check your connection and try again.",
        "error",
      );
    }
  };

  const savePassword = async () => {
    if (
      !currentPassword ||
      newPassword.length < 8 ||
      newPassword !== confirmPassword
    ) {
      setModal(null);
      showToast("Enter your current password and a matching new password with at least 8 characters.", "error");
      return;
    }
    try {
      await changeUserPassword(user, currentPassword, newPassword);
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setModal(null);
      showToast("Your password was updated successfully.", "success");
    } catch {
      setModal(null);
      showToast("Check your current password and connection, then try again.", "error");
    }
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
            onPress={() => setModal("photo")}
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
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          keyboardVerticalOffset={0}
        >
          <Pressable
            style={StyleSheet.absoluteFill}
            onPress={() => setModal(null)}
          />
          <View style={styles.sheet}>
            <View style={styles.sheetHandle} />
            <View style={styles.sheetHeading}>
              <Text style={styles.sheetTitle}>
                {modal === "profile" ? "Edit profile" : modal === "photo" ? "Profile image" : "Change password"}
              </Text>
              <Pressable onPress={() => setModal(null)}>
                <X size={22} color={colors.muted} />
              </Pressable>
            </View>
            <ScrollView
              style={styles.sheetContent}
              contentContainerStyle={styles.sheetScrollContent}
              keyboardShouldPersistTaps="handled"
              keyboardDismissMode="on-drag"
              showsVerticalScrollIndicator={false}
            >
            {modal === "photo" ? (
              <View style={styles.photoOptions}>
                <Pressable onPress={openImagePicker} style={styles.photoOption}>
                  <View style={styles.photoOptionIcon}>
                    <ImagePlus size={18} color={colors.blue} />
                  </View>
                  <View style={styles.photoOptionText}>
                    <Text style={styles.photoOptionTitle}>Select profile image</Text>
                    <Text style={styles.photoOptionSubtitle}>Choose an image from your library</Text>
                  </View>
                  <ChevronRight size={18} color={colors.muted} />
                </Pressable>
                <Pressable
                  onPress={() => void removePhoto()}
                  disabled={!profile.photoBase64 && !profile.photoURL}
                  style={[styles.photoOption, !profile.photoBase64 && !profile.photoURL && styles.photoOptionDisabled]}
                >
                  <View style={[styles.photoOptionIcon, styles.removePhotoIcon]}>
                    <Trash2 size={18} color="#D94848" />
                  </View>
                  <View style={styles.photoOptionText}>
                    <Text style={[styles.photoOptionTitle, styles.removePhotoText]}>Remove profile image</Text>
                    <Text style={styles.photoOptionSubtitle}>Use your name initial instead</Text>
                  </View>
                  <ChevronRight size={18} color={colors.muted} />
                </Pressable>
              </View>
            ) : modal === "profile" ? (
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
                  onPress={() => setModal("photo")}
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
            </ScrollView>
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
    maxHeight: "90%",
    backgroundColor: colors.white,
    borderTopLeftRadius: 25,
    borderTopRightRadius: 25,
    paddingHorizontal: 22,
    paddingTop: 11,
    paddingBottom: 30,
  },
  sheetContent: { flexShrink: 1 },
  sheetScrollContent: { paddingBottom: 2 },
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
  photoOptions: { gap: 8, paddingBottom: 8 },
  photoOption: {
    minHeight: 66,
    paddingHorizontal: 12,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: "#FBFCFF",
    flexDirection: "row",
    alignItems: "center",
  },
  photoOptionDisabled: { opacity: 0.45 },
  photoOptionIcon: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: "#EAF0FF",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 11,
  },
  removePhotoIcon: { backgroundColor: "#FFF0F0" },
  photoOptionText: { flex: 1 },
  photoOptionTitle: { color: colors.text, fontSize: 12, fontWeight: "800" },
  photoOptionSubtitle: { color: colors.muted, fontSize: 10, marginTop: 4 },
  removePhotoText: { color: "#D94848" },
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
