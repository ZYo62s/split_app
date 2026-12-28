import { StyleSheet, View } from 'react-native';

import { Body, Screen, Title } from '@/components/ui';
import { useAuth } from '@/lib/auth';
import { colors, spacing } from '@/lib/theme';

export default function HomeScreen() {
  const { profile } = useAuth();

  return (
    <Screen>
      <Title>歡迎，{profile?.nickname}！</Title>
      <View style={styles.card}>
        <Body>✅ 已登入 splitNearn</Body>
        <Body muted>第 2 週開始，這裡會列出「別人欠我」和「我欠別人」。</Body>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.card, borderRadius: 16, padding: spacing.md, gap: spacing.sm },
});
