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
  SwitchPrompt,
} from '../components/AuthComponents';
import { colors, emailPattern } from '../constants/theme';

type SiginScreenProps = {
  onBack: () => void;
  onSignIn: () => void;
};

export default function SiginScreen({ onBack, onSignIn }: SiginScreenProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [emailError, setEmailError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [confirmPasswordError, setConfirmPasswordError] = useState('');
  const [notice, setNotice] = useState('');

  const submitSignup = () => {
    const nextEmailError = !email.trim()
      ? 'Enter your email address.'
      : !emailPattern.test(email.trim())
        ? 'Enter a valid email address.'
        : '';
    const nextPasswordError =
      password.length < 8 ? 'Use at least 8 characters for your password.' : '';
    const nextConfirmPasswordError =
      confirmPassword !== password ? 'Your passwords do not match.' : '';

    setEmailError(nextEmailError);
    setPasswordError(nextPasswordError);
    setConfirmPasswordError(nextConfirmPasswordError);
    setNotice('');

    if (!nextEmailError && !nextPasswordError && !nextConfirmPasswordError) {
      setNotice('Your details are ready. Connect an authentication provider to create your account.');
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
        <InputField
          label="Password"
          icon={<LockKeyhole size={18} color={colors.blue} strokeWidth={2} />}
          value={password}
          onChangeText={(value) => {
            setPassword(value);
            setPasswordError('');
            setNotice('');
          }}
          placeholder="At least 8 characters"
          secureTextEntry={!passwordVisible}
          autoCapitalize="none"
          autoComplete="new-password"
          textContentType="newPassword"
          trailingAction={{
            label: passwordVisible ? 'Hide' : 'Show',
            icon: passwordVisible
              ? <EyeOff size={19} color={colors.blue} />
              : <Eye size={19} color={colors.blue} />,
            onPress: () => setPasswordVisible((visible) => !visible),
          }}
        />
        {passwordError ? <FieldError message={passwordError} /> : null}
        <InputField
          label="Confirm password"
          icon={<LockKeyhole size={18} color={colors.blue} strokeWidth={2} />}
          value={confirmPassword}
          onChangeText={(value) => {
            setConfirmPassword(value);
            setConfirmPasswordError('');
            setNotice('');
          }}
          placeholder="Re-enter your password"
          secureTextEntry={!passwordVisible}
          autoCapitalize="none"
          autoComplete="new-password"
          textContentType="newPassword"
        />
        {confirmPasswordError ? <FieldError message={confirmPasswordError} /> : null}
        <ActionButton label="Create account" onPress={submitSignup} />
        <Notice message={notice} />
        <SwitchPrompt
          prompt="Already have an account?"
          link="Sign in"
          onPress={onSignIn}
        />
      </View>
    </AuthScreenLayout>
  );
}
