import { StatusBar } from 'expo-status-bar';
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ActionButton } from '../components/AuthComponents';
import { appIcon, colors } from '../constants/theme';

type SplashScreenProps = {
  onCreateAccount: () => void;
  onSignIn: () => void;
};

export default function SplashScreen({ onCreateAccount, onSignIn }: SplashScreenProps) {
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
      <ScrollView
        contentContainerStyle={styles.welcomeScroll}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.welcomeHero}>
          <View style={styles.heroCircleOne} />
          <View style={styles.heroCircleTwo} />
          <View style={styles.logoTile}>
            <Image source={appIcon} style={styles.heroLogo} resizeMode="contain" />
          </View>
          <View style={styles.welcomeCopy}>
            <Text style={styles.welcomeEyebrow}>A SMARTER WAY TO SPEND</Text>
            <Text style={styles.welcomeTitle}>Make every{'\n'}rupee count.</Text>
            <Text style={styles.welcomeSubtitle}>
              Keep your expenses clear and your goals within reach.
            </Text>
          </View>
          <View style={styles.heroAccent} />
        </View>
        <View style={styles.welcomeActions}>
          <ActionButton label="Create an account" onPress={onCreateAccount} />
          <Pressable onPress={onSignIn} style={styles.secondaryButton}>
            <Text style={styles.secondaryButtonText}>I already have an account</Text>
          </Pressable>
          <Text style={styles.welcomeFooter}>SIMPLE • SECURE • YOURS</Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.canvas,
  },
  welcomeScroll: {
    flexGrow: 1,
    padding: 20,
  },
  welcomeHero: {
    flexGrow: 1,
    minHeight: 500,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 26,
    paddingVertical: 36,
    borderRadius: 34,
    backgroundColor: colors.blueDark,
  },
  heroCircleOne: {
    position: 'absolute',
    top: -105,
    right: -85,
    width: 250,
    height: 250,
    borderRadius: 125,
    backgroundColor: 'rgba(57, 134, 255, 0.42)',
  },
  heroCircleTwo: {
    position: 'absolute',
    bottom: -130,
    left: -100,
    width: 300,
    height: 300,
    borderRadius: 150,
    backgroundColor: 'rgba(16, 68, 242, 0.72)',
  },
  logoTile: {
    width: 178,
    height: 178,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    borderRadius: 36,
    backgroundColor: colors.white,
    shadowColor: '#07174F',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.22,
    shadowRadius: 22,
    elevation: 10,
  },
  heroLogo: {
    width: 178,
    height: 178,
  },
  welcomeCopy: {
    alignItems: 'center',
    marginTop: 32,
  },
  welcomeEyebrow: {
    color: '#B9CCFF',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 2,
    marginBottom: 13,
  },
  welcomeTitle: {
    color: colors.white,
    fontSize: 36,
    lineHeight: 42,
    fontWeight: '800',
    textAlign: 'center',
    letterSpacing: -0.8,
  },
  welcomeSubtitle: {
    maxWidth: 280,
    color: '#D5DFFF',
    fontSize: 15,
    lineHeight: 23,
    textAlign: 'center',
    marginTop: 12,
  },
  heroAccent: {
    position: 'absolute',
    top: '48%',
    right: 34,
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: colors.gold,
  },
  welcomeActions: {
    paddingTop: 22,
    paddingBottom: 6,
  },
  secondaryButton: {
    minHeight: 54,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 6,
  },
  secondaryButtonText: {
    color: colors.navy,
    fontSize: 15,
    fontWeight: '700',
  },
  welcomeFooter: {
    color: colors.muted,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1.8,
    textAlign: 'center',
    marginTop: 8,
  },
});
