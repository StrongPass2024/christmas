# Christmas Tree

แอนิเมชันต้นคริสต์มาสสามมิติจากตัวอักษร สร้างด้วย React, Canvas 2D, Tailwind CSS และ Vite ลากบนหน้าจอเพื่อหมุน หรือโฟกัสที่ภาพแล้วใช้ลูกศรซ้ายและขวา ปุ่มด้านล่างใช้หยุด เล่นต่อ และเริ่มฉากใหม่ หากตั้งค่าลดการเคลื่อนไหวไว้ เว็บจะแสดงต้นไม้ที่ตกแต่งเสร็จแล้วตั้งแต่เปิดหน้า

## เปิดบนเครื่อง

ใช้ Node.js 22.12 ขึ้นไป เปิดเทอร์มินัลในโฟลเดอร์ที่มี `package.json` แล้วรัน

```sh
npm ci
npm run dev
```

เปิด URL ที่ Vite แสดง หากต้องการตรวจรุ่น production ให้รัน `npm run build` แล้วรัน `npm run preview`

## นำขึ้น GitHub Pages

1. สร้าง repository บน GitHub และใช้สาขา `main`
2. ใน repository ไปที่ **Settings → Pages → Build and deployment → Source** แล้วเลือก **GitHub Actions**
3. นำไฟล์ทั้งหมดในโฟลเดอร์โปรเจกต์ขึ้นที่ราก repository รวมโฟลเดอร์ `.github/workflows` และไฟล์ `package-lock.json` ด้วย
4. เมื่อ push เข้า `main` ระบบจะติดตั้งแพ็กเกจ สร้างเว็บจากซอร์ส และเผยแพร่ไปยัง GitHub Pages ดูลิงก์เว็บได้จากงาน **Publish to GitHub Pages** ในแท็บ **Actions**
5. หากเปิดการตั้งค่า Pages หลัง push ครั้งแรก ให้เปิด workflow เดิมแล้วกด **Run workflow**

โปรเจกต์ใช้เส้นทางไฟล์สัมพัทธ์ จึงใช้ได้ทั้งกับโดเมนหลักและ URL ที่มีชื่อ repository ต่อท้ายโดยไม่ต้องแก้ค่า base

[คู่มือ GitHub Pages สำหรับ Vite](https://vite.dev/guide/static-deploy.html#github-pages)
