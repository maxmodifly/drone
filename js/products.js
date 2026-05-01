// ===== PRODUCT DATABASE =====
const PRODUCTS = [
  // FRAME
  {
    id: 'frame-001', part: 'frame',
    name: 'โครงลำตัว V2 Pro', icon: '🔲',
    desc: 'โครงลำตัวหลัก PETG+CF เสริมความแข็งแรง ทนทานสูง น้ำหนักเบา เหมาะโดรน 10-20L',
    price: 2800, material: 'PETG+Carbon Fiber', weight: '480g',
    tags: ['PETG', 'Carbon Fiber', '10-20L'],
    meshName: 'body'
  },
  {
    id: 'frame-002', part: 'frame',
    name: 'โครงลำตัว Compact X', icon: '🔳',
    desc: 'โครงขนาดกระทัดรัด ABS-CF ระบายความร้อนดี เหมาะโดรน 5-10L',
    price: 1950, material: 'ABS+Carbon Fiber', weight: '320g',
    tags: ['ABS', 'Carbon Fiber', '5-10L'],
    meshName: 'body'
  },

  // ARM
  {
    id: 'arm-001', part: 'arm',
    name: 'แขนโดรน Heavy Duty', icon: '🦾',
    desc: 'แขนโดรน 4 ชิ้น PETG เสริม CF ทนแรงกระแทก กันรังสี UV มอเตอร์รูปแบบ 22xx-24xx',
    price: 1200, material: 'PETG+CF', weight: '280g',
    tags: ['4 ชิ้น', 'UV Resistant', '22xx-24xx'],
    meshName: 'arm'
  },
  {
    id: 'arm-002', part: 'arm',
    name: 'แขนโดรน Slim Carbon', icon: '⚙️',
    desc: 'แขนน้ำหนักเบาพิเศษ Nylon+CF ยืดหยุ่นสูง รองรับมอเตอร์ 2806-4006',
    price: 980, material: 'Nylon+CF', weight: '190g',
    tags: ['4 ชิ้น', 'น้ำหนักเบา', '2806-4006'],
    meshName: 'arm'
  },

  // PROP GUARD
  {
    id: 'guard-001', part: 'prop_guard',
    name: 'กันใบพัด Full Coverage', icon: '🛡️',
    desc: 'กันใบพัดแบบเต็ม PETG ป้องกันการบาดเจ็บและความเสียหาย รองรับใบพัด 21-28 นิ้ว',
    price: 860, material: 'PETG', weight: '360g',
    tags: ['PETG', 'เต็มรอบ', '21-28 นิ้ว'],
    meshName: 'prop_guard'
  },
  {
    id: 'guard-002', part: 'prop_guard',
    name: 'กันใบพัด Cage Pro', icon: '⭕',
    desc: 'กรงใบพัดแบบ Cage ระบายอากาศดี ลดน้ำหนัก ABS รองรับ 18-24 นิ้ว',
    price: 680, material: 'ABS', weight: '240g',
    tags: ['ABS', 'Cage', '18-24 นิ้ว'],
    meshName: 'prop_guard'
  },

  // LANDING
  {
    id: 'land-001', part: 'landing',
    name: 'ขาตั้ง T-Frame Heavy', icon: '🦿',
    desc: 'ขาตั้งทรง T ทนทาน PETG กันกระแทกแรง รองรับน้ำหนัก 25kg รวมถัง',
    price: 750, material: 'PETG', weight: '420g',
    tags: ['PETG', 'T-Frame', '25kg'],
    meshName: 'landing'
  },
  {
    id: 'land-002', part: 'landing',
    name: 'ขาตั้ง Foldable Pro', icon: '🦵',
    desc: 'ขาตั้งพับได้ สะดวกพกพา TPU ดูดซับแรงกระแทก ลงจอดนุ่ม',
    price: 920, material: 'TPU+PETG', weight: '380g',
    tags: ['Foldable', 'TPU', 'กันกระแทก'],
    meshName: 'landing'
  },

  // TANK
  {
    id: 'tank-001', part: 'tank',
    name: 'ถังน้ำยา 10L Smart', icon: '🫙',
    desc: 'ถังน้ำยาเกษตร 10L PETG ทนสารเคมี มีตัวแสดงระดับ ระบบปล่อยน้ำยาแม่นยำ',
    price: 3200, material: 'PETG (Food-safe)', weight: '680g',
    tags: ['10 ลิตร', 'ทนสารเคมี', 'Smart'],
    meshName: 'tank'
  },
  {
    id: 'tank-002', part: 'tank',
    name: 'ถังน้ำยา 16L Pro Max', icon: '🪣',
    desc: 'ถังขนาดใหญ่ 16L ทนสารเคมีสูง ระบบป้องกันรั่ว ปล่อยน้ำยาสม่ำเสมอ',
    price: 4500, material: 'PETG (Food-safe)', weight: '920g',
    tags: ['16 ลิตร', 'Pro Max', 'Anti-leak'],
    meshName: 'tank'
  },

  // CAMERA MOUNT
  {
    id: 'cam-001', part: 'camera_mount',
    name: 'ที่ยึดกล้อง Gimbal 3-Axis', icon: '📷',
    desc: 'ที่ยึดกล้องระบบ Gimbal 3 แกน ลด Vibration ABS+TPU รองรับ Action Cam',
    price: 1450, material: 'ABS+TPU', weight: '180g',
    tags: ['3-Axis', 'Anti-vibration', 'Action Cam'],
    meshName: 'camera_mount'
  },
  {
    id: 'cam-002', part: 'camera_mount',
    name: 'ที่ยึดกล้อง Multi-Angle', icon: '🎥',
    desc: 'ที่ยึดกล้องปรับมุมได้ 0-90° ใส่ได้หลายรุ่น ระบบ Quick Release สะดวกถอดติด',
    price: 890, material: 'PETG', weight: '145g',
    tags: ['0-90°', 'Quick Release', 'Universal'],
    meshName: 'camera_mount'
  }
];

const PART_LABELS = {
  frame: 'โครงลำตัว',
  arm: 'แขนโดรน',
  prop_guard: 'กันใบพัด',
  landing: 'ขาตั้ง',
  tank: 'ถังน้ำยา',
  camera_mount: 'ที่ยึดกล้อง'
};

const PRESET_COLORS = [
  { hex: '#1a1a2e', label: 'ดำมิดนาย' },
  { hex: '#ffffff', label: 'ขาวบริสุทธิ์' },
  { hex: '#ff6b35', label: 'ส้มแดง' },
  { hex: '#00d4ff', label: 'ฟ้าไซยาน' },
  { hex: '#ffd700', label: 'ทองคำ' },
  { hex: '#00ff88', label: 'เขียวนีออน' },
  { hex: '#ff3860', label: 'แดงสด' },
  { hex: '#7c3aed', label: 'ม่วงเข้ม' },
  { hex: '#f97316', label: 'ส้มสด' },
  { hex: '#06b6d4', label: 'ฟ้าสด' },
  { hex: '#10b981', label: 'เขียวมรกต' },
  { hex: '#6b7280', label: 'เทาเงิน' }
];
