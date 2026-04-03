# 🧟 ZombieCoder Test Suite

রিয়েল-টাইম LLM Gateway টেস্টিং স্যুট

## 📋 ওভারভিউ

এই টেস্ট স্যুটে ৩টি মূল টেস্ট রয়েছে:

1. **HTML Interface** (`test.html`) - ব্রাউজার ভিত্তিক ইন্টারফেস
2. **Node.js Stream Test** (`stream-test.js`) - টার্মিনাল ভিত্তিক স্ট্রিমিং টেস্ট
3. **Playwright Browser Test** (`playwright-test.js`) - অটোমেটেড ব্রাউজার টেস্ট

## 🚀 ব্যবহারের নিয়ম

### পূর্বশর্ত

Gateway সার্ভিস চলছে কিনা চেক করুন:
```bash
curl http://127.0.0.1:5000/health
```

### ১. HTML Interface টেস্ট

ব্রাউজারে HTML ফাইলটি খুলুন:
```bash
# Firefox এ খুলুন
firefox home/sahon/zombie/llama_cpp/test/test.html

# অথবা Chrome এ
google-chrome home/sahon/zombie/llama_cpp/test/test.html
```

**ফিচারসমূহ:**
- ✅ রিয়েল-টাইম স্ট্রিমিং দেখুন
- ✅ Response latency পরিমাপ করুন
- ✅ বিভিন্ন মডেল টেস্ট করুন

### ২. Node.js Stream Test (টার্মিনাল)

টার্মিনালে সরাসরি স্ট্রিমিং দেখতে:
```bash
cd home/sahon/zombie/llama_cpp/test
node stream-test.js
```

**আউটপুট উদাহরণ:**
```
╔════════════════════════════════════════════╗
║   🧟 ZombieCoder Real-time Stream Test    ║
╚════════════════════════════════════════════╝

🔍 Checking Gateway health...
✅ Gateway Status: ok
Service: ZombieCoder LLM Orchestrator
Version: 1.0.0

🎯 Test #1/3
Prompt: "Hello! Please introduce yourself in Bengali."

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
📡 Streaming Response:

হ্যালো! আমি ZombieCoder, আপনার AI সহকারী। আমি বাংলায় কথা বলতে পারি...

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
📊 Statistics:
⏱️  Total Time: 2543ms
📦 Chunks Received: 45
📝 Characters: 328
⚡ Speed: 129 chars/sec
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
```

### ৩. Playwright Browser Test

অটোমেটেড ব্রাউজার টেস্ট:
```bash
cd home/sahon/zombie/llama_cpp/test
node playwright-test.js
```

**এই টেস্ট যা করে:**
- ✅ ব্রাউজার চালু করে
- ✅ test.html পেজ লোড করে
- ✅ অটোমেটিক প্রম্পট টাইপ করে
- ✅ Stream Response বাটনে ক্লিক করে
- ✅ রিয়েল-টাইম স্ট্রিমিং টার্মিনালে দেখায়
- ✅ স্ক্রিনশট সংরক্ষণ করে

## 🎯 টেস্ট স্ক্রিপ্ট ফিচারসমূহ

### stream-test.js
- 🔹 সরাসরি HTTP request ব্যবহার করে
- 🔹 রিয়েল-টাইম স্ট্রিমিং টার্মিনালে দেখায়
- 🔹 Performance statistics দেখায়
- 🔹 একাধিক প্রম্পট টেস্ট করে

### playwright-test.js
- 🔹 Playwright MCP ব্যবহার করে
- 🔹 ব্রাউজার অটোমেশন
- 🔹 HTML interface টেস্ট করে
- 🔹 স্ক্রিনশট সংরক্ষণ করে
- 🔹 টার্মিনালে স্ট্রিমিং দেখায়

## 🛠️ কাস্টমাইজেশন

### মডেল পরিবর্তন করতে

`stream-test.js` অথবা `playwright-test.js` ফাইলে:
```javascript
const MODEL_NAME = 'your-model-name.gguf';
```

### Gateway URL পরিবর্তন করতে

```javascript
const GATEWAY_URL = 'http://127.0.0.1:5000';
```

### টেস্ট প্রম্পট পরিবর্তন করতে

```javascript
const testPrompts = [
  "Your custom prompt here...",
  // Add more prompts
];
```

## 📊 আউটপুট ব্যাখ্যা

### Terminal Output
- **Green text**: Streaming response (real-time)
- **Yellow stats**: Performance metrics
- **Cyan header**: Test information

### Statistics
- **Total Time**: মোট সময় (মিলিসেকেন্ডে)
- **Chunks Received**: কতগুলো চাঙ্ক পাওয়া গেছে
- **Characters**: মোট ক্যারেক্টার সংখ্যা
- **Speed**: গড় গতি (chars/sec)

## ⚠️ সাধারণ সমস্যা ও সমাধান

### সমস্যা: "Connection refused"
**সমাধান:**
```bash
# Gateway চালু করুন
cd home/sahon/zombie/llama_cpp/server
npm run dev
```

### সমস্যা: "Model not found"
**সমাধান:**
```bash
# মডেল ফাইল চেক করুন
ls -la home/sahon/zombie/llama_cpp/models/gguf/
```

### সমস্যা: Playwright browser error
**সমাধান:**
```bash
# Playwright browsers install করুন
npx playwright install chromium
```

## 🎯 পরবর্তী পদক্ষেপ

1. **প্রথমে Gateway চালু করুন:**
   ```bash
   cd home/sahon/zombie/llama_cpp/server
   npm run dev
   ```

2. **Node.js Stream Test চালান:**
   ```bash
   node stream-test.js
   ```

3. **Playwright Test চালান:**
   ```bash
   node playwright-test.js
   ```

## 📝 নোট

- সব টেস্ট `http://127.0.0.1:5000` Gateway ব্যবহার করে
- মডেল ফাইল: `qwen2.5-1.5b-instruct-q4_k_m.gguf`
- স্ট্রিমিং enabled: `stream: true`
- Default temperature: `0.7`

---

**🧟 ZombieCoder System** • 100% Local • No Data Collection
