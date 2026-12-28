import { StyleSheet, View } from 'react-native';

import { Body, Button, Screen, Title } from '@/components/ui';
import { useAuth } from '@/lib/auth';
import { colors, spacing } from '@/lib/theme';

export default function ProfileScreen() {
  const { profile, session, signOut } = useAuth();

  return (
    <Screen>
      <Title>{profile?.nickname}</Title>
      <View style={styles.card}>
        <Body muted>登入信箱</Body>
        <Body>{session?.user.email}</Body>
      </View>
      <View style={styles.card}>
        <Body muted>成就牆和自選稱號預計第 5 週完成。</Body>
      </View>
      <Button variant="secondary" label="登出" onPress={signOut} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.card, borderRadius: 16, padding: spacing.md, gap: spacing.xs },
});
