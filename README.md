# 🪄 Accio — Digital Product Selling Platform

แพลตฟอร์มขายสินค้าดิจิทัล (บัญชี streaming, Discord Nitro, TikTok Coins ฯลฯ) พร้อม UI สวยงามแบบ Glassmorphism

---

## 📁 โครงสร้างโปรเจค

```
Accio/
├── frontend/                    # React 18 SPA (Vite)
│   ├── public/
│   │   └── accio-icon.svg       # โลโก้ Accio
│   ├── src/
│   │   ├── components/
│   │   │   ├── auth/            # ProtectedRoute, AdminRoute
│   │   │   ├── layout/          # Navbar, AdminLayout, Layout
│   │   │   └── ui/              # ConfirmDialog, PageTransition
│   │   ├── context/             # AuthContext (Firebase Auth)
│   │   ├── firebase/            # config.js, firestoreService.js
│   │   ├── i18n/                # en.js, th.js (ภาษาไทย/อังกฤษ)
│   │   ├── pages/
│   │   │   ├── admin/           # AdminDashboard, AdminProducts, AdminCategories,
│   │   │   │                    # AdminOrders, AdminTopups, AdminUsers, AdminAnnouncements
│   │   │   ├── Home.jsx
│   │   │   ├── Products.jsx
│   │   │   ├── ProductDetail.jsx
│   │   │   ├── Profile.jsx
│   │   │   ├── TopUp.jsx
│   │   │   ├── TopUpHistory.jsx
│   │   │   ├── PurchaseHistory.jsx
│   │   │   ├── Login.jsx
│   │   │   ├── Register.jsx
│   │   │   └── ForgotPassword.jsx
│   │   └── styles/              # index.css (Global theme)
│   ├── .env                     # Firebase config (ห้าม push!)
│   ├── .env.example             # ตัวอย่าง env
│   ├── package.json
│   └── vite.config.js
```

---

## 🛠 Tech Stack

| ส่วน | เทคโนโลยี |
|------|----------|
| Frontend | **React 18** + **Vite** |
| Routing | **React Router v6** |
| Animation | **Framer Motion** |
| Styling | **CSS** (Glassmorphism + Purple gradient) |
| Auth | **Firebase Authentication** (Email/Password) |
| Database | **Cloud Firestore** (asia-southeast3) |
| Storage | **Firebase Storage** |
| Notifications | **react-hot-toast** |
| Icons | **react-icons** (Feather Icons) |
| i18n | Custom LanguageContext (TH/EN) |
| Date | **date-fns** |
---

## 🚀 วิธีติดตั้งและรัน

### 1. Clone โปรเจค
```bash
git clone <repository-url>
cd Accio
```

### 2. ติดตั้ง Dependencies
```bash
cd frontend
npm install
```

### 3. ตั้งค่า Firebase Environment
```bash
# คัดลอกไฟล์ตัวอย่าง
cp .env.example .env
```

แก้ไขไฟล์ `.env` ใส่ค่า Firebase ของคุณ:
```env
VITE_FIREBASE_API_KEY=your-api-key-here
VITE_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your-project-id
VITE_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=123456789
VITE_FIREBASE_APP_ID=1:123456789:web:abcdef
```

> 📌 ค่าเหล่านี้ได้จาก **Firebase Console** > Project Settings > General > Your apps > Web app

### 4. รัน Development Server
```bash
npm run dev
```
เว็บจะเปิดที่ `http://localhost:5173`

ถ้าต้องการกำหนด port และเปิดให้เครื่องอื่นเข้าถึง:
```bash
npx vite --port 3001 --host
```

---

## 📋 คำสั่งทั้งหมด

| คำสั่ง | คำอธิบาย |
|--------|----------|
| `npm run dev` | รัน dev server (hot reload) |
| `npm run build` | Build สำหรับ production → โฟลเดอร์ `dist/` |
| `npm run preview` | Preview build ที่ build แล้ว |
| `npm run lint` | ตรวจสอบ code ด้วย ESLint |

---

## 🌐 Deploy ขึ้น Firebase Hosting

### ติดตั้ง Firebase CLI (ครั้งแรกเท่านั้น)
```bash
npm install -g firebase-tools
```

### Login & Init
```bash
firebase login
firebase init hosting
```
- เลือก `dist` เป็น public directory
- เลือก **Yes** สำหรับ single-page app (rewrite to index.html)

### Build & Deploy
```bash
npm run build
firebase deploy --only hosting
```

จะได้ URL เว็บ: `https://your-project.web.app` 🎉

---

## 🔥 Firebase Collections (Firestore)

| Collection | คำอธิบาย |
|------------|----------|
| `users` | ข้อมูลผู้ใช้ (username, email, balance, role) |
| `products` | สินค้าทั้งหมด (name, price, stock, category_id) |
| `categories` | หมวดหมู่สินค้า |
| `orders` | รายการสั่งซื้อ |
| `topups` | รายการเติมเงิน |
| `announcements` | ประกาศ |
| `product_credentials` | ข้อมูลบัญชี/credentials ของสินค้า |

---

## 👤 บัญชีทดสอบ

| บทบาท | อีเมล | รหัสผ่าน |
|--------|-------|----------|
| Admin | `admin@accio.test` | `Admin1234!` |

---

## 🎨 Design System

- **Color Palette:** Purple-Blue-Pink Gradient (ตาม Accio Icon)
  - Primary: `#9B8BF4` / Accent: `#C084FC` / Gold: `#FFBB55`
  - Gradient: `#7CB8FF → #9B8BF4 → #C084FC → #F0A0D0`
- **Glass Effects:** `backdrop-filter: blur(20px)` + semi-transparent backgrounds
- **Animations:** Framer Motion page transitions, spring hover, orb floating
- **Font:** Inter (Google Fonts)
- **Responsive:** Desktop-first, รองรับ mobile ทุกหน้า

---

## 📱 หน้าเว็บทั้งหมด

### ฝั่งลูกค้า
| หน้า | Path | คำอธิบาย |
|------|------|----------|
| หน้าหลัก | `/` | Hero, ประกาศ, สถิติ, สินค้ายอดนิยม |
| สินค้า | `/products` | ค้นหา, filter หมวดหมู่, product cards |
| รายละเอียดสินค้า | `/products/:id` | รูป, คำอธิบาย, ซื้อสินค้า |
| เติมเงิน | `/topup` | เลือกวิธี, จำนวน, สรุป |
| ประวัติเติมเงิน | `/topup/history` | ตารางรายการเติมเงิน |
| ประวัติซื้อ | `/purchase-history` | รายการสั่งซื้อ + ดูข้อมูลบัญชี |
| โปรไฟล์ | `/profile` | ข้อมูลส่วนตัว, เปลี่ยนรหัสผ่าน |
| เข้าสู่ระบบ | `/login` | Login ด้วย email/password |
| สมัครสมาชิก | `/register` | สร้างบัญชีใหม่ |
| ลืมรหัสผ่าน | `/forgot-password` | Reset password ผ่าน email |

### ฝั่ง Admin (`/admin/*`)
| หน้า | Path | คำอธิบาย |
|------|------|----------|
| Dashboard | `/admin` | สรุปยอดขาย, รายการล่าสุด |
| จัดการสินค้า | `/admin/products` | CRUD สินค้า + จัดการข้อมูลบัญชี |
| จัดการหมวดหมู่ | `/admin/categories` | CRUD หมวดหมู่ |
| จัดการคำสั่งซื้อ | `/admin/orders` | ดู/อัปเดตสถานะ orders |
| จัดการเติมเงิน | `/admin/topups` | อนุมัติ/ปฏิเสธรายการ |
| จัดการผู้ใช้ | `/admin/users` | ดู/แก้ไขข้อมูล users |
| ประกาศ | `/admin/announcements` | CRUD ประกาศ |

---

## ⚠️ หมายเหตุสำคัญ

1. **ไฟล์ `.env` ห้าม push ขึ้น Git!** (อยู่ใน `.gitignore` แล้ว)
2. **Firestore Region:** `asia-southeast3` (Jakarta)
3. **Firestore Mode:** Test mode (ต้องเปลี่ยนเป็น production rules ก่อน deploy จริง)
4. **สต็อกสินค้า:** คำนวณอัตโนมัติจากจำนวน credentials ที่ยังไม่ขาย
5. **ภาษา:** รองรับ ไทย/อังกฤษ สลับได้ที่ Navbar
