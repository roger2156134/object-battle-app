#!/usr/bin/env node
/**
 * 測試雲端 AI API（Google Gemini）圖片辨識是否可行。
 *
 * 用法：
 *   1. 到 Google AI Studio（https://aistudio.google.com）免費拿 Gemini API key
 *   2. 設定環境變數：export GEMINI_API_KEY="你的金鑰"
 *   3. 執行：node test-gemini-vision.mjs <圖片路徑>
 *      例如：node test-gemini-vision.mjs ./photo.jpg
 *
 * 沒設定金鑰時只印使用說明，不會報錯結束。
 * 金鑰只從環境變數讀，不寫進程式碼、不印出來。
 */
import { readFileSync, existsSync } from 'node:fs';
import { extname } from 'node:path';

const MODEL = process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite';
const ENDPOINT = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`;

const MIME = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.heic': 'image/heic',
  '.heif': 'image/heif',
};

function usage() {
  console.log([
    '=== Gemini 圖片辨識測試 ===',
    '',
    '還沒設定 GEMINI_API_KEY，先這樣做：',
    '1. 開 https://aistudio.google.com ，用 Google 帳號登入',
    '2. 點「Get API key」→「Create API key」，複製金鑰',
    '3. 在終端機設定：export GEMINI_API_KEY="你的金鑰"',
    '4. 執行：node test-gemini-vision.mjs <圖片路徑>',
    '',
    `將呼叫的 endpoint：POST ${ENDPOINT}`,
    '認證方式：x-goog-api-key header（金鑰不放網址、不寫進程式）',
    '送圖方式：contents[].parts[] 裡放 { inlineData: { mimeType, data: base64 } }',
  ].join('\n'));
}

const apiKey = process.env.GEMINI_API_KEY;
const imagePath = process.argv[2];

if (!apiKey) {
  usage();
  process.exit(0);
}

if (!imagePath || !existsSync(imagePath)) {
  console.error('請給圖片路徑，例如：node test-gemini-vision.mjs ./photo.jpg');
  process.exit(1);
}

const mimeType = MIME[extname(imagePath).toLowerCase()];
if (!mimeType) {
  console.error(`不支援的圖片格式：${extname(imagePath)}（支援 jpg/png/webp/heic）`);
  process.exit(1);
}

const base64 = readFileSync(imagePath).toString('base64');

const prompt = [
  '這是一張實物照片，來自拍照對戰遊戲。請辨識照片中央的主要物品，',
  '只回傳 JSON，不要其他文字，格式：',
  '{"name":"物品繁體中文名","attack":0到100整數,"defense":0到100整數,',
  '"attribute":"硬/軟/利/鈍/活物/滑/熱/電/食物 其中一個",',
  '"reason":"一句好笑的繁體中文說明，為什麼這個物品在對戰中厲害或弱"}',
].join('');

const body = {
  contents: [
    {
      parts: [
        { text: prompt },
        { inlineData: { mimeType, data: base64 } },
      ],
    },
  ],
  generationConfig: { responseMimeType: 'application/json' },
};

console.log(`送出辨識請求：${imagePath}（${mimeType}）→ ${MODEL} …`);

const res = await fetch(ENDPOINT, {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'x-goog-api-key': apiKey,
  },
  body: JSON.stringify(body),
});

const json = await res.json().catch(() => null);

if (!res.ok) {
  console.error(`API 回傳錯誤 HTTP ${res.status}：`);
  console.error(JSON.stringify(json, null, 2));
  process.exit(1);
}

// 回傳結構：candidates[0].content.parts[].text
const text = json?.candidates?.[0]?.content?.parts
  ?.map((p) => p.text || '')
  .join('')
  .trim();

if (!text) {
  console.error('API 有回傳但沒有文字內容，完整回應：');
  console.error(JSON.stringify(json, null, 2));
  process.exit(1);
}

console.log('--- 模型原始回覆 ---');
console.log(text);

try {
  const parsed = JSON.parse(text);
  console.log('--- 解析後 ---');
  console.log(`物品：${parsed.name}`);
  console.log(`攻擊：${parsed.attack}　防禦：${parsed.defense}　屬性：${parsed.attribute}`);
  console.log(`說明：${parsed.reason}`);
} catch {
  console.log('（回覆不是純 JSON，遊戲端需再做容錯解析）');
}
