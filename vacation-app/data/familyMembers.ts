export interface FamilyMember {
  id: string;
  name: string;
  role: 'adult' | 'child';
  age?: number;
}

export const familyMembers: FamilyMember[] = [
  // סבא וסבתא
  { id: 'saba-miko', name: 'סבא מיקו', role: 'adult', age: 70 },
  { id: 'savta-viki', name: 'סבתא ויקי', role: 'adult', age: 68 },
  
  // משפחת אורן ונתלי
  { id: 'oren', name: 'אורן', role: 'adult', age: 40 },
  { id: 'natalie', name: 'נתלי', role: 'adult', age: 38 },
  { id: 'rey', name: 'ריי', role: 'child', age: 11 },
  { id: 'ein', name: 'אין', role: 'child', age: 8 },
  { id: 'tommy', name: 'טומי', role: 'child', age: 5 },
  
  // משפחת עדי וליעוז
  { id: 'adi', name: 'עדי', role: 'adult', age: 42 },
  { id: 'lioz', name: 'ליעוז', role: 'adult', age: 40 },
  { id: 'roy', name: 'רוי', role: 'child', age: 10 },
  { id: 'haley', name: 'היילי', role: 'child', age: 7 },
  { id: 'coco', name: 'קוקו', role: 'child', age: 3 },
];

