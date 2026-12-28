import {
  NICKNAME_MAX_LENGTH,
  countChars,
  validateEmail,
  validateNickname,
  validateOtp,
} from '../validation';

describe('validateNickname', () => {
  it('去掉前後空白後接受正常暱稱', () => {
    expect(validateNickname('  小明 ')).toEqual({ ok: true, value: '小明' });
  });

  it('空白暱稱不接受', () => {
    expect(validateNickname('   ').ok).toBe(false);
  });

  it(`剛好 ${NICKNAME_MAX_LENGTH} 個字可以，多一個字不行`, () => {
    expect(validateNickname('字'.repeat(NICKNAME_MAX_LENGTH)).ok).toBe(true);
    expect(validateNickname('字'.repeat(NICKNAME_MAX_LENGTH + 1)).ok).toBe(false);
  });

  it('emoji 算一個字', () => {
    expect(countChars('😀😀')).toBe(2);
    expect(validateNickname('😀'.repeat(NICKNAME_MAX_LENGTH)).ok).toBe(true);
  });

  it('不接受換行等控制字元', () => {
    expect(validateNickname('小\n明').ok).toBe(false);
  });
});

describe('validateEmail', () => {
  it('接受正常 Email，並轉成小寫、去空白', () => {
    expect(validateEmail(' Test@Example.com ')).toEqual({ ok: true, value: 'test@example.com' });
  });

  it.each(['', 'abc', 'a@b', 'a b@c.com', '@example.com'])('不接受「%s」', (input) => {
    expect(validateEmail(input).ok).toBe(false);
  });

  it('太長的 Email 不接受', () => {
    expect(validateEmail(`${'a'.repeat(250)}@x.com`).ok).toBe(false);
  });
});

describe('validateOtp', () => {
  it('接受 6 位數字', () => {
    expect(validateOtp(' 123456 ')).toEqual({ ok: true, value: '123456' });
  });

  it.each(['12345', '1234567', '12a456', ''])('不接受「%s」', (input) => {
    expect(validateOtp(input).ok).toBe(false);
  });
});
