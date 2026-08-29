/**
 * Thai Voice Moderator Engine for Werewolf
 * Default Engine: Studio Voiceover (High-Quality AI Voiceover Audio from /voiceover/*.wav)
 * Fallback / Custom Engine: Browser SpeechSynthesis (Web Speech API)
 */

export interface VoiceoverTrack {
  id: string;
  category: 'ค่ำคืน' | 'บทบาท' | 'รุ่งเช้า' | 'การโหวต' | 'เหตุการณ์' | 'ผลแพ้ชนะ';
  titleTh: string;
  filename: string;
  url: string;
  text: string;
}

export const getVoiceoverUrl = (filename: string): string => {
  const base = (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.BASE_URL) || './';
  const cleanBase = base.endsWith('/') ? base : `${base}/`;
  return `${cleanBase}voiceover/${filename}`;
};

export const VOICEOVER_TRACKS: VoiceoverTrack[] = [
  // หมวด 1: ค่ำคืน
  {
    id: 'night_intro',
    category: 'ค่ำคืน',
    titleTh: 'เริ่มต้นค่ำคืน (มาตรฐาน)',
    filename: 'night_intro.wav',
    url: getVoiceoverUrl('night_intro.wav'),
    text: 'ทุกคนโปรดหลับตาลง... ค่ำคืนอันมืดมิด ได้มาถึงแล้ว'
  },
  {
    id: 'night_intro_alt',
    category: 'ค่ำคืน',
    titleTh: 'เริ่มต้นค่ำคืน (เข้มข้น)',
    filename: 'night_intro_alt.wav',
    url: getVoiceoverUrl('night_intro_alt.wav'),
    text: 'ทุกคนจงหลับตาลง... ความมืดมิดเข้าปกคลุมหมู่บ้าน และระวังเสียงกระซิบของมนุษย์หมาป่า'
  },

  // หมวด 2: บทบาทตอนกลางคืน
  {
    id: 'cupid_wake',
    category: 'บทบาท',
    titleTh: 'กามเทพ ตื่น (คืนที่ 1)',
    filename: 'cupid_wake.wav',
    url: getVoiceoverUrl('cupid_wake.wav'),
    text: 'กามเทพ... ลืมตาขึ้นมาในคืนแรกนี้, และเลือกผู้เล่น 2 คน ให้ตกหลุมรักผูกชะตากรรมร่วมกัน'
  },
  {
    id: 'cupid_sleep',
    category: 'บทบาท',
    titleTh: 'กามเทพ หลับตา',
    filename: 'cupid_sleep.wav',
    url: getVoiceoverUrl('cupid_sleep.wav'),
    text: 'กามเทพ... ทำหน้าที่เสร็จสิ้นแล้ว, หลับตาลงได้'
  },
  {
    id: 'lovers_wake_full',
    category: 'บทบาท',
    titleTh: 'คู่รัก สบตากัน (เต็ม 15s)',
    filename: 'lovers_wake_full.wav',
    url: getVoiceoverUrl('lovers_wake_full.wav'),
    text: 'กามเทพ ทำหน้าที่เสร็จสิ้นแล้ว หลับตาลงได้... ตอนนี้ ขอให้คู่รักที่ถูกผูกดวงใจทั้งสองคน ลืมตาขึ้นมา สบตากันอย่างเงียบๆ และจดจำคนรักของคุณไว้... คู่รักทั้งสองคน รับทราบแล้ว หลับตาลงได้'
  },
  {
    id: 'lovers_wake_short',
    category: 'บทบาท',
    titleTh: 'คู่รัก สบตากัน (สั้น)',
    filename: 'lovers_wake_short.wav',
    url: getVoiceoverUrl('lovers_wake_short.wav'),
    text: 'คู่รักที่ถูกผูกดวงใจทั้งสองคน... ลืมตาขึ้นมา สบตากันอย่างเงียบๆ... และหลับตาลงได้'
  },
  {
    id: 'werewolf_wake',
    category: 'บทบาท',
    titleTh: 'มนุษย์หมาป่า ตื่น',
    filename: 'werewolf_wake.wav',
    url: getVoiceoverUrl('werewolf_wake.wav'),
    text: 'มนุษย์หมาป่าทุกตัว... ลืมตาขึ้นมา สบตากัน, และส่งสัญญาณเลือกเหยื่อ 1 คน ที่ต้องการกำจัดในคืนนี้'
  },
  {
    id: 'werewolf_sleep',
    category: 'บทบาท',
    titleTh: 'มนุษย์หมาป่า หลับตา',
    filename: 'werewolf_sleep.wav',
    url: getVoiceoverUrl('werewolf_sleep.wav'),
    text: 'มนุษย์หมาป่า... ได้เหยื่อแล้ว, หลับตาลงได้'
  },
  {
    id: 'seer_wake',
    category: 'บทบาท',
    titleTh: 'ผู้หยั่งรู้ (หมอดู) ตื่น',
    filename: 'seer_wake.wav',
    url: getVoiceoverUrl('seer_wake.wav'),
    text: 'ผู้หยั่งรู้... ลืมตาขึ้นมา, และชี้เลือกผู้เล่น 1 คน ที่คุณต้องการตรวจสอบสถานะ'
  },
  {
    id: 'seer_sleep',
    category: 'บทบาท',
    titleTh: 'ผู้หยั่งรู้ (หมอดู) หลับตา',
    filename: 'seer_sleep.wav',
    url: getVoiceoverUrl('seer_sleep.wav'),
    text: 'ผู้หยั่งรู้... รับทราบผลการตรวจสอบแล้ว, หลับตาลงได้'
  },
  {
    id: 'doctor_wake',
    category: 'บทบาท',
    titleTh: 'หมอผู้พิทักษ์ ตื่น',
    filename: 'doctor_wake.wav',
    url: getVoiceoverUrl('doctor_wake.wav'),
    text: 'หมอผู้พิทักษ์... ลืมตาขึ้นมา, และเลือกผู้เล่น 1 คน ที่คุณต้องการรักษาและปกป้องในค่ำคืนนี้'
  },
  {
    id: 'doctor_sleep',
    category: 'บทบาท',
    titleTh: 'หมอผู้พิทักษ์ หลับตา',
    filename: 'doctor_sleep.wav',
    url: getVoiceoverUrl('doctor_sleep.wav'),
    text: 'หมอผู้พิทักษ์... ได้ทำการรักษาเสร็จสิ้นแล้ว, หลับตาลงได้'
  },
  {
    id: 'bodyguard_wake',
    category: 'บทบาท',
    titleTh: 'บอดี้การ์ด ตื่น',
    filename: 'bodyguard_wake.wav',
    url: getVoiceoverUrl('bodyguard_wake.wav'),
    text: 'บอดี้การ์ด... ลืมตาขึ้นมา, และเลือกผู้เล่น 1 คน ที่คุณต้องการคุ้มกันความปลอดภัยในคืนนี้'
  },
  {
    id: 'bodyguard_sleep',
    category: 'บทบาท',
    titleTh: 'บอดี้การ์ด หลับตา',
    filename: 'bodyguard_sleep.wav',
    url: getVoiceoverUrl('bodyguard_sleep.wav'),
    text: 'บอดี้การ์ด... ประจำตำแหน่งเฝ้าระวังภัยแล้ว, หลับตาลงได้'
  },
  {
    id: 'witch_wake',
    category: 'บทบาท',
    titleTh: 'แม่มด ตื่น',
    filename: 'witch_wake.wav',
    url: getVoiceoverUrl('witch_wake.wav'),
    text: 'แม่มด... ลืมตาขึ้นมา, ในคืนนี้ คุณต้องการใช้ยาชุบชีวิต หรือต้องการใช้ยาพิษกับใครหรือไม่'
  },
  {
    id: 'witch_sleep',
    category: 'บทบาท',
    titleTh: 'แม่มด หลับตา',
    filename: 'witch_sleep.wav',
    url: getVoiceoverUrl('witch_sleep.wav'),
    text: 'แม่มด... ตัดสินใจเสร็จสิ้นแล้ว, หลับตาลงได้'
  },
  {
    id: 'spellcaster_wake',
    category: 'บทบาท',
    titleTh: 'ผู้ร่ายมนตร์ใบ้ ตื่น',
    filename: 'spellcaster_wake.wav',
    url: getVoiceoverUrl('spellcaster_wake.wav'),
    text: 'ผู้ร่ายมนตร์ใบ้... ลืมตาขึ้นมา, และเลือกผู้เล่น 1 คน ที่คุณต้องการสาปใบ้ ไม่ให้พูดในวันพรุ่งนี้'
  },
  {
    id: 'spellcaster_sleep',
    category: 'บทบาท',
    titleTh: 'ผู้ร่ายมนตร์ใบ้ หลับตา',
    filename: 'spellcaster_sleep.wav',
    url: getVoiceoverUrl('spellcaster_sleep.wav'),
    text: 'ผู้ร่ายมนตร์ใบ้... ร่ายมนตร์เสร็จสิ้นแล้ว, หลับตาลงได้'
  },
  {
    id: 'medium_wake',
    category: 'บทบาท',
    titleTh: 'คนทรงวิญญาณ ตื่น',
    filename: 'medium_wake.wav',
    url: getVoiceoverUrl('medium_wake.wav'),
    text: 'คนทรงวิญญาณ... ลืมตาขึ้นมา, และเลือกวิญญาณผู้เสียชีวิต 1 คน ที่คุณต้องการสื่อสารตรวจสอบ'
  },
  {
    id: 'medium_sleep',
    category: 'บทบาท',
    titleTh: 'คนทรงวิญญาณ หลับตา',
    filename: 'medium_sleep.wav',
    url: getVoiceoverUrl('medium_sleep.wav'),
    text: 'คนทรงวิญญาณ... สื่อสารกับดวงวิญญาณเรียบร้อยแล้ว, หลับตาลงได้'
  },

  // หมวด 3: รุ่งเช้า
  {
    id: 'morning_wake',
    category: 'รุ่งเช้า',
    titleTh: 'ปลุกทุกคนตื่นตอนเช้า',
    filename: 'morning_wake.wav',
    url: getVoiceoverUrl('morning_wake.wav'),
    text: 'อรุณสวัสดิ์ชาวบ้านทุกท่าน... เช้าวันใหม่มาถึงแล้ว ทุกคนลืมตาได้'
  },
  {
    id: 'morning_peaceful',
    category: 'รุ่งเช้า',
    titleTh: 'เช้าสงบสุข (ไม่มีคนตาย)',
    filename: 'morning_peaceful.wav',
    url: getVoiceoverUrl('morning_peaceful.wav'),
    text: 'อรุณสวัสดิ์ยามเช้า... ค่ำคืนที่ผ่านมาเงียบสงบ ไม่มีผู้ใดเสียชีวิต ทุกคนในหมู่บ้านยังปลอดภัยดี'
  },
  {
    id: 'morning_casualty',
    category: 'รุ่งเช้า',
    titleTh: 'เช้ามีคนตาย',
    filename: 'morning_casualty.wav',
    url: getVoiceoverUrl('morning_casualty.wav'),
    text: 'อรุณสวัสดิ์ยามเช้า... ค่ำคืนอันโหดร้ายได้ผ่านพ้นไป น่าเศร้าที่มีชาวบ้านเคราะห์ร้าย ต้องจบชีวิตลงในคืนนี้'
  },

  // หมวด 4: การอภิปราย & การโหวต
  {
    id: 'discussion_start',
    category: 'การโหวต',
    titleTh: 'เริ่มเวลาพูดคุยอภิปราย',
    filename: 'discussion_start.wav',
    url: getVoiceoverUrl('discussion_start.wav'),
    text: 'เริ่มต้นช่วงเวลาพูดคุยอภิปรายและจับพิรุธ... ชาวบ้านทุกคน จงช่วยกันค้นหาตัวมนุษย์หมาป่า'
  },
  {
    id: 'discussion_warning',
    category: 'การโหวต',
    titleTh: 'เตือนใกล้หมดเวลา 30s',
    filename: 'discussion_warning.wav',
    url: getVoiceoverUrl('discussion_warning.wav'),
    text: 'เหลือเวลาอภิปรายอีกเพียง 30 วินาทีสุดท้าย... โปรดเตรียมพร้อมสำหรับการลงคะแนนโหวต'
  },
  {
    id: 'discussion_end',
    category: 'การโหวต',
    titleTh: 'หมดเวลาอภิปราย',
    filename: 'discussion_end.wav',
    url: getVoiceoverUrl('discussion_end.wav'),
    text: 'หมดเวลาพูดคุยอภิปรายแล้ว... ถึงเวลาลงมติโหวตประหารผู้ต้องสงสัย'
  },
  {
    id: 'voting_start',
    category: 'การโหวต',
    titleTh: 'เริ่มลงคะแนนโหวต',
    filename: 'voting_start.wav',
    url: getVoiceoverUrl('voting_start.wav'),
    text: 'ถึงเวลาลงคะแนนโหวตประหาร... ขอให้ชาวบ้านทุกคน ชี้ตัวผู้ต้องสงสัยที่ต้องการนำตัวขึ้นพิจารณาคดี'
  },
  {
    id: 'defense_time_up',
    category: 'การโหวต',
    titleTh: 'หมดเวลาแก้ต่าง',
    filename: 'defense_time_up.wav',
    url: getVoiceoverUrl('defense_time_up.wav'),
    text: 'หมดเวลาแก้ต่างแล้ว... ถึงเวลาที่ชาวบ้านทุกคน จะลงมติตัดสินชะตากรรม'
  },
  {
    id: 'tie_break_alert',
    category: 'การโหวต',
    titleTh: 'คะแนนโหวตเสมอ (Tie-Break)',
    filename: 'tie_break_alert.wav',
    url: getVoiceoverUrl('tie_break_alert.wav'),
    text: 'เกิดเหตุการณ์คะแนนโหวตสูงสุดเสมอกัน!... ผู้ต้องสงสัยที่มีคะแนนเท่ากัน จะต้องขึ้นกล่าวคำแก้ต่าง หรือให้ผู้ใหญ่บ้านเป็นผู้ตัดสินชี้ขาด'
  },
  {
    id: 'execution_done',
    category: 'การโหวต',
    titleTh: 'ยืนยันประหารชีวิต',
    filename: 'execution_done.wav',
    url: getVoiceoverUrl('execution_done.wav'),
    text: 'ผู้ได้รับคะแนนโหวตสูงสุด... ถูกนำตัวไปประหารชีวิตในวันนี้, คำตัดสินของหมู่บ้าน ถือเป็นที่สิ้นสุด'
  },
  {
    id: 'execution_skipped',
    category: 'การโหวต',
    titleTh: 'ยกเลิกการประหาร (ไม่ประหารใคร)',
    filename: 'execution_skipped.wav',
    url: getVoiceoverUrl('execution_skipped.wav'),
    text: 'ชาวบ้านลงมติ ไม่ประหารผู้ใดในวันนี้... หมู่บ้านกำลังเข้าสู่ค่ำคืนถัดไปอย่างสงบสุข'
  },

  // หมวด 5: เหตุการณ์พิเศษ
  {
    id: 'hunter_shot',
    category: 'เหตุการณ์',
    titleTh: 'นายพรานลั่นไกก่อนตาย',
    filename: 'hunter_shot.wav',
    url: getVoiceoverUrl('hunter_shot.wav'),
    text: 'นายพราน... ได้ลั่นไกปืนสังหารเป้าหมาย ก่อนสิ้นลมหายใจ!'
  },
  {
    id: 'mayor_elected',
    category: 'เหตุการณ์',
    titleTh: 'เลือกตั้งผู้ใหญ่บ้านสำเร็จ',
    filename: 'mayor_elected.wav',
    url: getVoiceoverUrl('mayor_elected.wav'),
    text: 'ขอแสดงความยินดีกับผู้ใหญ่บ้านคนใหม่... เสียงโหวตของคุณจะมีค่าเท่ากับ 2 คะแนน และมีสิทธิ์ชี้ขาดเมื่อคะแนนเสมอกัน'
  },
  {
    id: 'mayor_died',
    category: 'เหตุการณ์',
    titleTh: 'ผู้ใหญ่บ้านตาย / ส่งต่อตำแหน่ง',
    filename: 'mayor_died.wav',
    url: getVoiceoverUrl('mayor_died.wav'),
    text: 'ผู้ใหญ่บ้านประจำหมู่บ้านได้เสียชีวิตลงแล้ว... ผู้ใหญ่บ้านคนเดิม จงส่งมอบตราตำแหน่ง ให้กับผู้เล่นคนถัดไป'
  },
  {
    id: 'cursed_turned',
    category: 'เหตุการณ์',
    titleTh: 'คำสาปกลายร่างเป็นหมาป่า',
    filename: 'cursed_turned.wav',
    url: getVoiceoverUrl('cursed_turned.wav'),
    text: 'พลังมืดตื่นขึ้นในจิตใจ... ผู้ต้องสาปได้กลายร่างเป็นมนุษย์หมาป่าอย่างสมบูรณ์แล้ว'
  },
  {
    id: 'silenced_alert',
    category: 'เหตุการณ์',
    titleTh: 'ถูกสาปสะกดใบ้',
    filename: 'silenced_alert.wav',
    url: getVoiceoverUrl('silenced_alert.wav'),
    text: 'มีผู้เล่นถูกสาปสะกดใบ้ในวันนี้... ห้ามพูดคุย ออกเสียง หรือส่งสัญญาณเสียงใดๆ จนกว่าจะถึงค่ำคืนถัดไป'
  },
  {
    id: 'lovers_suicide',
    category: 'เหตุการณ์',
    titleTh: 'คู่รักตรอมใจตายตามกัน',
    filename: 'lovers_suicide.wav',
    url: getVoiceoverUrl('lovers_suicide.wav'),
    text: 'ด้วยพลังแห่งความรักที่ผูกวิญญาณ... เมื่อคนรักได้จากไป อีกฝ่ายจึงตรอมใจตายตามทันที'
  },

  // หมวด 6: ผลแพ้ชนะ
  {
    id: 'win_village',
    category: 'ผลแพ้ชนะ',
    titleTh: 'ฝ่ายชาวบ้านชนะ',
    filename: 'win_village.wav',
    url: getVoiceoverUrl('win_village.wav'),
    text: 'ยินดีด้วย!... ฝ่ายชาวบ้านและผู้พิทักษ์ เป็นฝ่ายชนะในเกมนี้! มนุษย์หมาป่าทั้งหมด ถูกกวาดล้างจนหมดสิ้น ความสงบสุขกลับคืนสู่หมู่บ้านอีกครั้ง'
  },
  {
    id: 'win_werewolf',
    category: 'ผลแพ้ชนะ',
    titleTh: 'ฝ่ายมนุษย์หมาป่าชนะ',
    filename: 'win_werewolf.wav',
    url: getVoiceoverUrl('win_werewolf.wav'),
    text: 'ความมืดมิดครอบงำ!... ฝ่ายมนุษย์หมาป่า เป็นฝ่ายชนะในเกมนี้! ฝูงหมาป่าเข้ายึดครองหมู่บ้าน และไม่มีผู้ใดรอดชีวิตจากกรงเล็บของพวกมันได้'
  },
  {
    id: 'win_lovers',
    category: 'ผลแพ้ชนะ',
    titleTh: 'ฝ่ายคู่รักชนะ',
    filename: 'win_lovers.wav',
    url: getVoiceoverUrl('win_lovers.wav'),
    text: 'พลังแห่งรักแท้อยู่เหนือทุกสิ่ง!... ฝ่ายคู่รักผูกวิญญาณ เป็นฝ่ายชนะในเกมนี้! ทั้งคู่สามารถเอาชีวิตรอดเคียงข้างกันได้สำเร็จ'
  },
  {
    id: 'win_fool',
    category: 'ผลแพ้ชนะ',
    titleTh: 'ฝ่ายคนบ้าชนะ',
    filename: 'win_fool.wav',
    url: getVoiceoverUrl('win_fool.wav'),
    text: 'แผนการสำเร็จอย่างงดงาม!... คนบ้าเป็นฝ่ายชนะในเกมนี้! สามารถหลอกล่อให้ชาวบ้านโหวตประหารตนเองได้สำเร็จ'
  }
];

export interface VoiceOption {
  name: string;
  lang: string;
  voiceURI: string;
  isThai: boolean;
  gender: 'male' | 'female' | 'neutral';
  voice: SpeechSynthesisVoice;
}

export interface VoiceProfile {
  id: string;
  nameTh: string;
  nameEn: string;
  gender: 'male' | 'female';
  genderLabelTh: string;
  badgeColor: string;
  avatarIcon: string;
  descTh: string;
  rate: number;
  pitch: number;
  volume: number;
  testPhraseTh: string;
}

export const THAI_VOICE_PROFILES: VoiceProfile[] = [
  {
    id: 'male_deep',
    nameTh: 'เสียงชายเข้มทุ้มลึกลับ (Deep Male)',
    nameEn: 'Deep Mysterious Male',
    gender: 'male',
    genderLabelTh: 'เสียงผู้ชาย',
    badgeColor: 'from-slate-700 to-indigo-950',
    avatarIcon: '🐺',
    descTh: 'เสียงทุ้มต่ำ น่าเกรงขาม เพิ่มบรรยากาศมืดมิดและลุ้นระทึกยามค่ำคืน',
    rate: 0.9,
    pitch: 0.8,
    volume: 1.0,
    testPhraseTh: 'ทุกคนโปรดหลับตาลง ค่ำคืนอันมืดมิดได้มาถึงแล้ว'
  },
  {
    id: 'female_clear',
    nameTh: 'เสียงหญิงนุ่มนวลชัดเจน (Clear Female)',
    nameEn: 'Clear Melodic Female',
    gender: 'female',
    genderLabelTh: 'เสียงผู้หญิง',
    badgeColor: 'from-pink-600 to-purple-950',
    avatarIcon: '🌸',
    descTh: 'น้ำเสียงหวานนุ่ม ชัดถ้อยชัดคำ ดำเนินเกมได้อย่างราบรื่นและฟังสบาย',
    rate: 1.0,
    pitch: 1.05,
    volume: 1.0,
    testPhraseTh: 'อรุณสวัสดิ์ชาวบ้านทุกท่าน เช้าวันใหม่มาถึงแล้ว ทุกคนลืมตาได้'
  }
];

export interface SpeakOptions {
  engine?: 'voiceover' | 'browser';
  voiceoverId?: string;
  aiVoicePersona?: string;
  rate?: number;
  pitch?: number;
  volume?: number;
  voiceURI?: string;
  genderPreference?: 'male' | 'female' | 'all';
  onStart?: () => void;
  onEnd?: () => void;
}

class VoiceModerator {
  private synth: SpeechSynthesis | null = null;
  private currentUtterance: SpeechSynthesisUtterance | null = null;
  private currentAudioElement: HTMLAudioElement | null = null;
  private audioPool: Map<string, HTMLAudioElement> = new Map();
  private activePlaybackId: number = 0;
  private isSpeaking: boolean = false;
  private listeners: ((isSpeaking: boolean, text: string) => void)[] = [];
  private currentText: string = '';
  private lastSpeakCall: { text: string; time: number } = { text: '', time: 0 };

  constructor() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      this.synth = window.speechSynthesis;
    }
  }

  public subscribe(callback: (isSpeaking: boolean, text: string) => void) {
    this.listeners.push(callback);
    return () => {
      this.listeners = this.listeners.filter(cb => cb !== callback);
    };
  }

  private notify(isSpeaking: boolean, text: string = '') {
    this.isSpeaking = isSpeaking;
    this.currentText = text;
    setTimeout(() => {
      this.listeners.forEach(cb => {
        try {
          cb(isSpeaking, text);
        } catch (err) {
          console.error('Voice moderator callback error:', err);
        }
      });
    }, 0);
  }

  public getAvailableVoices(): VoiceOption[] {
    if (!this.synth) return [];
    const voices = this.synth.getVoices();
    return voices.map(v => {
      const isThai = v.lang.toLowerCase().includes('th') || v.name.toLowerCase().includes('thai');
      const lower = v.name.toLowerCase();
      let gender: 'male' | 'female' | 'neutral' = 'neutral';
      if (lower.includes('male') || lower.includes('niwat') || lower.includes('man')) gender = 'male';
      if (lower.includes('female') || lower.includes('premwadee') || lower.includes('kanya') || isThai) gender = 'female';

      return {
        name: v.name,
        lang: v.lang,
        voiceURI: v.voiceURI,
        isThai,
        gender,
        voice: v
      };
    }).sort((a, b) => {
      if (a.isThai && !b.isThai) return -1;
      if (!a.isThai && b.isThai) return 1;
      return a.name.localeCompare(b.name);
    });
  }

  public getPreferredThaiVoice(selectedURI?: string): SpeechSynthesisVoice | null {
    if (!this.synth) return null;
    const voices = this.synth.getVoices();
    if (selectedURI) {
      const matched = voices.find(v => v.voiceURI === selectedURI);
      if (matched) return matched;
    }

    const thaiVoices = voices.filter(v =>
      v.lang.startsWith('th') ||
      v.lang.toLowerCase().includes('th-th') ||
      v.name.toLowerCase().includes('thai')
    );

    return thaiVoices[0] || voices[0] || null;
  }

  /**
   * Resolve best matching voiceover audio track from text or explicit ID
   */
  public resolveVoiceoverTrack(text: string, voiceoverId?: string): VoiceoverTrack | null {
    if (voiceoverId) {
      const direct = VOICEOVER_TRACKS.find(t => t.id === voiceoverId);
      if (direct) return direct;
    }

    const clean = text.trim();
    if (!clean) return null;

    // Direct ID or text match
    const exact = VOICEOVER_TRACKS.find(t => t.text === clean || t.id === clean);
    if (exact) return exact;

    // Keyword heuristics
    if (clean.includes('ทุกคนโปรดหลับตา') || clean.includes('ค่ำคืนอันมืดมิด') || clean.includes('ทุกคนจงหลับตา') || clean.includes('หลับตาลง')) {
      if (clean.includes('เข้มข้น') || clean.includes('ระวังเสียงกระซิบ')) return VOICEOVER_TRACKS.find(t => t.id === 'night_intro_alt') || null;
      return VOICEOVER_TRACKS.find(t => t.id === 'night_intro') || null;
    }

    if (clean.includes('มนุษย์หมาป่า') || clean.includes('หมาป่า')) {
      if (clean.includes('ลืมตา') || clean.includes('ตื่น') || clean.includes('เหยื่อ')) return VOICEOVER_TRACKS.find(t => t.id === 'werewolf_wake') || null;
      if (clean.includes('หลับตา') || clean.includes('หลับ')) return VOICEOVER_TRACKS.find(t => t.id === 'werewolf_sleep') || null;
    }

    if (clean.includes('ผู้หยั่งรู้') || clean.includes('หมอดู')) {
      if (clean.includes('ลืมตา') || clean.includes('ตื่น') || clean.includes('ตรวจสอบ')) return VOICEOVER_TRACKS.find(t => t.id === 'seer_wake') || null;
      if (clean.includes('หลับตา') || clean.includes('รับทราบ')) return VOICEOVER_TRACKS.find(t => t.id === 'seer_sleep') || null;
    }

    if (clean.includes('หมอ') || clean.includes('ผู้พิทักษ์')) {
      if (clean.includes('ลืมตา') || clean.includes('ตื่น') || clean.includes('ปกป้อง') || clean.includes('รักษา')) return VOICEOVER_TRACKS.find(t => t.id === 'doctor_wake') || null;
      if (clean.includes('หลับตา') || clean.includes('รักษาแล้ว') || clean.includes('เสร็จสิ้น')) return VOICEOVER_TRACKS.find(t => t.id === 'doctor_sleep') || null;
    }

    if (clean.includes('บอดี้การ์ด')) {
      if (clean.includes('ลืมตา') || clean.includes('ตื่น') || clean.includes('คุ้มกัน')) return VOICEOVER_TRACKS.find(t => t.id === 'bodyguard_wake') || null;
      if (clean.includes('หลับตา') || clean.includes('ประจำตำแหน่ง')) return VOICEOVER_TRACKS.find(t => t.id === 'bodyguard_sleep') || null;
    }

    if (clean.includes('แม่มด')) {
      if (clean.includes('ลืมตา') || clean.includes('ตื่น') || clean.includes('ยาชุบชีวิต') || clean.includes('ยาพิษ')) return VOICEOVER_TRACKS.find(t => t.id === 'witch_wake') || null;
      if (clean.includes('หลับตา') || clean.includes('ตัดสินใจ')) return VOICEOVER_TRACKS.find(t => t.id === 'witch_sleep') || null;
    }

    if (clean.includes('กามเทพ') || clean.includes('คิวปิด')) {
      if (clean.includes('ลืมตา') || clean.includes('ตื่น') || clean.includes('ตกหลุมรัก') || clean.includes('ผูกชะตา')) return VOICEOVER_TRACKS.find(t => t.id === 'cupid_wake') || null;
      if (clean.includes('หลับตา') || clean.includes('ทำหน้าที่')) return VOICEOVER_TRACKS.find(t => t.id === 'cupid_sleep') || null;
    }

    if (clean.includes('คู่รัก') || clean.includes('สบตากัน') || clean.includes('ผูกดวงใจ')) {
      if (clean.includes('กามเทพ ทำหน้าที่เสร็จสิ้น') || clean.includes('จดจำคนรัก') || clean.includes('15s') || clean.includes('สบตากันอย่างเงียบๆ และจดจำ')) return VOICEOVER_TRACKS.find(t => t.id === 'lovers_wake_full') || null;
      return VOICEOVER_TRACKS.find(t => t.id === 'lovers_wake_short') || VOICEOVER_TRACKS.find(t => t.id === 'lovers_wake_full') || null;
    }

    if (clean.includes('ผู้ร่ายมนตร์ใบ้') || clean.includes('สาปใบ้') || clean.includes('ร่ายมนตร์')) {
      if (clean.includes('ลืมตา') || clean.includes('ตื่น')) return VOICEOVER_TRACKS.find(t => t.id === 'spellcaster_wake') || null;
      if (clean.includes('หลับตา') || clean.includes('เสร็จสิ้น')) return VOICEOVER_TRACKS.find(t => t.id === 'spellcaster_sleep') || null;
    }

    if (clean.includes('คนทรง') || clean.includes('วิญญาณ')) {
      if (clean.includes('ลืมตา') || clean.includes('ตื่น') || clean.includes('สื่อสาร')) return VOICEOVER_TRACKS.find(t => t.id === 'medium_wake') || null;
      if (clean.includes('หลับตา') || clean.includes('เรียบร้อย')) return VOICEOVER_TRACKS.find(t => t.id === 'medium_sleep') || null;
    }

    if (clean.includes('ไม่มีผู้ใดเสียชีวิต') || clean.includes('ไม่มีคนตาย') || clean.includes('เงียบสงบ') || clean.includes('ปลอดภัยดี')) return VOICEOVER_TRACKS.find(t => t.id === 'morning_peaceful') || null;
    if (clean.includes('น่าสลด') || clean.includes('เสียชีวิตในค่ำคืนนี้') || clean.includes('โศกนาฏกรรม') || clean.includes('ถูกสังหาร') || clean.includes('มีผู้เสียชีวิต') || clean.includes('ผู้เคราะห์ร้าย')) return VOICEOVER_TRACKS.find(t => t.id === 'morning_casualty') || null;
    if (clean.includes('อรุณสวัสดิ์') || clean.includes('เช้าวันใหม่')) return VOICEOVER_TRACKS.find(t => t.id === 'morning_wake') || null;

    if (clean.includes('30 วินาที') && (clean.includes('เหลือเวลา') || clean.includes('อภิปราย'))) return VOICEOVER_TRACKS.find(t => t.id === 'discussion_warning') || null;
    if ((clean.includes('หมดเวลา') || clean.includes('สิ้นสุด')) && (clean.includes('พูดคุย') || clean.includes('อภิปราย'))) return VOICEOVER_TRACKS.find(t => t.id === 'discussion_end') || null;
    if (clean.includes('เริ่มต้นช่วงเวลาพูดคุย') || clean.includes('เริ่มเวลาพูดคุย') || clean.includes('เริ่มเปิดวงอภิปราย') || clean.includes('เปิดวงอภิปราย') || clean.includes('อภิปรายและจับพิรุธ')) return VOICEOVER_TRACKS.find(t => t.id === 'discussion_start') || null;
    if (clean.includes('ถึงเวลาลงคะแนนโหวต') || clean.includes('ลงมติโหวตประหาร') || clean.includes('เริ่มลงคะแนน') || clean.includes('ชี้ตัวผู้ต้องสงสัย')) return VOICEOVER_TRACKS.find(t => t.id === 'voting_start') || null;
    if (clean.includes('คะแนนโหวตสูงสุดเสมอกัน') || clean.includes('คะแนนเสมอกัน') || clean.includes('Tie-Break') || clean.includes('เสมอ')) return VOICEOVER_TRACKS.find(t => t.id === 'tie_break_alert') || null;
    if (clean.includes('หมดเวลาแก้ต่าง') || clean.includes('แท่นไต่สวน') || clean.includes('แก้ต่าง')) return VOICEOVER_TRACKS.find(t => t.id === 'defense_time_up') || null;
    if (clean.includes('ถูกนำตัวไปประหารชีวิต') || clean.includes('นำตัวไปประหาร') || clean.includes('ยืนยันประหาร') || clean.includes('ประหารชีวิต')) return VOICEOVER_TRACKS.find(t => t.id === 'execution_done') || null;
    if (clean.includes('ไม่ประหารผู้ใด') || clean.includes('ยกเลิกการประหาร') || clean.includes('ไม่ประหารใคร')) return VOICEOVER_TRACKS.find(t => t.id === 'execution_skipped') || null;

    if (clean.includes('นายพราน') && (clean.includes('ลั่นไก') || clean.includes('ปืน') || clean.includes('สังหาร') || clean.includes('ก่อนตาย') || clean.includes('ก่อนสิ้นใจ'))) return VOICEOVER_TRACKS.find(t => t.id === 'hunter_shot') || null;
    if (clean.includes('ผู้ใหญ่บ้าน') && (clean.includes('ยินดี') || clean.includes('เลือกตั้ง') || clean.includes('คนใหม่') || clean.includes('สำเร็จ'))) return VOICEOVER_TRACKS.find(t => t.id === 'mayor_elected') || null;
    if (clean.includes('ผู้ใหญ่บ้าน') && (clean.includes('เสียชีวิต') || clean.includes('ตาย') || clean.includes('ส่งมอบ') || clean.includes('ส่งต่อ'))) return VOICEOVER_TRACKS.find(t => t.id === 'mayor_died') || null;
    if (clean.includes('กลายร่างเป็นมนุษย์หมาป่า') || clean.includes('ผู้ต้องสาป') || (clean.includes('คำสาป') && clean.includes('หมาป่า'))) return VOICEOVER_TRACKS.find(t => t.id === 'cursed_turned') || null;
    if (clean.includes('ถูกสาปสะกดใบ้') || clean.includes('สาปใบ้') || clean.includes('สะกดใบ้') || clean.includes('ห้ามพูด')) return VOICEOVER_TRACKS.find(t => t.id === 'silenced_alert') || null;
    if (clean.includes('ตรอมใจตาย') || clean.includes('ตายตาม') || (clean.includes('คู่รัก') && clean.includes('วิญญาณ'))) return VOICEOVER_TRACKS.find(t => t.id === 'lovers_suicide') || null;

    if ((clean.includes('ชาวบ้าน') || clean.includes('ผู้พิทักษ์')) && clean.includes('ชนะ')) return VOICEOVER_TRACKS.find(t => t.id === 'win_village') || null;
    if ((clean.includes('มนุษย์หมาป่า') || clean.includes('หมาป่า')) && clean.includes('ชนะ')) return VOICEOVER_TRACKS.find(t => t.id === 'win_werewolf') || null;
    if (clean.includes('คู่รัก') && clean.includes('ชนะ')) return VOICEOVER_TRACKS.find(t => t.id === 'win_lovers') || null;
    if ((clean.includes('คนบ้า') || clean.includes('ตัวตลก') || clean.includes('Fool') || clean.includes('Tanner')) && clean.includes('ชนะ')) return VOICEOVER_TRACKS.find(t => t.id === 'win_fool') || null;

    return null;
  }

  /**
   * Main Speak Method
   * Default engine: 'voiceover' (Pre-recorded Studio AI Voiceover WAVs)
   */
  public async speak(text: string, options: SpeakOptions = {}): Promise<void> {
    const trimmedText = text ? text.trim() : '';
    if (!trimmedText) {
      if (options.onEnd) {
        try { options.onEnd(); } catch {}
      }
      return;
    }

    const now = Date.now();
    // Prevent duplicate triggers of identical text within 500ms
    if (this.lastSpeakCall.text === trimmedText && (now - this.lastSpeakCall.time) < 500 && this.isSpeaking) {
      return;
    }
    this.lastSpeakCall = { text: trimmedText, time: now };

    const engine = options.engine ?? 'voiceover';

    let onEndTriggered = false;
    const safeOptions: SpeakOptions = {
      ...options,
      onEnd: () => {
        if (!onEndTriggered) {
          onEndTriggered = true;
          if (options.onEnd) {
            try { options.onEnd(); } catch (e) { console.warn('onEnd error:', e); }
          }
        }
      }
    };

    if (engine === 'browser') {
      return this.speakWithBrowserSynth(trimmedText, safeOptions);
    }

    // Default: Studio Voiceover Playback
    const matchedTrack = this.resolveVoiceoverTrack(trimmedText, options.voiceoverId);
    if (matchedTrack) {
      return this.playVoiceoverTrack(matchedTrack, safeOptions);
    }

    // Fallback if no pre-recorded track found for dynamic custom phrases
    return this.speakWithBrowserSynth(trimmedText, safeOptions);
  }

  /**
   * Play pre-recorded Studio WAV file from /voiceover/*.wav
   */
  private playVoiceoverTrack(track: VoiceoverTrack, options: SpeakOptions): Promise<void> {
    this.stop();
    const playbackId = ++this.activePlaybackId;

    return new Promise((resolve) => {
      let audio = this.audioPool.get(track.url);
      if (!audio) {
        audio = new Audio(track.url);
        audio.preload = 'auto';
        this.audioPool.set(track.url, audio);
      } else {
        audio.currentTime = 0;
      }

      this.currentAudioElement = audio;
      audio.volume = Math.max(0, Math.min(1, options.volume ?? 1.0));

      let resolved = false;
      const cleanup = () => {
        if (resolved) return;
        resolved = true;
        this.notify(false);
        this.currentAudioElement = null;
      };

      // Watchdog timeout to prevent frozen state (max 30s)
      const safetyTimer = setTimeout(() => {
        if (this.activePlaybackId === playbackId) {
          cleanup();
          if (options.onEnd) options.onEnd();
          resolve();
        }
      }, 30000);

      audio.onplay = () => {
        if (this.activePlaybackId === playbackId) {
          this.notify(true, track.text);
          if (options.onStart) options.onStart();
        }
      };

      audio.onended = () => {
        clearTimeout(safetyTimer);
        if (this.activePlaybackId === playbackId) {
          cleanup();
          if (options.onEnd) options.onEnd();
          resolve();
        }
      };

      audio.onerror = (err) => {
        clearTimeout(safetyTimer);
        cleanup();
        if (this.activePlaybackId !== playbackId) {
          resolve();
          return;
        }
        console.warn(`Could not play voiceover file ${track.filename}, fallback to browser:`, err);
        this.speakWithBrowserSynth(track.text, options).then(resolve);
      };

      audio.play().catch(playErr => {
        clearTimeout(safetyTimer);
        cleanup();
        if (this.activePlaybackId !== playbackId) {
          resolve();
          return;
        }
        // If play was aborted due to intentional pause/stop, do NOT fall back to browser synth!
        if (playErr && (playErr.name === 'AbortError' || playErr.message?.includes('pause') || playErr.message?.includes('interrupted'))) {
          resolve();
          return;
        }
        console.warn(`Voiceover playback failed for ${track.filename}:`, playErr);
        this.speakWithBrowserSynth(track.text, options).then(resolve);
      });
    });
  }

  /**
   * Playback using Browser SpeechSynthesis (Web Speech API)
   */
  private speakWithBrowserSynth(text: string, options: SpeakOptions): Promise<void> {
    this.stop();
    const playbackId = ++this.activePlaybackId;

    return new Promise((resolve) => {
      if (!this.synth) {
        if (options.onEnd) options.onEnd();
        resolve();
        return;
      }

      const utterance = new SpeechSynthesisUtterance(text);
      this.currentUtterance = utterance;

      utterance.rate = options.rate ?? 1.0;
      utterance.pitch = options.pitch ?? 1.0;
      utterance.volume = options.volume ?? 1.0;

      const voice = this.getPreferredThaiVoice(options.voiceURI);
      if (voice) {
        utterance.voice = voice;
        utterance.lang = voice.lang || 'th-TH';
      } else {
        utterance.lang = 'th-TH';
      }

      let resolved = false;
      const cleanup = () => {
        if (resolved) return;
        resolved = true;
        this.notify(false);
        this.currentUtterance = null;
      };

      // Watchdog timer (estimate speaking duration + 2s buffer)
      const maxEstimatedDurationMs = Math.max(3000, text.length * 160 + 2000);
      const timer = setTimeout(() => {
        if (this.activePlaybackId === playbackId) {
          cleanup();
          if (options.onEnd) options.onEnd();
          resolve();
        }
      }, maxEstimatedDurationMs);

      utterance.onstart = () => {
        if (this.activePlaybackId === playbackId) {
          this.notify(true, text);
          if (options.onStart) options.onStart();
        }
      };

      utterance.onend = () => {
        clearTimeout(timer);
        if (this.activePlaybackId === playbackId) {
          cleanup();
          if (options.onEnd) options.onEnd();
          resolve();
        }
      };

      utterance.onerror = (e) => {
        clearTimeout(timer);
        console.warn('Browser SpeechSynthesis error:', e);
        if (this.activePlaybackId === playbackId) {
          cleanup();
          if (options.onEnd) options.onEnd();
          resolve();
        }
      };

      try {
        this.synth.cancel();
        this.synth.speak(utterance);
      } catch (err) {
        console.warn('Speech synthesis speak invocation error:', err);
        clearTimeout(timer);
        cleanup();
        if (options.onEnd) options.onEnd();
        resolve();
      }
    });
  }

  public stop(): void {
    this.activePlaybackId++;
    if (this.synth) {
      try { this.synth.cancel(); } catch {}
    }
    if (this.currentAudioElement) {
      try {
        this.currentAudioElement.pause();
        this.currentAudioElement.currentTime = 0;
      } catch {}
      this.currentAudioElement = null;
    }
    this.currentUtterance = null;
    this.notify(false);
  }

  public isCurrentlySpeaking(): boolean {
    return this.isSpeaking;
  }

  public getCurrentSpokenText(): string {
    return this.currentText;
  }
}

export const voiceModerator = new VoiceModerator();
