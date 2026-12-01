import { useState } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import ForgotPasswordScreen from './src/screens/ForgotPasswordScreen';
import LoginScreen from './src/screens/LoginScreen';
import MainTabScreen from './src/screens/MainTabScreen';
import SiginScreen from './src/screens/SiginScreen';
import SplashScreen from './src/screens/SplaseScreen';

type Screen = 'splash' | 'login' | 'signup' | 'forgot' | 'home';

export default function App() {
  return (
    <SafeAreaProvider>
      <AppContent />
    </SafeAreaProvider>
  );
}

function AppContent() {
  const [screen, setScreen] = useState<Screen>('splash');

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
    return <MainTabScreen onSignOut={() => setScreen('splash')} />;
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
