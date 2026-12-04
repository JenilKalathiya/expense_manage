import { useEffect, useState } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AuthToastProvider } from './src/components/AuthComponents';
import type { User } from 'firebase/auth';
import ForgotPasswordScreen from './src/screens/ForgotPasswordScreen';
import LoginScreen from './src/screens/LoginScreen';
import MainTabScreen from './src/screens/MainTabScreen';
import SiginScreen from './src/screens/SiginScreen';
import SplashScreen from './src/screens/SplaseScreen';
import { logout, subscribeToAuth } from './src/services/firebase';

type Screen = 'splash' | 'login' | 'signup' | 'forgot' | 'home';

export default function App() {
  return (
    <SafeAreaProvider>
      <AuthToastProvider>
        <AppContent />
      </AuthToastProvider>
    </SafeAreaProvider>
  );
}

function AppContent() {
  const [screen, setScreen] = useState<Screen>('splash');
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);

  useEffect(() => {
    return subscribeToAuth((nextUser) => {
      setUser(nextUser);
      setScreen(nextUser ? 'home' : 'splash');
      setAuthReady(true);
    });
  }, []);

  if (!authReady) {
    return <SplashScreen onCreateAccount={() => {}} onSignIn={() => {}} />;
  }

  if (screen === 'splash') {
    return (
      <SplashScreen
        onCreateAccount={() => setScreen('signup')}
        onSignIn={() => setScreen('login')}
      />
    );
  }

  if (screen === 'login') {
    return (
      <LoginScreen
        onBack={() => setScreen('splash')}
        onCreateAccount={() => setScreen('signup')}
        onForgotPassword={() => setScreen('forgot')}
        onLoginSuccess={() => setScreen('home')}
      />
    );
  }

  if (screen === 'home') {
    return user ? <MainTabScreen user={user} onSignOut={() => void logout()} /> : null;
  }

  if (screen === 'signup') {
    return (
      <SiginScreen
        onBack={() => setScreen('splash')}
        onSignIn={() => setScreen('login')}
      />
    );
  }

  return (
    <ForgotPasswordScreen
      onBack={() => setScreen('login')}
      onSignIn={() => setScreen('login')}
    />
  );
}
