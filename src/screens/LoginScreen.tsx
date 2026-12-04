import { useState } from "react";
import { View } from "react-native";
import { Eye, EyeOff, LockKeyhole, Mail } from "lucide-react-native";
import {
  ActionButton,
  AuthScreenLayout,
  FormIntro,
  InputField,
  PasswordLabel,
  SwitchPrompt,
  useToast,
} from "../components/AuthComponents";
import { colors, emailPattern } from "../constants/theme";
import { login } from "../services/firebase";

type LoginScreenProps = {
  onBack: () => void;
  onCreateAccount: () => void;
  onForgotPassword: () => void;
  onLoginSuccess: () => void;
};

export default function LoginScreen({
  onBack,
  onCreateAccount,
  onForgotPassword,
  onLoginSuccess,
}: LoginScreenProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [passwordVisible, setPasswordVisible] = useState(false);
  const showToast = useToast();
  const [busy, setBusy] = useState(false);
  const submitLogin = async () => {
    const nextEmailError = !email.trim()
      ? "Enter your email address."
      : !emailPattern.test(email.trim())
        ? "Enter a valid email address."
        : "";
    const nextPasswordError = password ? "" : "Enter your password.";
    if (nextEmailError || nextPasswordError) {
      showToast(nextEmailError || nextPasswordError, "error");
      return;
    }

    setBusy(true);
    try {
      await login(email, password);
      showToast("Signed in successfully.", "success");
      onLoginSuccess();
    } catch (error) {
      showToast(authError(error), "error");
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthScreenLayout onBack={onBack}>
      <FormIntro
        eyebrow="YOUR MONEY, IN CONTROL"
        title="Welcome back"
        subtitle="Sign in to pick up where you left off."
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
        <PasswordLabel onForgotPassword={onForgotPassword} />
        <InputField
          label="Password"
          icon={<LockKeyhole size={18} color={colors.blue} strokeWidth={2} />}
          value={password}
          onChangeText={setPassword}
          placeholder="Enter your password"
          secureTextEntry={!passwordVisible}
          autoCapitalize="none"
          autoComplete="password"
          textContentType="password"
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
        <ActionButton
          label={busy ? "Signing in…" : "Sign in"}
          onPress={() => void submitLogin()}
        />
        <SwitchPrompt
          prompt="New here?"
          link="Create an account"
          onPress={onCreateAccount}
        />
      </View>
    </AuthScreenLayout>
  );
}

function authError(error: unknown) {
  const code = (error as { code?: string }).code;
  if (
    code === "auth/invalid-credential" ||
    code === "auth/wrong-password" ||
    code === "auth/user-not-found"
  )
    return "Email or password is incorrect.";
  if (code === "auth/network-request-failed")
    return "Check your internet connection and try again.";
  return "Unable to sign in. Please try again.";
}
