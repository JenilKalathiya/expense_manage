import { useState } from 'react';
import { View } from 'react-native';
import { Eye, EyeOff, LockKeyhole, Mail } from 'lucide-react-native';
import {
  ActionButton,
  AuthScreenLayout,
  FieldError,
  FormIntro,
  InputField,
  Notice,
  PasswordLabel,
  SwitchPrompt,
} from '../components/AuthComponents';
import { colors, emailPattern } from '../constants/theme';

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
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [emailError, setEmailError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [notice, setNotice] = useState('');

  const submitLogin = () => {
    const nextEmailError = !email.trim()
      ? 'Enter your email address.'
      : !emailPattern.test(email.trim())
        ? 'Enter a valid email address.'
        : '';
    const nextPasswordError = password ? '' : 'Enter your password.';
    setEmailError(nextEmailError);
    setPasswordError(nextPasswordError);
    setNotice('');
    if (nextEmailError || nextPasswordError) return;

    onLoginSuccess();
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
          onChangeText={(value) => {
            setEmail(value);
            setEmailError('');
            setNotice('');
          }}
          placeholder="you@example.com"
          keyboardType="email-address"
          autoCapitalize="none"
          autoComplete="email"
          textContentType="emailAddress"
        />
        {emailError ? <FieldError message={emailError} /> : null}
        <PasswordLabel onForgotPassword={onForgotPassword} />
        <InputField
          label="Password"
          icon={<LockKeyhole size={18} color={colors.blue} strokeWidth={2} />}
          value={password}
          onChangeText={(value) => {
            setPassword(value);
            setPasswordError('');
            setNotice('');
          }}
          placeholder="Enter your password"
          secureTextEntry={!passwordVisible}
          autoCapitalize="none"
          autoComplete="password"
          textContentType="password"
          trailingAction={{
            label: passwordVisible ? 'Hide' : 'Show',
            icon: passwordVisible
              ? <EyeOff size={19} color={colors.blue} />
              : <Eye size={19} color={colors.blue} />,
            onPress: () => setPasswordVisible((visible) => !visible),
          }}
        />
        {passwordError ? <FieldError message={passwordError} /> : null}
        <ActionButton label="Sign in" onPress={submitLogin} />
        <Notice message={notice} />
        <SwitchPrompt
          prompt="New here?"
          link="Create an account"
          onPress={onCreateAccount}
        />
      </View>
    </AuthScreenLayout>
  );
}

