// types.ts
export interface MoaGroup {
  code: string;       // รหัสกลุ่ม (เช่น 1A, 2B)
  name: string;       // ชื่อกลไก
  risk_color: string; // สีแจ้งเตือน
}

export interface Chemical {
  id: number;
  common_name: string; // ชื่อสามัญภาษาอังกฤษ
  thai_name: string;   // ชื่อไทย
  moa_group_code: string; // รหัสกลุ่มยา
  phi_days: number;    // ระยะปลอดภัย (วัน)
  risk_color?: string; // (Join มาจาก MoaGroup)
}

export interface Plot {
  id: number;
  name: string;
  crop_type: string;
  area_size?: number;
}

export interface SprayLog {
  id: number;
  plot_id: number;
  chemical_id: number;
  spray_date: string;
  // ข้อมูลที่ Join มาเพื่อแสดงผล
  chemical_name?: string;
  moa_code?: string;
  risk_color?: string;
}