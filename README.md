# splitNearn

> split and earn：讓分帳和還錢不再難開口、不再尷尬。看得到誰還沒付錢、一鍵提醒，還錢還能解鎖成就稱號。

這是一個和 AI（Claude）協作開發的個人作品，完整規範見 [CLAUDE.md](CLAUDE.md)，技術決策見 [docs/decisions.md](docs/decisions.md)。

## 技術

- Expo（React Native）＋ Expo Router ＋ TypeScript，用 EAS development build 測試
- Supabase：Email 驗證碼登入、Postgres、Row Level Security

## 在自己電腦上跑起來

1. 安裝 [Node.js](https://nodejs.org)（LTS 版）
2. 下載程式碼並安裝套件：
   ```
   git clone https://github.com/ZYo62s/split_app.git
   cd split_app
   npm install
   ```
3. 把 `.env.example` 複製一份改名為 `.env`，填入 Supabase 的 Project URL 和 publishable key。`.env` 不會被 commit。
4. 把資料表建到 Supabase（只有新增 migration 時才需要做）：
   ```
   npx supabase login
   npx supabase link --project-ref 你的專案代碼
   npx supabase db push
   ```
   專案代碼就是 Project URL 裡 `https://` 和 `.supabase.co` 中間那串。`link` 時會問資料庫密碼，就是建專案時產生的那組。
5. 啟動開發伺服器：`npm start`

常用指令：

| 指令 | 用途 |
| --- | --- |
| `npm test` | 跑單元測試 |
| `npm run typecheck` | TypeScript 型別檢查 |
| `npm run web` | 在瀏覽器預覽（只用來快速看畫面，正式驗收用手機） |

## 開發日誌

### 第 1 週：專案骨架（2026-12-10 ～ 進行中）

**做了什麼**
- 寫好 CLAUDE.md 開發規範，放進 repo
- 建立 Expo 專案：底部 5 個分頁（首頁、群組、新增支出、提醒、個人），除了首頁和個人頁，其他先顯示「即將推出」
- Email 6 位數驗證碼登入 → 第一次登入填暱稱 → 首頁顯示「歡迎，暱稱！」；個人頁可以登出
- Supabase 建 `profiles` 表，同一個 migration 開好 RLS：只能讀、改自己的資料，前端也不能自己改稱號
- 輸入驗證（Email、驗證碼、暱稱長度）有單元測試

**花了多久**：（待填）

**AI 哪裡做錯、我怎麼修正**
- AI 一開始照計畫書用「匿名登入」。我問了「匿名是不是代表沒有公開身分」之後，才弄清楚匿名帳號換手機就找不回來，改成一開始就用 Email 驗證碼綁定帳號。
- AI 原本說寄信服務「第 6 週再處理」，我照著設定時問「要不要先設 custom SMTP」，AI 查了才發現 Supabase 2026 年 6 月起新的免費專案不能改信件範本，沒設 SMTP 根本收不到驗證碼，必須第 1 週就設好。
- AI 在信件範本寫「10 分鐘內有效」，但 Supabase 預設其實是 1 小時，後來更正，並依我的要求改成 15 分鐘。
