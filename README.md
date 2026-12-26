> **BCS-preparation-001** প্রজেক্টের কনফিগ বসানো আছে। প্রথমে START-HERE.txt দেখো। নিচের ১ ও ৪ নম্বর ধাপ এই কপির জন্য এড়িয়ে যাও।

# অধ্যয়ন | Google লগইন, Firestore ও Vercel

এটি সরকারি IT, বিসিএস ও ব্যাংকের ২৬ সপ্তাহের প্ল্যানারের আলাদা সংস্করণ। মূল সাইটের কোনো অ্যাকাউন্ট, নোট বা লগইন তথ্য এতে নেই। শুধু তুমি একবার সেটআপ করবে। বন্ধুরা তোমার স্থায়ী লিংক খুলে নিজের Google অ্যাকাউন্টে ঢুকবে।

**অ্যাডমিন চালু করতে ADMIN-GUIDE.txt দেখো।** এই সংস্করণের firestore.rules প্রকাশ করার পর Google দিয়ে লগইন করে নিজের Firebase UID দিয়ে odhyayonAdmin কালেকশনে enabled ফিল্ড boolean true দিয়ে ডকুমেন্ট তৈরি করো। সার্ভারে ডেপ্লয়ের আগে Demo.html খুলে নতুন ফিচার পরীক্ষা করতে পারো।

## ১. Firebase প্রজেক্ট ও Web App

১. [Firebase Console](https://console.firebase.google.com/) খুলে Google দিয়ে ঢোকো। Create a project থেকে নতুন প্রজেক্ট তৈরি করো। উদাহরণ হিসেবে নাম দিতে পারো Odhyayon Study। Spark প্ল্যানেই শুরু করা যাবে। এই কাজের জন্য Analytics বা billing চালু করার প্রয়োজন নেই।
২. Project Overview থেকে Web আইকন (</>) বেছে নাও। আগেই অ্যাপ থাকলে Add app → Web। নাম দাও Odhyayon Web। Firebase Hosting নির্বাচন না করে Register app চাপো।
৩. Firebase SDK-এর Config অংশে firebaseConfig নামে একটি অবজেক্ট পাবে। পরে আবার দেখতে চাইলে Project settings → General → Your apps → Web app → SDK setup and configuration → Config। Console-এ আলাদা করে SDK ইনস্টল করার নির্দেশ এলে সেটি এড়িয়ে যেতে পারো। এই প্রজেক্টে SDK দেওয়া আছে।

## ২. Google Sign-in

১. Build → Authentication → Get started → Sign-in method → Google। দরকার হলে Add new provider থেকে Google বেছে নাও।
২. Enable চালু করে Project support email বেছে নাও। Save করো।
৩. Authentication → Settings → Authorized domains → Add domain থেকে localhost যোগ করো, যদি আগেই না থাকে। এখানে https:// বা পোর্ট নম্বর লিখবে না। লাইভ ডোমেইন পরে যোগ করবে।

## ৩. Firestore ও ডেটার অনুমতি

১. Build → Firestore Database → Create database। Standard edition, Native mode ও (default) ডেটাবেস বেছে নাও, যদি বিকল্পগুলো দেখায়। ব্যবহারকারীদের কাছাকাছি উপযুক্ত অঞ্চল ঠিক করে নাও। Production mode দিয়ে শুরু করো।
২. Firestore Database → Rules খোলো। এই নতুন প্রজেক্টের জন্য ZIP-এর firestore.rules ফাইলটি Notepad-এ খুলে **পুরো লেখা** কপি করো। Console-এ আগের ডিফল্ট লেখাটি সরিয়ে সেটি পেস্ট করে Publish চাপো। আগেই অন্য অ্যাপ আছে এমন প্রজেক্টের নিয়ম ওভাররাইট কোরো না।
৩. কোনো collection হাতে বানাতে হবে না। প্রথম সেভে odhyayonProgress-এর ভেতর Google দিয়ে লগইন করা ব্যবহারকারীর Firebase UID অনুযায়ী ডকুমেন্ট তৈরি হবে। অ্যাপ থেকে প্রত্যেকে কেবল নিজের ডকুমেন্টে কাজ করতে পারবে। প্রজেক্টের প্রশাসকের অ্যাক্সেস আলাদা। লিংক পাওয়া যেকোনো Google ব্যবহারকারী নিবন্ধন করতে পারবে।
৪. ঐচ্ছিকভাবে Firestore → Indexes → Single field থেকে odhyayonProgress-এর data ফিল্ডের indexing বন্ধ করতে পারো। এই অ্যাপ সেই লেখায় সার্চ করে না। নতুন প্রজেক্টে Rules ও Indexes দুটো CLI দিয়ে প্রকাশ করতে চাইলে ফোল্ডার থেকে চালাও। Console-এ নিয়ম প্রকাশ করে থাকলে এ ধাপ এড়িয়ে যেতে পারো।

```sh
npx firebase-tools login
npx firebase-tools deploy --only firestore:rules,firestore:indexes --project YOUR_PROJECT_ID
```

## ৪. হাতে কনফিগ বসানোর সহজ পদ্ধতি

১. ZIP Extract করে odhyayon ফোল্ডার খোলো। Firebase-Setup.html ডাবল ক্লিক করে Chrome বা Edge-এ খোলো। এটি শুধু নিজের কম্পিউটারে চালানোর সেটআপ ফর্ম।
২. প্রথম ধাপের firebaseConfig অংশটি পেস্ট করে “চারটি ঘর পূরণ করো” চাপো। অথবা projectId, apiKey, authDomain, appId নিজে বসাও। কোটেশন বা কমা রাখবে না।
৩. “firebase-web.js নামাও” চাপো। Downloads থেকে ফাইলটি odhyayon ফোল্ডারে package.json-এর পাশে রাখো। আগের firebase-web.js ফাইলটি Replace করো। নামের শেষে (1) বা .txt যেন না থাকে।
৪. এটি Firebase-এর public Web App config। এখানে কোনো ব্যাংক তথ্য, Google পাসওয়ার্ড, service account, private key বা AI secret দেবে না। ডেটার অনুমতি নিয়ন্ত্রণ করে Firestore Rules।

## ৫. কম্পিউটারে চালিয়ে দেখা

[Node.js](https://nodejs.org/) 24 ইনস্টল করো। Windows File Explorer-এ package.json যেখানে আছে সেই ফোল্ডারের address bar-এ cmd লিখে Enter চাপো। কমান্ডগুলো একটির পর একটি চালাও।

```sh
npm ci
npm run check
npm run dev
```

ব্রাউজারে টার্মিনালের Local লিংক খোলো, সাধারণত http://localhost:5173 । index.html ডাবল ক্লিক করলে মূল অ্যাপ চালু হবে না। npm run check শুধু লোকাল কনফিগ দেখে। আসল পরীক্ষা করতে লগইন করে একটি টপিকে টিক দাও, মন্তব্য লেখো। “সেভ হয়েছে” দেখে পেজ রিলোড করো। কাজ শেষে টার্মিনালে Ctrl+C চাপো।

- ফর্ম ব্যবহার না করলে npm ci এর পর npm run setup চালিয়ে ওই চারটি মান দিয়েও ফাইলটি তৈরি করতে পারো। তারপর npm run check ও npm run dev চালাও।
- কনফিগ না থাকলে লোকাল ডেমো শুধু বর্তমান ব্রাউজারে তথ্য রাখে। ব্রাউজারের ডেটা মুছলে ডেমো হারাবে। Vercel-এ কনফিগ ছাড়া প্রকাশ ঠেকাতে বিল্ড থেমে যাবে।
- চাইলে firebase-web.js না বদলে .env.local এবং Vercel-এ FIREBASE_WEB_CONFIG নামে পুরো JSON মানটি দিতে পারো। ফর্মের নিচে JSON তৈরির অপশন আছে। এই মান ফাইলের চেয়ে অগ্রাধিকার পায়। কোনো VITE_ ভেরিয়েবলে গোপন তথ্য রাখবে না।

## ৬. Vercel-এ স্থায়ী লিংক

নিজের [Vercel](https://vercel.com/) অ্যাকাউন্টে ব্যক্তিগত ব্যবহারের জন্য Hobby প্ল্যানে শুরু করতে পারো। নতুন প্রজেক্ট হিসেবে চালু করো। একই ফোল্ডার থেকে চালাও।

```sh
npm run build
npx vercel@latest login
npx vercel@latest --prod
```

ব্রাউজারে অনুমোদন দাও। Set up and deploy হলে Yes, নিজের personal scope, Link to existing project হলে নতুন প্রজেক্টের জন্য No, প্রজেক্টের একটি নাম ও বর্তমান ফোল্ডার ./ বেছে নাও। Framework Vite, build npm run build, output dist। পুরো প্রজেক্ট থেকে ডিপ্লয় করবে। শুধু dist দিলে /api/study থাকবে না।

বিকল্পভাবে GitHub-এর নিজের private repository-তে odhyayon ফোল্ডারের সোর্স রেখে Vercel → Add New → Project → Import করো। Root Directory হবে যেখানে package.json আছে। .env.local বা অন্য secret আপলোড করবে না। ভেরিয়েবল বদলালে Redeploy করো।

**শেষ ধাপটি জরুরি।** Vercel Dashboard → Project → Domains থেকে স্থায়ী Production ডোমেইন কপি করো। যেমন odhyayon-example.vercel.app। Firebase → Authentication → Settings → Authorized domains → Add domain-এ শুধু ডোমেইন বসাও। https://, /study.html, * বা কোনো অস্থায়ী Preview URL দেবে না। নতুন কাস্টম ডোমেইন নিলে সেটিও আলাদা করে যোগ করবে।

এবার স্থায়ী লিংকে প্রথম Google অ্যাকাউন্ট দিয়ে লগইন করে নোট সেভ করো। একই অ্যাকাউন্ট অন্য ডিভাইসে খুলে মিলিয়ে দেখো। এরপর প্রাইভেট উইন্ডোতে অন্য অ্যাকাউন্ট দিয়ে লগইন করো। সেটির নিজস্ব রুটিন দেখাবে। সব ঠিক থাকলে বন্ধুদের শুধু স্থায়ী লিংক পাঠাও।

## ৭. আগের পড়া ও ব্যাকআপ

আগের সাইট বা ডেমো → সেটিংস → ব্যাকআপ নামাও। নতুন সাইটে নিজের Google অ্যাকাউন্টে ঢুকে সেটিংস → ব্যাকআপ ফিরিয়ে আনো থেকে একই JSON ফাইল বেছে নাও। এতে নতুন অ্যাকাউন্টের আগের পড়ার তথ্য প্রতিস্থাপিত হবে। আগে বর্তমান কপিও রেখে দাও। দুই সাইটের মধ্যে স্বয়ংক্রিয় সিঙ্ক নেই।

এখানে সেভের জন্য ইন্টারনেট লাগে। “সেভ হয়েছে” দেখার পর ট্যাব বন্ধ করো। একসঙ্গে দুই ট্যাবে বদলালে বিরোধের সতর্কতা আসতে পারে। সেক্ষেত্রে ব্যাকআপ নিয়ে সর্বশেষ কপি খোলো। প্রতি অ্যাকাউন্টের সেভ করা JSON-এর সীমা ৮৪০,০০০ বাইট। সীমার কাছে গেলে বড় নোট আলাদা ব্যাকআপে রাখো। শেয়ার করা ডিভাইস থেকে লগআউট করো।

## ৮. ঐচ্ছিক AI শিক্ষক

সাধারণ পড়া, নোট, চেকলিস্ট বা বিল্ট-ইন সাপ্তাহিক পরীক্ষার জন্য এই ধাপ লাগবে না। Google লগইন ChatGPT, Gemini বা Claude-এর সাবস্ক্রিপশন বা API ক্রেডিট দেয় না।

AI চালাতে টার্মিনালে একবার চালাও।

```sh
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

পাওয়া ৬৪ অক্ষরের গোপন মান Vercel → Project → Settings → Environment Variables → Production-এ AI_SESSION_SECRET নামে বসিয়ে Redeploy করো। npm run setup আগে চালালে .env.local-এ এই মান তৈরি হয়ে থাকতে পারে। এটি কাউকে পাঠাবে না। এই ফাইল .vercelignore-এ আছে, তাই নিজে থেকে আপলোড হয় না।

লাইভ HTTPS সাইটে ব্যবহারকারীরা আলাদাভাবে নিজের OpenRouter অ্যাকাউন্ট অনুমোদন করবে। ব্যবহারভেদে তাদের ক্রেডিট বা খরচ লাগতে পারে। AI-তে পাঠানো টপিক ও প্রম্পট সংশ্লিষ্ট সেবায় যাবে। সংবেদনশীল তথ্য দেবে না। স্বয়ংক্রিয় মডেল বদল চালু থাকলে সাময়িক কিছু ত্রুটিতে অন্য মডেলে চেষ্টা হয়। একই OpenRouter অ্যাকাউন্টের ক্রেডিট ফুরালে এটি নতুন ক্রেডিট দেয় না। শুধু npm run dev দিয়ে Vercel Function চলে না।

## সমস্যা হলে

| লক্ষণ | কী দেখবে |
| --- | --- |
| ডেমো দেখাচ্ছে | firebase-web.js বদলানো হয়েছে কি না দেখো। dev server আবার চালাও বা Redeploy করো। |
| unauthorized-domain | ঠিক যে ডোমেইনে সাইট খুলেছো সেটি Firebase Authorized domains-এ দাও। |
| popup-blocked | ওই সাইটের popup চালু করে Chrome বা Edge থেকে আবার চেষ্টা করো। |
| লগইন হয় কিন্তু সেভ হয় না | একই প্রজেক্টের (default) ডেটাবেস, published rules, নেট সংযোগ ও Usage দেখো। নিয়ম সবাইকে উন্মুক্ত কোরো না। |
| npm পাওয়া যাচ্ছে না | Node.js ইনস্টল করে নতুন CMD খোলো। |
| AI বন্ধ দেখায় | Vercel-এ AI_SESSION_SECRET ও নতুন Production deployment দেখো। |

পরীক্ষা করতে npm test চালাও। Java ও Firebase CLI প্রস্তুত থাকলে লোকাল নিয়ম পরীক্ষার কমান্ড নিচে দেওয়া হলো।

```sh
npx firebase-tools emulators:exec --only firestore --project demo-odhyayon "node tests/firestore-emulator.mjs"
```

[Google login](https://firebase.google.com/docs/auth/web/google-signin) · [Firestore rules](https://firebase.google.com/docs/firestore/security/rules-conditions) · [Firebase Spark](https://firebase.google.com/docs/projects/billing/firebase-pricing-plans) · [Firestore quota](https://firebase.google.com/docs/firestore/quotas) · [Vercel Hobby](https://vercel.com/docs/plans/hobby)
