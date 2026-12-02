import { useState } from 'react';
import { View } from 'react-native';
import { Mail } from 'lucide-react-native';
import {
  ActionButton,
  AuthScreenLayout,
  FieldError,
  FormIntro,
  InputField,
  Notice,
  SwitchPrompt,
} from '../components/AuthComponents';
import { colors, emailPattern } from '../constants/theme';

type ForgotPasswordScreenProps = {
  onBack: () => void;
  onSignIn: () => void;
};

export default function ForgotPasswordScreen({
  onBack,
  onSignIn,
}: ForgotPasswordScreenProps) {
  const [email, setEmail] = useState('');
  const [emailError, setEmailError] = useState('');
  const [notice, setNotice] = useState('');

  const submitPasswordReset = () => {
    const nextEmailError = !email.trim()
      ? 'Enter your email address.'
      : !emailPattern.test(email.trim())
        ? 'Enter a valid email address.'
        : '';
    setEmailError(nextEmailError);
    setNotice(
      nextEmailError
        ? ''
        : 'Password reset is ready to connect to your email authentication provider.',
    );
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
        <ActionButton label="Send reset link" onPress={submitPasswordReset} />
        <Notice message={notice} />
        <SwitchPrompt
          prompt="Remember your password?"
          link="Sign in"
          onPress={onSignIn}
        />
      </View>
    </AuthScreenLayout>
  );
}
