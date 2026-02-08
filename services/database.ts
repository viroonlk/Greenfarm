// services/database.ts
import * as SQLite from 'expo-sqlite';
import { Chemical, Plot, SprayLog } from '../types';

// 1. เปิดฐานข้อมูล
const db = SQLite.openDatabaseSync('green_farm_v1.db');

// 2. ฟังก์ชันเริ่มระบบ (สร้างตาราง + ใส่ข้อมูล)
export const initDatabase = () => {
  try {
    // สร้างตารางกลุ่มยา (MoA)
    db.execSync(`
      CREATE TABLE IF NOT EXISTS moa_groups (
        code TEXT PRIMARY KEY, 
        name TEXT, 
        risk_color TEXT
      );
    `);

    // สร้างตารางรายชื่อยา (Chemicals)
    db.execSync(`
      CREATE TABLE IF NOT EXISTS chemicals (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        common_name TEXT NOT NULL,
        thai_name TEXT,
        moa_group_code TEXT,
        phi_days INTEGER DEFAULT 7,
        FOREIGN KEY (moa_group_code) REFERENCES moa_groups(code)
      );
    `);

    // สร้างตารางแปลงเกษตร (Plots)
    db.execSync(`
      CREATE TABLE IF NOT EXISTS plots (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        crop_type TEXT,
        area_size REAL
      );
    `);

    // สร้างตารางบันทึกการฉีด (Logs)
    db.execSync(`
      CREATE TABLE IF NOT EXISTS spray_logs (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        plot_id INTEGER,
        chemical_id INTEGER,
        spray_date TEXT,
        note TEXT,
        FOREIGN KEY (plot_id) REFERENCES plots(id),
        FOREIGN KEY (chemical_id) REFERENCES chemicals(id)
      );
    `);

    // เช็คว่ามีข้อมูลยาหรือยัง? ถ้าไม่มีให้ใส่เข้าไป (Seeding)
    const checkData = db.getAllSync('SELECT count(*) as count FROM moa_groups');
    // @ts-ignore
    if (checkData[0].count === 0) {
      seedData();
    }
  } catch (error) {
    console.error('Error init DB:', error);
  }
};

// ฟังก์ชันใส่ข้อมูลตั้งต้น (IRAC Data)
const seedData = () => {
  console.log('🌱 Seeding Data...');
  
  // 1. กลุ่มยา (สีตามมาตรฐาน)
  const groups = [
    ['1A', 'Carbamates', '#FFEB3B'],      // เหลือง
    ['1B', 'Organophosphates', '#FFEB3B'],// เหลือง
    ['2B', 'Fiproles', '#FFEB3B'],        // เหลือง (ฟิโพรนิล)
    ['3A', 'Pyrethroids', '#FFEB3B'],     // เหลือง (ยาน็อค)
    ['4A', 'Neonicotinoids', '#2196F3'],  // น้ำเงิน (ยาดูดซึม)
    ['5',  'Spinosyns', '#2196F3'],       // น้ำเงิน (หนอนดื้อยา)
    ['6',  'Avermectins', '#F44336'],     // แดง (เพลี้ยไฟ/หนอน)
    ['28', 'Diamides', '#4CAF50']         // เขียว (ปลอดภัยสูง)
  ];
  
  groups.forEach(g => {
    db.runSync('INSERT INTO moa_groups (code, name, risk_color) VALUES (?, ?, ?)', [g[0], g[1], g[2]]);
  });

  // 2. รายชื่อยา (Common Name)
  const chemicals = [
    ['Methomyl', 'เมโทมิล', '1A'],
    ['Carbosulfan', 'คาร์โบซัลแฟน', '1A'],
    ['Fipronil', 'ฟิโพรนิล', '2B'], 
    ['Cypermethrin', 'ไซเพอร์เมทริน', '3A'],
    ['Imidacloprid', 'อิมิดาโคลพริด', '4A'],
    ['Dinotefuran', 'ไดโนทีฟูราน', '4A'],
    ['Spinetoram', 'สไปเนโทแรม', '5'],
    ['Abamectin', 'อะบาเมกติน', '6'],
    ['Emamectin benzoate', 'อีมาเมกติน', '6'],
    ['Chlorantraniliprole', 'คลอรานทรานิลิโพรล', '28']
  ];

  chemicals.forEach(c => {
    db.runSync(
      'INSERT INTO chemicals (common_name, thai_name, moa_group_code) VALUES (?, ?, ?)', 
      [c[0], c[1], c[2]]
    );
  });

  // 3. สร้างแปลงตัวอย่าง
  db.runSync('INSERT INTO plots (name, crop_type) VALUES (?, ?)', ['สวนทุเรียน 1', 'ทุเรียน']);
};

// --- ฟังก์ชันเรียกใช้ข้อมูล ---

export const getChemicals = (): Chemical[] => {
  return db.getAllSync<Chemical>(`
    SELECT c.*, m.risk_color 
    FROM chemicals c 
    JOIN moa_groups m ON c.moa_group_code = m.code
    ORDER BY c.moa_group_code
  `);
};

export const getPlots = (): Plot[] => {
  return db.getAllSync<Plot>('SELECT * FROM plots');
};

export const getLastSpray = (plotId: number): SprayLog | null => {
  const result = db.getAllSync<SprayLog>(`
    SELECT s.*, c.thai_name as chemical_name, c.moa_group_code as moa_code, m.risk_color
    FROM spray_logs s
    JOIN chemicals c ON s.chemical_id = c.id
    JOIN moa_groups m ON c.moa_group_code = m.code
    WHERE s.plot_id = ?
    ORDER BY s.spray_date DESC
    LIMIT 1
  `, [plotId]);
  return result.length > 0 ? result[0] : null;
};

export const addSprayLog = (plotId: number, chemicalId: number) => {
  db.runSync(
    'INSERT INTO spray_logs (plot_id, chemical_id, spray_date) VALUES (?, ?, ?)',
    [plotId, chemicalId, new Date().toISOString()]
  );
};

// --- 🔥 หัวใจสำคัญ: ฟังก์ชันเช็คการดื้อยา ---
export const checkRotationSafety = (plotId: number, newChemicalId: number): { isSafe: boolean; message: string } => {
  const lastLog = getLastSpray(plotId);
  const newChems = db.getAllSync<Chemical>(`SELECT * FROM chemicals WHERE id = ?`, [newChemicalId]);
  
  if (!newChems.length) return { isSafe: true, message: '' };
  const newChem = newChems[0];

  if (!lastLog) return { isSafe: true, message: 'เริ่มฉีดพ่นครั้งแรก' };

  // ถ้ากลุ่มเดิมซ้ำกัน -> อันตราย!
  if (lastLog.moa_code === newChem.moa_group_code) {
    return { 
      isSafe: false, 
      message: `ซ้ำกลุ่มเดิม! (${lastLog.moa_code}) ที่เพิ่งใช้ไป` 
    };
  }
  
  return { 
    isSafe: true, 
    message: `เยี่ยม! สลับกลุ่มจาก ${lastLog.moa_code} เป็น ${newChem.moa_group_code}` 
  };
};