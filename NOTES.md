# 📝 Accio — Quick Notes & คำสั่งลัด

---

## 🏃 คำสั่งรันโปรเจค

```bash
# เข้าโฟลเดอร์ frontend
cd c:\Accio\frontend

# รัน dev server (ปกติ)
npm run dev

# รัน dev server + กำหนด port + เปิด network access
npx vite --port 3001 --host

# Build สำหรับ production
npm run build

# Preview ไฟล์ที่ build แล้ว
npm run preview

# ตรวจ code ด้วย ESLint
npm run lint
```

---

## 📦 ติดตั้ง Packages

```bash
# ติดตั้งทั้งหมด (ครั้งแรก)
npm install

# เพิ่ม package ใหม่
npm install <package-name>

# เพิ่ม dev dependency
npm install -D <package-name>
```

### Packages ที่ใช้อยู่:
| Package | ใช้ทำอะไร |
|---------|----------|
| `react` | UI Library |
| `react-dom` | React DOM renderer |
| `react-router-dom` | Routing (SPA) |
| `firebase` | Auth + Firestore + Storage |
| `framer-motion` | Animations |
| `react-hot-toast` | Toast notifications |
| `react-icons` | Icons (Feather set) |
| `date-fns` | จัดรูปแบบวันที่ |
| `axios` | HTTP client (เก็บไว้แต่ไม่ได้ใช้แล้ว) |

---

## 🔥 Firebase คำสั่ง

```bash
# ติดตั้ง Firebase CLI (ครั้งแรก)
npm install -g firebase-tools

# Login
firebase login

# เริ่มต้น Firebase ในโปรเจค
firebase init

# Deploy hosting
npm run build
firebase deploy --only hosting

# Deploy Firestore rules
firebase deploy --only firestore:rules

# เปิด Firebase Console ในเบราว์เซอร์
firebase open
```

---

## 🗄 Firebase Console Links

- **Console:** https://console.firebase.google.com/project/accio-a151f
- **Firestore:** https://console.firebase.google.com/project/accio-a151f/firestore
- **Auth:** https://console.firebase.google.com/project/accio-a151f/authentication
- **Hosting:** https://console.firebase.google.com/project/accio-a151f/hosting

---

## 👤 บัญชีทดสอบ

| บทบาท | อีเมล | รหัสผ่าน |
|--------|-------|----------|
| Admin | `admin@accio.test` | `Admin1234!` |

---

## 📁 ไฟล์สำคัญ

| ไฟล์ | คำอธิบาย |
|------|----------|
| `src/firebase/config.js` | Firebase config + exports (auth, db, storage) |
| `src/firebase/firestoreService.js` | ฟังก์ชันทั้งหมดที่คุยกับ Firestore |
| `src/context/AuthContext.jsx` | จัดการ login/logout/user state |
| `src/context/LanguageContext.jsx` | จัดการ i18n (TH/EN) |
| `src/i18n/th.js` | คำแปลภาษาไทย (~340 keys) |
| `src/i18n/en.js` | คำแปลภาษาอังกฤษ |
| `src/styles/index.css` | Global CSS + design variables |
| `src/App.jsx` | Routes ทั้งหมด |
| `.env` | Firebase config (ห้าม push!) |

---

## 🎨 Color Palette

```
Primary:     #9B8BF4  (ม่วง)
Primary Light: #B8ABFF
Primary Dark:  #7C6DD8
Accent:      #C084FC  (ม่วงอ่อน)
Gold:        #FFBB55  (ทอง)
Gradient:    #7CB8FF → #9B8BF4 → #C084FC → #F0A0D0
```

---

## 🔧 แก้ปัญหาที่พบบ่อย

### Vite ไม่รัน
```bash
# ลอง clear cache
npx vite --force

# หรือลบ node_modules แล้วติดตั้งใหม่
rm -rf node_modules
npm install
```

### Firestore permission denied
- เช็คว่า Firestore อยู่ใน **test mode** หรือยัง
- ไป Firebase Console > Firestore > Rules > เปลี่ยนเป็น:
```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      allow read, write: if true;
    }
  }
}
```
> ⚠️ ใช้แค่ตอน dev เท่านั้น! Production ต้องเขียน rules ให้ปลอดภัย

### Firebase Auth error
- เช็คว่า `.env` มีค่า Firebase config ครบถ้วน
- เช็คว่า **Email/Password** provider เปิดใน Firebase Console > Authentication > Sign-in method

### Port ซ้ำ
```bash
# ใช้ port อื่น
npx vite --port 3002 --host
```

---

## 📐 โครงสร้าง Firestore Document

### users
```json
{
  "username": "string",
  "email": "string",
  "balance": 0,
  "role": "user | admin",
  "createdAt": "timestamp"
}
```

### products
```json
{
  "name": "string",
  "description": "string",
  "price": 0,
  "stock": 0,
  "category_id": "string",
  "image_url": "string",
  "is_active": true,
  "is_preorder": false,
  "createdAt": "timestamp"
}
```

### product_credentials
```json
{
  "product_id": "string",
  "fields": { "username": "xxx", "password": "yyy", ... },
  "status": "available | sold",
  "order_id": "string | null",
  "sold_at": "timestamp | null",
  "createdAt": "timestamp"
}
```

### orders
```json
{
  "user_id": "string",
  "product_id": "string",
  "product_name": "string",
  "quantity": 1,
  "total_price": 0,
  "status": "completed | pending | cancelled",
  "credentials": [],
  "createdAt": "timestamp"
}
```

### topups
```json
{
  "user_id": "string",
  "amount": 0,
  "fee": 0,
  "net_amount": 0,
  "method": "string",
  "status": "pending | approved | rejected",
  "txn_id": "string",
  "createdAt": "timestamp"
}
```

---

*อัปเดตล่าสุด: กุมภาพันธ์ 2026*
