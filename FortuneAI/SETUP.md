# คู่มือติดตั้ง — Fortune AI

วิธีติดตั้งและรัน backend และ frontend บนเครื่องตัวเอง

## สิ่งที่ต้องมีก่อน

- **Python / Fastapi**  (สำหรับ backend)
- **React.js / TypeScript**  (สำหรับ frontend)
- **docker** (สำหรับ container)

## Backend — ติดตั้งและรัน

```bash
cd backend
python -m venv venv
venv\Scripts\activate          # Windows
# source venv/bin/activate     # macOS / Linux
pip install -r requirements.txt
uvicorn app.main:app --reload
```

- รันที่ <http://localhost:8000> · เอกสาร API (Swagger) ที่ `/docs`
- สร้างไฟล์ `backend/.env` ก่อน (ดูหัวข้อ **Environment variables** ด้านล่าง)

## Frontend — ติดตั้งและรัน

```bash
cd frontend
npm install
npm run dev
```

- รันที่ <http://localhost:5173>
- สร้างไฟล์ `frontend/.env` ก่อน (ดูหัวข้อ **Environment variables** ด้านล่าง)

## Environment variables

สร้างไฟล์ `.env` ใน **ทั้งสองโฟลเดอร์** แล้วเติมค่าตามด้านล่าง

### `backend/.env`
```env
GEMINI_API_KEY=
FIREBASE_SERVICE_ACCOUNT_JSON=
```
| ตัวแปร | ใส่อะไร |
|--------|---------|
| `GEMINI_API_KEY` | Google Gemini API key ของคุณ (ขอได้ที่ <https://aistudio.google.com>) |
| `FIREBASE_SERVICE_ACCOUNT_JSON` | ไฟล์ service-account JSON ของ Firebase **ทั้งก้อน วางเป็นบรรทัดเดียว** (Firebase Console → Project Settings → Service accounts → *Generate new private key*) — ต้องคง `\n` ที่อยู่ใน `private_key` ไว้ |

ค่าเสริม (ไม่ใส่ก็ได้): `DEBUG` (ค่าเริ่มต้น `False`), `HOST` (`0.0.0.0`), `PORT` (`8000`)

### `frontend/.env`
```env
VITE_API_URL=http://localhost:8000
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_STORAGE_BUCKET=
VITE_FIREBASE_MESSAGING_SENDER_ID=
VITE_FIREBASE_APP_ID=
```
| ตัวแปร | ใส่อะไร |
|--------|---------|
| `VITE_API_URL` | URL ของ backend — รันในเครื่องให้ใช้ `http://localhost:8000` ตามเดิม |
| `VITE_FIREBASE_*` | ค่า config ของ Firebase **web app** (Firebase Console → Project Settings → General → Your apps → Web app → `firebaseConfig`) |

> ⚠️ service account ของ backend กับ web config ของ frontend ต้องเป็น
> **Firebase project เดียวกัน** และต้องเปิด Google sign-in
> (Authentication → Sign-in method → Google) เพราะแอปบังคับให้ login ก่อนใช้งาน
