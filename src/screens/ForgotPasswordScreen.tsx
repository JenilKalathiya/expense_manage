import { useState } from "react";
import { View } from "react-native";
import { Mail } from "lucide-react-native";
import {
  ActionButton,
  AuthScreenLayout,
  FormIntro,
  InputField,
  SwitchPrompt,
  useToast,
} from "../components/AuthComponents";
import { colors, emailPattern } from "../constants/theme";
import { resetPassword } from "../services/firebase";

type ForgotPasswordScreenProps = {
  onBack: () => void;
  onSignIn: () => void;
};

export default function ForgotPasswordScreen({
  onBack,
  onSignIn,
}: ForgotPasswordScreenProps) {
  const [email, setEmail] = useState("");
  const showToast = useToast();
  const [busy, setBusy] = useState(false);

  const submitPasswordReset = async () => {
    const nextEmailError = !email.trim()
      ? "Enter your email address."
      : !emailPattern.test(email.trim())
        ? "Enter a valid email address."
        : "";
    if (nextEmailError) {
      showToast(nextEmailError, "error");
      return;
    }
    setBusy(true);
    try {
      await resetPassword(email);
      showToast(
        "If an account exists for this email, a password reset link has been sent.",
        "success",
      );
    } catch {
      showToast(
        "Unable to send the reset link. Check your connection and try again.",
        "error",
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthScreenLayout onBack={onBack}>
      <FormIntro
        eyebrow="ACCOUNT RECOVERY"
        title="Forgot password?"
        subtitle="Enter your email and we’ll help you get back in."
      />
      <View>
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
        <ActionButton
          label={busy ? "Sending…" : "Send reset link"}
          onPress={() => void submitPasswordReset()}
        />
        <SwitchPrompt
          prompt="Remember your password?"
          link="Sign in"
          onPress={onSignIn}
        />
      </View>
    </AuthScreenLayout>
  );
}
