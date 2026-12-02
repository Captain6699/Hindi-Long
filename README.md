# কাকার স্কুটার — Remotion প্রজেক্ট

১৯২০×১০৮০ · ৩০ fps · ২১,৪৫৮ ফ্রেম (১১:৫৪) · ২০৮ শট · ৫ অধ্যায়

## চালানোর ধাপ
```
npm install
npx remotion browser ensure     # একবার, ইন্টারনেট লাগবে (Chrome নামায়)
npm run studio                  # প্রিভিউ, এখানেই আগে দেখে নিন
npm run render:draft            # হাফ-সাইজ খসড়া → out/draft.mp4
npm run render                  # ফুল কোয়ালিটি → out/video.mp4
npm run render:parts            # ভারী মেশিনে ২ মিনিটের টুকরোয় রেন্ডার, শেষে জোড়া
```

## ফাইল
- `public/voice.mp3` আপনার WAV থেকে (mono, 160k)
- `public/subtitles.srt` **আনুমানিক** SRT (নিচে দেখুন)
- `public/fonts/Aparajita.ttf` বাবলের ফন্ট, `Teko-Regular.ttf` বড় ক্যাপশন/অধ্যায় কার্ড
- `public/music/*` আপনার ৮টি ট্র্যাক · `public/sfx/*` নিজে বানানো ১০টি SFX (কপিরাইট-মুক্ত)
- `src/scenes/shots.ts` সব ২০৮ শট। সময় (`a:`) সেকেন্ডে, শট শুরু হয় ওই সেকেন্ডে আর পরের শটের শুরু পর্যন্ত চলে
- `src/audio/Mix.tsx` মিউজিক প্ল্যান ও ডাকিং, `src/audio/sfx.ts` SFX টাইমলাইন
- `src/components/looks.ts` ক্যারেক্টার লুক (একটি নামে একটিই লুক)

## SRT সম্পর্কে
আপনি SRT দেননি, তাই `tools/make_srt.py` ভয়েসের বিরতি ও স্ক্রিপ্টের বাক্য মিলিয়ে বানিয়েছে। ভুল ±০.৩–১ সেকেন্ড হতে পারে (বিশেষ করে ১৬০–২৩০ সেকেন্ডের অংশে)।
আসল SRT থাকলে `public/subtitles.srt` বদলে `npm run prep` চালান। বক্তার ট্যাগ লাগবে: `[tauji]: লাইন`, `[beta]:`, `[techie]:`, `[doctor]:`, `[dadi]:`, `[bahu]:`, বর্ণনায় ট্যাগ নয়।
বাবল ও মুখ নড়া তখন ঠিক হবে। শটের সময় (`shots.ts`) আলাদা, প্রয়োজনে সেখানে সামান্য সরান।

## ফন্ট
`5surendra` ফাইল পাওয়া যায়নি। চাইলে `public/fonts/5surendra.ttf` রেখে `src/config.ts`-এ `FONT_BUBBLE_FILE` বদলান, তারপর `npm run fontcheck`।

## শেষ করার আগে দেখে নিন
- মুখের ঠোঁট-নড়া শুধু সংলাপে (বর্ণনায় নয়)
- ৪৯৮–৫০৯ সেকেন্ডে মিউজিক নীরব ("चाय पी ले, बेटा" এর আগে)
- সব SFX `src/audio/sfx.ts`-এ; অপছন্দের লাইন মুছে দিন

## পুরো ভিডিও রেন্ডার ও ২৮ MB পার্টে ভাগ
এই প্রজেক্ট এক-কোর সার্ভারে পরীক্ষা করা হয়েছে: ফ্রেমপ্রতি ~১.৯ সেকেন্ড, পুরো ভিডিও ~১০–১১ ঘণ্টা। ৮-কোর পিসিতে সাধারণত ১–২ ঘণ্টা।
```
npm install
npx remotion browser ensure
npm run render:all        # ২ মিনিটের টুকরোয় রেন্ডার (CRF 18) → out/video.mp4 → out/parts/ (২৮ MB পার্ট)
```
`out/parts/`-এ থাকবে `video.mp4.part001, 002, ...`, `sha256.txt`, `join.bat`।

### Windows-এ জোড়া লাগানো (ধাপে ধাপে)
1. সব `video.mp4.partNNN` ফাইল এবং `join.bat`, `sha256.txt` একই ফোল্ডারে রাখুন।
2. `join.bat`-এ ডাবল-ক্লিক করুন। অথবা Command Prompt খুলে চালান:
   ```
   cd /d C:\আপনার\ফোল্ডার
   copy /b video.mp4.part* video.mp4
   ```
3. যাচাই: `certutil -hashfile video.mp4 SHA256` — যে মান আসবে তা `sha256.txt`-এর মানের সঙ্গে হুবহু মিলতে হবে।
4. মিললে `video.mp4` চালান। না মিললে কোনো পার্ট অসম্পূর্ণ ডাউনলোড হয়েছে; সেটি আবার নামান।

## পিসি ছাড়া: GitHub-এ ফ্রিতে রেন্ডার (প্রায় ৩০–৬০ মিনিট)
1. github.com-এ নতুন repo বানান (Public হলে সবচেয়ে ভালো), এই ফোল্ডারের সব ফাইল আপলোড করুন (`.github` ফোল্ডারসহ; `node_modules` নয়)।
2. repo-র **Actions** ট্যাবে যান → **Render video (CRF 18)…** → **Run workflow**।
3. ১২টি টুকরো সমান্তরালে রেন্ডার হয়, শেষে নিজে জোড়া লেগে ২৮ MB পার্টে ভাগ হয়।
4. শেষ হলে ওই run-এর পাতার নিচে **Artifacts → video-parts-28MB** ডাউনলোড করুন। zip খুললে পার্ট, `join.bat`, `sha256.txt` পাবেন। তারপর ওপরের Windows ধাপগুলো।
