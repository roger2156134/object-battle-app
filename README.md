# 實物對決 Object Battle

剪刀石頭布變異版：兩個人各拍一個真實物品，AI 判定攻擊力、防禦與屬性，在羅馬競技場對決，結算附毒舌講解（例如沐浴乳太滑害叉子摔倒）。

## 直接玩（網頁版）

開啟 GitHub Pages 連結即可，手機與電腦都能玩（電腦需有鏡頭，把物品拿到鏡頭前拍）：
https://roger2156134.github.io/object-battle-app/

## 玩法

- 雙人輪流拍 / 單人挑戰 AI
- 實物驗證：只接受即時相機、隨機拍攝挑戰、雙角度視差、摩爾紋偵測，疑似翻拍螢幕扣攻擊力
- 拍完第二張自動關閉相機省電
- 屬性相剋：硬、軟、利、鈍、活物、滑、熱、電、食物

## 辨識模式（設定頁切換）

1. 地端小模型（預設）：TensorFlow.js COCO-SSD + MobileNet，照片不離開裝置
2. 地端進階：SmolVLM-256M / 500M（Transformers.js + WebGPU，首次需下載模型）
3. 雲端 Gemini：自備免費 API key（Google AI Studio 取得，遊戲內附教學），key 只存本機 localStorage，燒使用者自己的額度；模型 gemini-3.5-flash-lite，失敗自動降級地端

## 手機 App 版（Capacitor）

```bash
npm install
npx cap add android
npx capacitor-assets generate --android
npx cap sync
npx cap open android
```

AndroidManifest 需手動加 CAMERA 權限。Icon 圖片檔不在 repo 內（需自行放入 assets/icon.png 1024×1024）。

## 雲端 API 測試腳本

```bash
GEMINI_API_KEY=你的key node test-gemini-vision.mjs 圖片路徑
```
