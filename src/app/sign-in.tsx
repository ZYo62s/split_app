import { useEffect, useState } from 'react';
import { KeyboardAvoidingView, Platform, StyleSheet, View } from 'react-native';

import { Body, Button, ErrorText, Input, Screen, Title } from '@/components/ui';
import { supabase } from '@/lib/supabase';
import { spacing } from '@/lib/theme';
import { OTP_LENGTH, validateEmail, validateOtp } from '@/lib/validation';

// Supabase 預設同一個信箱 60 秒內只能再寄一次
const RESEND_SECONDS = 60;

function isRateLimited(error: { status?: number }) {
  return error.status === 429;
}

export default function SignInScreen() {
  const [step, setStep] = useState<'email' | 'code'>('email');
  const [emailInput, setEmailInput] = useState('');
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [cooldown, setCooldown] = useState(0);

  // 重新寄送的倒數
  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setTimeout(() => setCooldown((s) => s - 1), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  async function sendCode(target: string) {
    setBusy(true);
    setError(null);
    const { error: sendError } = await supabase.auth.signInWithOtp({
      email: target,
      options: { shouldCreateUser: true },
    });
    setBusy(false);
    if (sendError) {
      setError(isRateLimited(sendError) ? '寄太多次了，請過一下子再試' : '驗證碼寄送失敗，請稍後再試');
      return false;
    }
    setCooldown(RESEND_SECONDS);
    return true;
  }

  async function handleSendCode() {
    const result = validateEmail(emailInput);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setEmail(result.value);
    if (await sendCode(result.value)) {
      setCode('');
      setStep('code');
    }
  }

  async function handleVerify() {
    const result = validateOtp(code);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setBusy(true);
    setError(null);
    const { error: verifyError } = await supabase.auth.verifyOtp({
      email,
      token: result.value,
      type: 'email',
    });
    setBusy(false);
    if (verifyError) {
      setError(isRateLimited(verifyError) ? '嘗試太多次了，請過一下子再試' : '驗證碼錯誤或已過期，請再確認一次');
    }
    // 成功的話不用做事：登入狀態改變後，畫面會自動切到下一頁
  }

  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Screen>
        <View style={styles.header}>
          <Title>splitNearn</Title>
          <Body muted>分帳不尷尬，還錢還能拿成就</Body>
        </View>

        {step === 'email' ? (
          <View style={styles.form}>
            <Body>輸入 Email，我們會寄 {OTP_LENGTH} 位數驗證碼給你，不用設定密碼。</Body>
            <Input
              value={emailInput}
              onChangeText={setEmailInput}
              placeholder="you@example.com"
              keyboardType="email-address"
              autoCapitalize="none"
              autoComplete="email"
              textContentType="emailAddress"
              autoCorrect={false}
              maxLength={254}
              onSubmitEditing={handleSendCode}
            />
            {error && <ErrorText>{error}</ErrorText>}
            <Button label="寄送驗證碼" onPress={handleSendCode} loading={busy} />
          </View>
        ) : (
          <View style={styles.form}>
            <Body>驗證碼已寄到 {email}，請在 15 分鐘內輸入。沒收到的話看一下垃圾郵件。</Body>
            <Input
              value={code}
              onChangeText={(text) => setCode(text.replace(/\D/g, ''))}
              placeholder="123456"
              keyboardType="number-pad"
              autoComplete="one-time-code"
              textContentType="oneTimeCode"
              maxLength={OTP_LENGTH}
              style={styles.codeInput}
              onSubmitEditing={handleVerify}
            />
            {error && <ErrorText>{error}</ErrorText>}
            <Button label="登入" onPress={handleVerify} loading={busy} />
            <Button
              variant="secondary"
              label={cooldown > 0 ? `重新寄送（${cooldown} 秒）` : '重新寄送驗證碼'}
              onPress={() => sendCode(email)}
              disabled={cooldown > 0 || busy}
            />
            <Button
              variant="secondary"
              label="換一個 Email"
              onPress={() => {
                setStep('email');
                setError(null);
              }}
              disabled={busy}
            />
          </View>
        )}
      </Screen>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  header: { marginTop: spacing.xl, marginBottom: spacing.lg, gap: spacing.xs },
  form: { gap: spacing.md },
  codeInput: { fontSize: 28, letterSpacing: 8, textAlign: 'center' },
});
