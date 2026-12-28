import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';

import { AuthProvider, useAuth } from '@/lib/auth';

// 讀完登入狀態之前先停在啟動畫面，避免閃一下登入頁
SplashScreen.preventAutoHideAsync();

function RootNavigator() {
  const { loading, session, profile } = useAuth();

  useEffect(() => {
    if (!loading) SplashScreen.hideAsync();
  }, [loading]);

  if (loading) return null;

  const signedIn = session !== null;
  const hasNickname = Boolean(profile?.nickname);

  return (
    <Stack screenOptions={{ headerShown: false }}>
      {/* 沒登入：只能看到登入頁 */}
      <Stack.Protected guard={!signedIn}>
        <Stack.Screen name="sign-in" />
      </Stack.Protected>
      {/* 登入了但還沒填暱稱：先填暱稱 */}
      <Stack.Protected guard={signedIn && !hasNickname}>
        <Stack.Screen name="nickname" />
      </Stack.Protected>
      {/* 都完成了：進入主畫面 */}
      <Stack.Protected guard={signedIn && hasNickname}>
        <Stack.Screen name="(tabs)" />
      </Stack.Protected>
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <AuthProvider>
      <StatusBar style="dark" />
      <RootNavigator />
    </AuthProvider>
  );
}
