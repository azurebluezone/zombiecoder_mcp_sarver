# 🚨 ZombieCoder - সমস্যা ও সমাধান (Problems & Solutions)

## 📋 সমস্যাগুলো চিহ্নিত করা হয়েছে

### ❌ সমস্যা ১: Port 8000 Already in Use (সার্ভার চালু হচ্ছে না)

**টার্মিনাল এরর:**
```
Error: listen EADDRINUSE: address already in use :::8000
```

**কারণ:**
- Port 8000 ইতিমধ্যেই অন্য প্রসেস দখল করে আছে
- সম্ভবত পুরানো সার্ভার প্রসেস বন্ধ হয়নি

**✅ সমাধান:**

#### পদ্ধতি ১: PowerShell Script ব্যবহার করে (সহজ)
```powershell
# এই কমান্ডটি Run as Administrator দিয়ে চালান
.\fix-server-start.bat
```

#### পদ্ধতি ২: ম্যানুয়ালি সমাধান
```powershell
# ১. Port 8000 এ কোন প্রসেস চলছে দেখুন
netstat -ano | findstr :8000

# ২. আউটপুট এমন হবে:
# TCP    0.0.0.0:8000    0.0.0.0:0    LISTENING    12345
# শেষের সংখ্যাটি হলো PID (Process ID)

# ৩. প্রসেসটি বন্ধ করুন
taskkill /PID 12345 /F

# ৪. সার্ভার পুনরায় চালু করুন
cd home/sahon/zombie/\server
node dist/index.js
```

#### পদ্ধতি ৩: ভিন্ন পোর্টে চালানো
```powershell
# .env.local ফাইলে PORT পরিবর্তন করুন অথবা temporary ভাবে চালান
$env:PORT=8001
cd home/sahon/zombie/\server
node dist/index.js
```

---

### ✅ সমস্যা ২: Llama.cpp Admin Panel-এ দেখা যাচ্ছে না

**বর্তমান অবস্থা:**
- Llama.cpp সফলভাবে চালু হয়েছে ✅
- http://127.0.0.1:15000 এ চলছে ✅
- টার্মিনাল লগে healthy দেখাচ্ছে ✅

**কিন্তু:** Admin Panel-এ কোনো status দেখানোর সেকশন ছিল না ❌

**✅ সমাধান:**
Admin Panel (`app/admin/page.tsx`) এ নতুন দুটি কার্ড যোগ করা হয়েছে:
1. **Llama.cpp Server Status Card**
2. **WebSocket Server Status Card**

এখন Admin Panel পেজে গেলেই আপনি দেখতে পাবেন:
- ✅ Llama.cpp চলছে কিনা
- ✅ Endpoint URL (http://127.0.0.1:15000)
- ✅ Model নাম
- ✅ WebSocket connection status
- ✅ Active clients সংখ্যা

**Refresh বাটন** চাপলেই status আপডেট হয়ে যাবে।

---

### ⚠️ সমস্যা ৩: WebSocket চালু হচ্ছে না

**বাস্তবতা:**
- WebSocket Server কোডে আছে ✅ (`server\dist\index.js` লাইন 59-60)
- Server start হলে WebSocket automatically initialize হয় ✅
- কিন্তু Client-side (Frontend) থেকে connection কোড নেই ❌

**সমাধান প্রয়োজন?**
- **না**, যদি শুধুমাত্র HTTP API calls ব্যবহার করেন
- **হ্যাঁ**, যদি real-time updates চান (notifications, live status, etc.)

**ভবিষ্যতে WebSocket Client যোগ করতে চাইলে:**
```typescript
// উদাহরণস্বরূপ, app/providers/page.tsx এ যোগ করতে পারেন
useEffect(() => {
  const ws = new WebSocket('ws://localhost:8000');
  
  ws.onopen = () => {
    console.log('WebSocket connected');
  };
  
  ws.onmessage = (event) => {
    const data = JSON.parse(event.data);
    console.log('Received:', data);
  };
  
  ws.onerror = (error) => {
    console.error('WebSocket error:', error);
  };
  
  return () => {
    ws.close();
  };
}, []);
```

---

## 🎯 সম্পূর্ণ Fix Flow

### ধাপ ১: Port Conflict সমাধান
```powershell
cd home/sahon/zombie/
.\fix-server-start.bat
# অথবা ম্যানুয়ালি:
netstat -ano | findstr :8000
taskkill /PID <PID_NUMBER> /F
```

### ধাপ ২: Server পুনরায় চালু করুন
```powershell
cd home/sahon/zombie/\server
node dist/index.js
```

### ধাপ ৩: Admin Panel চেক করুন
1. ব্রাউজারে যান: `http://localhost:3002/admin`
2. নিচে স্ক্রল করলে দুটি নতুন কার্ড দেখবেন:
   - **Llama.cpp Server** (সবুজ "Running" ব্যাজ থাকলে সফল)
   - **WebSocket Server** (সবুজ "Connected" ব্যাজ থাকলে সফল)

---

## 📊 Status Check Commands

### Llama.cpp চলছে কিনা চেক করতে:
```powershell
curl http://localhost:15000/health
# অথবা
curl http://localhost:15000/v1/models
```

### Backend Server চলছে কিনা চেক করতে:
```powershell
curl http://localhost:8000/health
```

### Port使用情况 চেক করতে:
```powershell
netstat -ano | findstr ":8000"
netstat -ano | findstr ":15000"
```

---

## 🔧 Additional Tips

### ১. Llama.cpp Manual Start
যদি automatic না চলে, তবে ম্যানুয়ালি চালান:
```powershell
home/sahon/zombie/\work\llama\llama-b8184\llama-server \
  --host 127.0.0.1 \
  --port 15000 \
  -m home/sahon/zombie/\llama_cpp\models\qwen2.5-1.5b-instruct-q4_k_m.gguf \
  -c 4096 \
  -t 4
```

### ২. Environment Variables Check
`.env.local` ফাইলে এই variablesগুলো আছে কিনা চেক করুন:
```env
LLAMA_CPP_AUTO_START=true
LLAMA_CPP_FALLBACK_ENABLED=true
LLAMA_CPP_BIN_PATH=work/llama/llama-b8184/llama-server
LLAMA_CPP_MODEL_PATH=llama_cpp/models/qwen2.5-1.5b-instruct-q4_k_m.gguf
LLAMA_CPP_HOST=127.0.0.1
LLAMA_CPP_PORT=15000
```

### ৩. Log Files Check
সমস্যা হলে log files দেখুন:
```powershell
# Server logs
Get-Content home/sahon/zombie/\server\server.log -Tail 50

# Application logs
Get-Content home/sahon/zombie/\logs\combined.log -Tail 50
```

---

## ✅ Summary

| সমস্যা | সমাধান | Status |
|--------|--------|--------|
| Port 8000 conflict | Port খালি করে পুনরায় চালু | ✅ Fix script created |
| Llama.cpp not visible in admin | Admin panel এ status card যোগ | ✅ Code updated |
| WebSocket not connecting | Client code needed (optional) | ⚠️ Optional fix |

---

## 📞 Next Steps

1. **প্রথমে Port 8000 খালি করুন** (fix-server-start.bat চালান)
2. **Server চালু করুন** (`node dist/index.js`)
3. **Admin Panel এ যান** (`http://localhost:3002/admin`)
4. **Llama.cpp এবং WebSocket status চেক করুন**

কোনো সমস্যা হলে জানান! 🚀
