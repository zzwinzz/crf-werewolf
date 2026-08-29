import { Role } from '../types';

export const ALL_ROLES: Role[] = [
  {
    id: 'werewolf',
    nameTh: 'มนุษย์หมาป่า',
    nameEn: 'Werewolf',
    team: 'WEREWOLF',
    teamNameTh: 'ฝ่ายหมาป่า',
    badgeColor: 'from-red-600 to-rose-900 border-red-500',
    iconName: 'Moon',
    descriptionTh: 'ตื่นขึ้นมาในตอนกลางคืนพร้อมกับฝูงหมาป่าเพื่อเลือกฆ่าชาวบ้าน 1 คนในแต่ละคืน ชนะเมื่อจำนวนหมาป่าเท่ากับหรือมากกว่าชาวบ้าน',
    nightOrder: 40,
    hasNightAction: true,
    isUnique: false,
    defaultCount: 2,
    wakeScriptTh: 'มนุษย์หมาป่าทุกตัว ลืมตาขึ้นมา สบตากัน และส่งสัญญาณเลือกเหยื่อ 1 คนที่ต้องการกำจัดในคืนนี้',
    actionScriptTh: 'มนุษย์หมาป่า จงตกลงเลือกเหยื่อ 1 คนอย่างเงียบๆ...',
    sleepScriptTh: 'มนุษย์หมาป่า หลับตาลงได้'
  },
  {
    id: 'seer',
    nameTh: 'ผู้หยั่งรู้ (หมอดู)',
    nameEn: 'Seer',
    team: 'VILLAGE',
    teamNameTh: 'ฝ่ายชาวบ้าน',
    badgeColor: 'from-indigo-600 to-purple-900 border-indigo-500',
    iconName: 'Eye',
    descriptionTh: 'สามารถตรวจสอบบทบาทหรือฝ่ายของผู้เล่น 1 คนในแต่ละคืน เพื่อหาว่าใครคือมนุษย์หมาป่า',
    nightOrder: 20,
    hasNightAction: true,
    isUnique: true,
    defaultCount: 1,
    wakeScriptTh: 'ผู้หยั่งรู้ ลืมตาขึ้นมา และชี้เลือกผู้เล่น 1 คนที่คุณต้องการตรวจสอบสถานะ',
    actionScriptTh: 'ผู้หยั่งรู้ กำลังตรวจสอบจิตวิญญาณของผู้เล่น...',
    sleepScriptTh: 'ผู้หยั่งรู้ รับทราบผลแล้ว หลับตาลงได้'
  },
  {
    id: 'doctor',
    nameTh: 'หมอ (ผู้พิทักษ์)',
    nameEn: 'Doctor',
    team: 'VILLAGE',
    teamNameTh: 'ฝ่ายชาวบ้าน',
    badgeColor: 'from-emerald-600 to-teal-900 border-emerald-500',
    iconName: 'ShieldPlus',
    descriptionTh: 'เลือกปกป้องผู้เล่น 1 คนในแต่ละคืน (สามารถเลือกตัวเองได้) หากคนนั้นถูกหมาป่าโจมตี จะไม่ตายในคืนนั้น',
    nightOrder: 60,
    hasNightAction: true,
    isUnique: true,
    defaultCount: 1,
    wakeScriptTh: 'หมอผู้พิทักษ์ ลืมตาขึ้นมา และเลือกผู้เล่น 1 คนที่คุณต้องการปกป้องในค่ำคืนนี้',
    actionScriptTh: 'หมอกำลังร่ายมนตร์คุ้มครอง...',
    sleepScriptTh: 'หมอผู้พิทักษ์ ได้ทำการรักษาแล้ว หลับตาลงได้'
  },
  {
    id: 'witch',
    nameTh: 'แม่มด',
    nameEn: 'Witch',
    team: 'VILLAGE',
    teamNameTh: 'ฝ่ายชาวบ้าน',
    badgeColor: 'from-purple-600 to-fuchsia-950 border-purple-500',
    iconName: 'Sparkles',
    descriptionTh: 'มียาวิเศษ 2 ขวด ใช้ได้ขวดละ 1 ครั้งตลอดทั้งเกม: ยาชุบชีวิต (ช่วยคนที่ถูกหมาป่าฆ่า) และยาพิษ (เลือกฆ่าใครก็ได้ 1 คน)',
    nightOrder: 50,
    hasNightAction: true,
    isUnique: true,
    defaultCount: 1,
    wakeScriptTh: 'แม่มด ลืมตาขึ้นมา คุณต้องการใช้ยาชุบชีวิต หรือต้องการใช้ยาพิษกับใครหรือไม่',
    actionScriptTh: 'แม่มดกำลังตัดสินใจใช้ยาปรุงวิเศษ...',
    sleepScriptTh: 'แม่มด ตัดสินใจเสร็จสิ้นแล้ว หลับตาลงได้'
  },
  {
    id: 'hunter',
    nameTh: 'นายพราน',
    nameEn: 'Hunter',
    team: 'VILLAGE',
    teamNameTh: 'ฝ่ายชาวบ้าน',
    badgeColor: 'from-amber-600 to-orange-950 border-amber-500',
    iconName: 'Crosshair',
    descriptionTh: 'เมื่อนายพรานเสียชีวิต (ไม่ว่าจะถูกหมาป่าฆ่า ถูกแม่มดวางยา หรือถูกชาวบ้านโหวตประหาร) มีสิทธิ์ยิงปืนสังหารผู้เล่นอื่น 1 คนทันทีก่อนตาย',
    nightOrder: 0,
    hasNightAction: false,
    isUnique: true,
    defaultCount: 1,
    wakeScriptTh: '',
    actionScriptTh: '',
    sleepScriptTh: ''
  },
  {
    id: 'cupid',
    nameTh: 'กามเทพ (คิวปิด)',
    nameEn: 'Cupid',
    team: 'VILLAGE',
    teamNameTh: 'ฝ่ายชาวบ้าน',
    badgeColor: 'from-pink-600 to-rose-950 border-pink-500',
    iconName: 'Heart',
    descriptionTh: 'ตื่นขึ้นมาในคืนแรกคืนเดียว เพื่อยิงศรรักเชื่อมผู้เล่น 2 คนเป็นคู่รัก หากฝ่ายหนึ่งตาย อีกฝ่ายจะตรอมใจตายตามทันที! (หากคนหนึ่งเป็นหมาป่าและอีกคนเป็นชาวบ้าน ทั้งคู่จะกลายเป็นฝ่ายคู่รักที่ต้องชนะร่วมกัน)',
    nightOrder: 10,
    hasNightAction: true,
    isUnique: true,
    defaultCount: 0,
    wakeScriptTh: 'กามเทพ ลืมตาขึ้นมาในคืนแรกนี้ และเลือกผู้เล่น 2 คนให้ตกหลุมรักผูกชะตากรรมร่วมกัน',
    actionScriptTh: 'กามเทพ กำลังยิงศรรักผูกดวงวิญญาณสองดวง...',
    sleepScriptTh: 'กามเทพ ทำหน้าที่เสร็จสิ้นแล้ว หลับตาลงได้'
  },
  {
    id: 'bodyguard',
    nameTh: 'บอดี้การ์ด',
    nameEn: 'Bodyguard',
    team: 'VILLAGE',
    teamNameTh: 'ฝ่ายชาวบ้าน',
    badgeColor: 'from-blue-600 to-cyan-950 border-blue-500',
    iconName: 'Shield',
    descriptionTh: 'เลือกปกป้องผู้เล่น 1 คนในแต่ละคืน (ห้ามเลือกปกป้องคนเดิมซ้ำ 2 คืนติด)',
    nightOrder: 30,
    hasNightAction: true,
    isUnique: true,
    defaultCount: 0,
    wakeScriptTh: 'บอดี้การ์ด ลืมตาขึ้นมา และเลือกผู้เล่น 1 คนที่คุณจะคุ้มกันในคืนนี้',
    actionScriptTh: 'บอดี้การ์ด กำลังยืนเฝ้าระวังภัย...',
    sleepScriptTh: 'บอดี้การ์ด หลับตาลงได้'
  },
  {
    id: 'spellcaster',
    nameTh: 'ผู้ร่ายมนตร์ใบ้ (Spellcaster)',
    nameEn: 'Spellcaster',
    team: 'VILLAGE',
    teamNameTh: 'ฝ่ายชาวบ้าน',
    badgeColor: 'from-violet-600 to-purple-950 border-violet-500',
    iconName: 'VolumeX',
    descriptionTh: 'ในแต่ละคืน สามารถเลือกผู้เล่น 1 คนเพื่อร่ายมนตร์สะกดใบ้ ผู้เล่นที่ถูกสะกดจะไม่สามารถพูดคุยหรือออกเสียงใดๆ ได้เลยตลอดช่วงสนทนากลางวันในวันรุ่งขึ้น (แต่ยังสามารถยกมือโหวตได้)',
    nightOrder: 35,
    hasNightAction: true,
    isUnique: true,
    defaultCount: 0,
    wakeScriptTh: 'ผู้ร่ายมนตร์ใบ้ ลืมตาขึ้นมา และเลือกผู้เล่น 1 คนที่คุณต้องการสาปใบ้ไม่ให้พูดในวันพรุ่งนี้',
    actionScriptTh: 'ผู้ร่ายมนตร์ใบ้ กำลังร่ายมนตร์สะกดปิดปาก...',
    sleepScriptTh: 'ผู้ร่ายมนตร์ใบ้ ร่ายมนตร์เสร็จสิ้นแล้ว หลับตาลงได้'
  },
  {
    id: 'fool',
    nameTh: 'คนบ้า (ตัวตลก)',
    nameEn: 'Fool (Tanner/Jester)',
    team: 'SOLO',
    teamNameTh: 'ฝ่ายอิสระ',
    badgeColor: 'from-yellow-500 to-amber-900 border-yellow-400',
    iconName: 'Laugh',
    descriptionTh: 'เป้าหมายเดียวในชีวิตคือทำตัวน่าสงสัยให้ชาวบ้านโหวตประหารในตอนกลางวัน! หากถูกโหวตประหาร คนบ้าจะชนะเกมคนเดียวทันที!',
    nightOrder: 0,
    hasNightAction: false,
    isUnique: true,
    defaultCount: 0,
    wakeScriptTh: '',
    actionScriptTh: '',
    sleepScriptTh: ''
  },
  {
    id: 'villager',
    nameTh: 'ชาวบ้าน',
    nameEn: 'Villager',
    team: 'VILLAGE',
    teamNameTh: 'ฝ่ายชาวบ้าน',
    badgeColor: 'from-stone-600 to-zinc-900 border-stone-500',
    iconName: 'User',
    descriptionTh: 'ชาวบ้านธรรมดาผู้ไม่มีพลังพิเศษในยามค่ำคืน ต้องใช้ไหวพริบ การสังเกต และการพูดคุยจับพิรุธ เพื่อหาตัวหมาป่าในตอนกลางวัน',
    nightOrder: 0,
    hasNightAction: false,
    isUnique: false,
    defaultCount: 2,
    wakeScriptTh: '',
    actionScriptTh: '',
    sleepScriptTh: ''
  }
];

export const PRESET_CONFIGS = [
  {
    name: '5 คน (กระชับ & รวดเร็ว)',
    playerCount: 5,
    roles: { werewolf: 1, seer: 1, doctor: 1, villager: 2 }
  },
  {
    name: '6 คน (คลาสสิก)',
    playerCount: 6,
    roles: { werewolf: 2, seer: 1, doctor: 1, villager: 2 }
  },
  {
    name: '8 คน (ยอดนิยม)',
    playerCount: 8,
    roles: { werewolf: 2, seer: 1, doctor: 1, witch: 1, hunter: 1, villager: 2 }
  },
  {
    name: '10 คน (ฟูลออปชัน)',
    playerCount: 10,
    roles: { werewolf: 2, seer: 1, doctor: 1, witch: 1, hunter: 1, cupid: 1, fool: 1, villager: 2 }
  },
  {
    name: '12 คน (สงครามหมู่บ้าน)',
    playerCount: 12,
    roles: { werewolf: 3, seer: 1, doctor: 1, witch: 1, hunter: 1, cupid: 1, bodyguard: 1, fool: 1, villager: 2 }
  }
];

export const DEFAULT_PLAYER_NAMES = [
  'ผู้เล่น 1 (มิน)',
  'ผู้เล่น 2 (เบล)',
  'ผู้เล่น 3 (กอล์ฟ)',
  'ผู้เล่น 4 (แนน)',
  'ผู้เล่น 5 (อาร์ม)',
  'ผู้เล่น 6 (พลอย)',
  'ผู้เล่น 7 (เจมส์)',
  'ผู้เล่น 8 (มายด์)'
];

export const AVATAR_COLORS = [
  'bg-red-500 text-white',
  'bg-blue-500 text-white',
  'bg-emerald-500 text-white',
  'bg-amber-500 text-white',
  'bg-purple-500 text-white',
  'bg-pink-500 text-white',
  'bg-indigo-500 text-white',
  'bg-teal-500 text-white',
  'bg-orange-500 text-white',
  'bg-cyan-500 text-white',
  'bg-rose-500 text-white',
  'bg-violet-500 text-white',
  'bg-lime-500 text-black',
  'bg-fuchsia-500 text-white'
];
