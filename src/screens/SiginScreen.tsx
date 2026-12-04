import { useState } from "react";
import { View } from "react-native";
import { Eye, EyeOff, LockKeyhole, Mail, UserRound } from "lucide-react-native";
import {
  ActionButton,
  AuthScreenLayout,
  FormIntro,
  InputField,
  SwitchPrompt,
  useToast,
} from "../components/AuthComponents";
import { colors, emailPattern } from "../constants/theme";
import { register } from "../services/firebase";

type SiginScreenProps = {
  onBack: () => void;
  onSignIn: () => void;
};

export default function SiginScreen({ onBack, onSignIn }: SiginScreenProps) {
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordVisible, setPasswordVisible] = useState(false);
  const showToast = useToast();
  const [busy, setBusy] = useState(false);

  const submitSignup = async () => {
    if (!name.trim()) {
      showToast("Enter your name.", "error");
      return;
    }
    const nextEmailError = !email.trim()
      ? "Enter your email address."
      : !emailPattern.test(email.trim())
        ? "Enter a valid email address."
        : "";
    const nextPasswordError =
      password.length < 8 ? "Use at least 8 characters for your password." : "";
    const nextConfirmPasswordError =
      confirmPassword !== password ? "Your passwords do not match." : "";

    const validationError =
      nextEmailError || nextPasswordError || nextConfirmPasswordError;

    if (validationError) {
      showToast(validationError, "error");
      return;
    }
    {
      setBusy(true);
      try {
        await register(email, password, name);
        showToast("Your account was created successfully.", "success");
      } catch (error) {
        const code = (error as { code?: string }).code;
        showToast(
          code === "auth/email-already-in-use"
            ? "An account already exists for this email."
            : code === "auth/network-request-failed"
              ? "Check your internet connection and try again."
              : "Unable to create your account. Please try again.",
          "error",
        );
      } finally {
        setBusy(false);
      }
    }
  };

  return (
    <AuthScreenLayout onBack={onBack}>
      <FormIntro
        eyebrow="YOUR MONEY, IN CONTROL"
        title="Create account"
        subtitle="Start building healthier money habits today."
      />
      <View>
        <InputField
          label="Full name"
          icon={<UserRound size={18} color={colors.blue} strokeWidth={2} />}
          value={name}
          onChangeText={setName}
          placeholder="Your name"
          autoComplete="name"
          textContentType="name"
        />
        <InputField
          label="Email address"
          icon={<Mail size={18} color={colors.blue} strokeWidth={2} />}
          value={email}
          onChangeText={setEmail}
          placeholder="you@example.com"
          keyboardType="email-address"
          autoCapitalize="none"
          autoComplete="email"
          textContentType="emailAddress"
        />
        <InputField
          label="Password"
          icon={<LockKeyhole size={18} color={colors.blue} strokeWidth={2} />}
          value={password}
          onChangeText={setPassword}
          placeholder="At least 8 characters"
          secureTextEntry={!passwordVisible}
          autoCapitalize="none"
          autoComplete="new-password"
          textContentType="newPassword"
          trailingAction={{
            label: passwordVisible ? "Hide" : "Show",
            icon: passwordVisible ? (
              <EyeOff size={19} color={colors.blue} />
            ) : (
              <Eye size={19} color={colors.blue} />
            ),
            onPress: () => setPasswordVisible((visible) => !visible),
          }}
        />
        <InputField
          label="Confirm password"
          icon={<LockKeyhole size={18} color={colors.blue} strokeWidth={2} />}
          value={confirmPassword}
          onChangeText={setConfirmPassword}
          placeholder="Re-enter your password"
          secureTextEntry={!passwordVisible}
          autoCapitalize="none"
          autoComplete="new-password"
          textContentType="newPassword"
        />
        <ActionButton
          label={busy ? "Creating account…" : "Create account"}
          onPress={() => void submitSignup()}
        />
        <SwitchPrompt
          prompt="Already have an account?"
          link="Sign in"
          onPress={onSignIn}
        />
      </View>
    </AuthScreenLayout>
  );
}
