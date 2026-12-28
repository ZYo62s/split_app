import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Body, Button, ErrorText, Input, Screen, Title } from '@/components/ui';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/lib/supabase';
import { spacing } from '@/lib/theme';
import { NICKNAME_MAX_LENGTH, validateNickname } from '@/lib/validation';

export default function NicknameScreen() {
  const { session, profileError, refreshProfile, signOut } = useAuth();
  const [nickname, setNickname] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function handleSave() {
    const result = validateNickname(nickname);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    if (!session) return;
    setBusy(true);
    setError(null);
    const { error: saveError } = await supabase
      .from('profiles')
      .update({ nickname: result.value })
      .eq('id', session.user.id);
    if (saveError) {
      setBusy(false);
      setError('儲存失敗，請稍後再試');
      return;
    }
    // 重新讀取後，畫面會自動切到首頁
    await refreshProfile();
    setBusy(false);
  }

  return (
    <Screen>
      <View style={styles.header}>
        <Title>取個暱稱吧</Title>
        <Body muted>群組裡的朋友會看到這個名字，之後解鎖的稱號也會掛在它後面。</Body>
      </View>
      <Input
        value={nickname}
        onChangeText={setNickname}
        placeholder={`最多 ${NICKNAME_MAX_LENGTH} 個字`}
        maxLength={NICKNAME_MAX_LENGTH * 2}
        autoCorrect={false}
        onSubmitEditing={handleSave}
      />
      {(error ?? profileError) && <ErrorText>{error ?? profileError}</ErrorText>}
      <Button label="開始使用" onPress={handleSave} loading={busy} />
      <Button variant="secondary" label="登出" onPress={signOut} disabled={busy} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { marginTop: spacing.xl, gap: spacing.xs },
});
