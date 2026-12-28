/**
 * 使用者輸入驗證（CLAUDE.md 第 5 節：前端和資料庫都要驗證，文字要限制長度）。
 * 資料庫那邊的對應檢查寫在 supabase/migrations/ 的 check constraint。
 */

/** 暱稱長度上限（字數，中文一個字算一個） */
export const NICKNAME_MAX_LENGTH = 20;
/** Email 長度上限（RFC 5321） */
export const EMAIL_MAX_LENGTH = 254;
/** 驗證碼長度 */
export const OTP_LENGTH = 6;

export type ValidationResult = { ok: true; value: string } | { ok: false; error: string };

/** 用「字」來算長度，避免 emoji 被算成兩個字 */
export function countChars(text: string): number {
  return Array.from(text).length;
}

// 控制字元（換行、tab 等）不能出現在暱稱裡
const CONTROL_CHARS = /[\u0000-\u001F\u007F-\u009F]/;

export function validateNickname(raw: string): ValidationResult {
  const value = raw.trim();
  if (value.length === 0) {
    return { ok: false, error: '請輸入暱稱' };
  }
  if (countChars(value) > NICKNAME_MAX_LENGTH) {
    return { ok: false, error: `暱稱最多 ${NICKNAME_MAX_LENGTH} 個字` };
  }
  if (CONTROL_CHARS.test(value)) {
    return { ok: false, error: '暱稱不能包含換行或特殊控制字元' };
  }
  return { ok: true, value };
}

// 簡單檢查格式就好，真正有沒有這個信箱交給 Supabase 寄信判斷
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateEmail(raw: string): ValidationResult {
  const value = raw.trim().toLowerCase();
  if (value.length === 0) {
    return { ok: false, error: '請輸入 Email' };
  }
  if (value.length > EMAIL_MAX_LENGTH || !EMAIL_PATTERN.test(value)) {
    return { ok: false, error: 'Email 格式不正確' };
  }
  return { ok: true, value };
}

export function validateOtp(raw: string): ValidationResult {
  const value = raw.trim();
  if (!new RegExp(`^\\d{${OTP_LENGTH}}$`).test(value)) {
    return { ok: false, error: `請輸入 ${OTP_LENGTH} 位數字驗證碼` };
  }
  return { ok: true, value };
}
