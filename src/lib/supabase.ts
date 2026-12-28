import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';
import { AppState, Platform } from 'react-native';

// 這兩個值從 .env 讀進來（CLAUDE.md 第 5 節：密鑰不能寫在程式碼裡）。
// 只能用 publishable key（舊名 anon key），絕對不能用 secret / service_role key。
const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

if (!supabaseUrl || !supabaseKey) {
  throw new Error(
    '找不到 Supabase 設定。請把 .env.example 複製成 .env，填好 EXPO_PUBLIC_SUPABASE_URL 和 EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY 後重新啟動。',
  );
}

export const supabase = createClient(supabaseUrl, supabaseKey, {
  auth: {
    // 登入狀態存在手機裡，關掉 APP 再打開還是登入中
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});

// APP 在前景時才自動更新登入憑證，切到背景就暫停（Supabase 官方建議的 React Native 寫法）
if (Platform.OS !== 'web') {
  AppState.addEventListener('change', (state) => {
    if (state === 'active') {
      supabase.auth.startAutoRefresh();
    } else {
      supabase.auth.stopAutoRefresh();
    }
  });
}
