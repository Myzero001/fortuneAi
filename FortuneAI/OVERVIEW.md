# Fortune AI — Setup & Architecture

เว็บแอปทำนายดวงด้วย AI — ผู้ใช้ login ด้วย Google แล้วกรอกชื่อ วันเกิด และคำถาม
จากนั้นรับคำทำนายแบบมีโครงสร้างที่สร้างโดย Google Gemini คำทำนายถูกเก็บแยกตาม
ผู้ใช้ และแสดงในหน้า history

---

## Architecture Overview

### System design
React single-page app คุยกับ FastAPI backend ผ่าน REST API ตัว backend เป็น
**stateless** — ไม่มี session หรือ database ของตัวเอง; identity มาจาก Firebase
token ที่ผ่านการ verify และข้อมูลทั้งหมดเก็บอยู่บน Firestore

```
  Browser — React 19 SPA (Vite)
   │   Firebase Auth (Google sign-in) ──► Firebase ID token
   │   ทุก request: Authorization: Bearer <ID token>
   ▼
  FastAPI  —  /api/v1  ──► verify token (firebase-admin) ──► uid
   ├── LLMService ────────► Google Gemini 2.5 Flash   (สร้างคำทำนาย)
   └── FirebaseService ───► Firestore  (collection: "fortunes")
```

- **Frontend** — pages (`Home`, `History`) บางลง; logic ของ data + loading/error
  อยู่ใน custom hooks (`useFortune`, `useHistory`, `useAuth`) ใช้ axios client
  ตัวเดียว (`fortuneApi`) เรียก API และแนบ ID token ให้อัตโนมัติ
- **Backend** — routers บาง ๆ ใต้ `/api/v1` ส่งต่อให้ services: `LLMService`
  (Gemini) และ `FirebaseService` (Firestore) มี dependency กลาง
  (`get_current_user`) ที่ verify Firebase ID token แล้วดึง `uid` —
  ทุก endpoint ของผู้ใช้ต้องผ่านอันนี้
- **Managed services** — Google **Gemini 2.5 Flash** สร้างคำทำนาย,
  **Firebase Auth** เป็น identity provider, **Firestore** เป็นที่เก็บข้อมูล

### Data flow — generating a fortune
1. ผู้ใช้ login ด้วย Google; frontend ได้ Firebase **ID token** (เก็บไว้ในเครื่อง
   และส่งเป็น `Bearer` token ทุก request)
2. ผู้ใช้ส่งชื่อ + วันเกิด + คำถาม → `POST /api/v1/fortune`
3. backend verify token แล้วดึง `uid` ออกมา
4. `LLMService` สร้าง prompt, เรียก **Gemini 2.5 Flash**, แล้ว parse JSON ที่ตอบ
   กลับ (`summary`, `career_outlook`, `financial_outlook`,
   `relationship_outlook`, `general_advice`)
5. `FirebaseService` บันทึก record `{ name, date_of_birth, question, response,
   uid, created_at }` ลง collection `fortunes`
6. คำทำนายถูกส่งกลับไปที่ frontend แล้ว render แสดงผล

### Data flow — viewing history
- `GET /api/v1/history` → verify token → คืนเฉพาะ document ที่ `uid` ตรงกับ
  ผู้เรียก (เรียงจากใหม่ไปเก่า)
- `GET /api/v1/history/{id}` → verify token → คืน document เฉพาะเมื่อผู้เรียก
  เป็นเจ้าของ ไม่งั้นตอบ `404`

### Request lifecycle (auth)
Frontend (Firebase Auth) ออก token → axios ส่งเป็น `Bearer` → backend verify
ทุก request → `uid` กำหนดขอบเขตทั้งการเขียนและอ่าน ไม่มีการเข้าถึงข้อมูลผู้ใช้
แบบไม่ได้ login
