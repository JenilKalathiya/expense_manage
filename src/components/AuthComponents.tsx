import { StatusBar } from 'expo-status-bar';
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  type TextInputProps,
} from 'react-native';
import { ChevronLeft, CircleCheck, CircleX, Info, X } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '../constants/theme';

type ToastType = 'info' | 'error' | 'success';
type ToastData = { message: string; type: ToastType; id: number };
const ToastContext = createContext<(message: string, type?: ToastType) => void>(() => {});

export function useToast() {
  return useContext(ToastContext);
}

export function AuthToastProvider({ children }: { children: ReactNode }) {
  const insets = useSafeAreaInsets();
  const [toast, setToast] = useState<ToastData | null>(null);
  const showToast = useCallback((message: string, type: ToastType = 'info') => {
    setToast({ message, type, id: Date.now() });
  }, []);

  return (
    <ToastContext.Provider value={showToast}>
      <View style={styles.toastHost} pointerEvents="box-none">
        {children}
        {toast ? <Toast key={toast.id} toast={toast} top={insets.top + 10} onDismiss={() => setToast(null)} /> : null}
      </View>
    </ToastContext.Provider>
  );
}

function Toast({ toast, top, onDismiss }: { toast: ToastData; top: number; onDismiss: () => void }) {
  const palette = toast.type === 'success'
    ? { color: '#2CCB83', background: '#E8FBF2', icon: CircleCheck }
    : toast.type === 'error'
      ? { color: '#F07179', background: '#FFF0F1', icon: CircleX }
      : { color: '#45C8E8', background: '#EAF9FD', icon: Info };
  const Icon = palette.icon;

  useEffect(() => {
    const timeout = setTimeout(onDismiss, 3800);
    return () => clearTimeout(timeout);
  }, [onDismiss]);

  return (
    <View accessibilityRole="alert" style={[styles.toastCard, { top }]}>
      <View style={[styles.toastIcon, { backgroundColor: palette.background, borderColor: `${palette.color}33` }]}>
        <Icon size={20} color={palette.color} strokeWidth={2.2} />
      </View>
      <Text style={styles.toastText}>{toast.message}</Text>
      <Pressable accessibilityRole="button" accessibilityLabel="Dismiss notification" onPress={onDismiss} hitSlop={10} style={styles.toastDismiss}>
        <X size={14} color="#7D8795" strokeWidth={2.4} />
      </Pressable>
      <View style={styles.toastTrack}>
        <View style={[styles.toastProgress, { backgroundColor: palette.color }]} />
      </View>
    </View>
  );
}

type AuthScreenLayoutProps = {
  children: ReactNode;
  onBack: () => void;
};

export function AuthScreenLayout({ children, onBack }: AuthScreenLayoutProps) {
  const insets = useSafeAreaInsets();

  return (
    <View
      style={[
        styles.safeArea,
        {
          paddingTop: insets.top,
          paddingRight: insets.right,
          paddingBottom: insets.bottom,
          paddingLeft: insets.left,
        },
      ]}
    >
      <StatusBar style="dark" />
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.authScroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.authHeader}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Back"
              onPress={onBack}
              style={styles.backButton}
            >
              <ChevronLeft size={22} color={colors.navy} strokeWidth={2.4} />
            </Pressable>
            <View style={styles.brandLockup}>
              
              <Text style={styles.brandName}>Expense Manage</Text>
            </View>
            <View style={styles.headerSpacer} />
          </View>
          {children}
          <Text style={styles.securityNote}>YOUR FINANCES, ALWAYS IN FOCUS</Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

export function FormIntro({
  eyebrow,
  title,
  subtitle,
}: {
  eyebrow: string;
  title: string;
  subtitle: string;
}) {
  return (
    <View style={styles.formIntro}>
      <Text style={styles.eyebrow}>{eyebrow}</Text>
      <Text style={styles.pageTitle}>{title}</Text>
      <Text style={styles.pageSubtitle}>{subtitle}</Text>
    </View>
  );
}

type InputFieldProps = {
  label: string;
  icon: ReactNode;
  trailingAction?: { label: string; icon: ReactNode; onPress: () => void };
} & TextInputProps;

export function InputField({ label, icon, trailingAction, ...inputProps }: InputFieldProps) {
  return (
    <View style={styles.inputGroup}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <View style={styles.inputShell}>
        <View style={styles.inputIcon}>{icon}</View>
        <TextInput
          accessibilityLabel={label}
          placeholderTextColor={colors.muted}
          style={styles.textInput}
          returnKeyType="done"
          {...inputProps}
        />
        {trailingAction ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`${trailingAction.label} password`}
            onPress={trailingAction.onPress}
            hitSlop={8}
            style={styles.trailingAction}
          >
            {trailingAction.icon}
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}

export function ActionButton({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.primaryButton, pressed && styles.primaryButtonPressed]}
    >
      <Text style={styles.primaryButtonText}>{label}</Text>
    </Pressable>
  );
}

export function SwitchPrompt({
  prompt,
  link,
  onPress,
}: {
  prompt: string;
  link: string;
  onPress: () => void;
}) {
  return (
    <View style={styles.switchPrompt}>
      <Text style={styles.promptText}>{prompt} </Text>
      <Pressable onPress={onPress}>
        <Text style={styles.linkText}>{link}</Text>
      </Pressable>
    </View>
  );
}

export function PasswordLabel({
  onForgotPassword,
}: {
  onForgotPassword: () => void;
}) {
  return (
    <View style={styles.passwordLabelRow}>
      <Pressable accessibilityRole="button" onPress={onForgotPassword} hitSlop={8}>
        <Text style={styles.linkText}>Forgot password?</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  toastHost: { flex: 1 },
  toastCard: {
    position: 'absolute',
    zIndex: 1000,
    left: 18,
    right: 18,
    minHeight: 76,
    paddingHorizontal: 14,
    paddingTop: 13,
    paddingBottom: 17,
    borderRadius: 17,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E9EDF3',
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#24324A',
    shadowOpacity: 0.15,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 7 },
    elevation: 9,
  },
  toastIcon: { width: 37, height: 37, borderRadius: 13, borderWidth: 1, alignItems: 'center', justifyContent: 'center', marginRight: 11 },
  toastText: { flex: 1, color: '#4E5868', fontSize: 13, lineHeight: 18, fontWeight: '500' },
  toastDismiss: { width: 25, height: 25, borderRadius: 13, backgroundColor: '#F0F2F5', alignItems: 'center', justifyContent: 'center', marginLeft: 7 },
  toastTrack: { position: 'absolute', bottom: 7, left: 15, right: 15, height: 3, borderRadius: 2, backgroundColor: '#EFF1F4', overflow: 'hidden' },
  toastProgress: { width: '100%', height: '100%' },
  safeArea: {
    flex: 1,
    backgroundColor: colors.canvas,
  },
  flex: {
    flex: 1,
  },
  authScroll: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingTop: 10,
    paddingBottom: 22,
  },
  authHeader: {
    height: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  backButton: {
    width: 42,
    height: 42,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 14,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
  },
  brandLockup: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  brandName: {
    color: colors.navy,
    fontSize: 15,
    fontWeight: '800',
  },
  headerSpacer: {
    width: 42,
  },
  formIntro: {
    marginTop: 38,
    marginBottom: 28,
  },
  eyebrow: {
    color: colors.blue,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.8,
    marginBottom: 11,
  },
  pageTitle: {
    color: colors.text,
    fontSize: 32,
    fontWeight: '800',
    letterSpacing: -0.7,
  },
  pageSubtitle: {
    color: colors.muted,
    fontSize: 15,
  },
  inputGroup: {
    marginBottom: 16,
  },
  fieldLabel: {
    color: colors.text,
    fontSize: 13,
    fontWeight: '700',
    marginBottom: 8,
  },
  passwordLabelRow: {
    flexDirection: 'row-reverse',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  inputShell: {
    minHeight: 56,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 15,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 15,
    backgroundColor: colors.white,
  },
  inputIcon: {
    width: 24,
    marginRight: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textInput: {
    flex: 1,
    minHeight: 54,
    color: colors.text,
    fontSize: 15,
    paddingVertical: 0,
  },
  trailingAction: {
    paddingLeft: 10,
    paddingVertical: 8,
  },
  errorText: {
    color: '#C43838',
    fontSize: 12,
    marginTop: -9,
    marginBottom: 13,
  },
  linkText: {
    color: colors.blue,
    fontSize: 13,
    fontWeight: '700',
  },
  primaryButton: {
    minHeight: 56,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 16,
    backgroundColor: colors.blue,
    paddingHorizontal: 24,
    shadowColor: colors.blue,
    shadowOffset: { width: 0, height: 7 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 4,
  },
  primaryButtonPressed: {
    opacity: 0.88,
    transform: [{ scale: 0.99 }],
  },
  primaryButtonText: {
    color: colors.white,
    fontSize: 16,
    fontWeight: '700',
  },
  notice: {
    marginTop: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: '#D8E3FF',
    borderRadius: 14,
    backgroundColor: '#EDF2FF',
  },
  noticeText: {
    color: colors.navy,
    fontSize: 13,
    lineHeight: 19,
  },
  switchPrompt: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    flexWrap: 'wrap',
    marginTop: 24,
  },
  promptText: {
    color: colors.muted,
    fontSize: 13,
  },
  securityNote: {
    color: colors.muted,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1.5,
    textAlign: 'center',
    marginTop: 'auto',
    paddingTop: 42,
  },
});
