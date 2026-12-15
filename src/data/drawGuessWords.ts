export type DrawCategory =
  | 'animals'
  | 'food'
  | 'technology'
  | 'objects'
  | 'nature'
  | 'holiday';

export interface DrawWord {
  ar: string;
  en: string;
  category: DrawCategory;
}

export const DRAW_CATEGORIES: Record<DrawCategory, { ar: string; en: string }> = {
  holiday: { ar: 'أجواء الكريسماس', en: 'Winter & Holiday' },
  animals: { ar: 'حيوانات', en: 'Animals' },
  food: { ar: 'أكل وحلويات', en: 'Food & Treats' },
  technology: { ar: 'تكنولوجيا', en: 'Technology' },
  objects: { ar: 'حاجات يومية', en: 'Everyday Objects' },
  nature: { ar: 'الطبيعة', en: 'Nature' },
};

export const DRAW_WORDS: DrawWord[] = [
  { ar: 'شجرة كريسماس', en: 'Christmas Tree', category: 'holiday' },
  { ar: 'رجل ثلج', en: 'Snowman', category: 'holiday' },
  { ar: 'صندوق هدية', en: 'Gift Box', category: 'holiday' },
  { ar: 'طربوش سانتا', en: 'Santa Hat', category: 'holiday' },
  { ar: 'زلاجة ثلج', en: 'Sleigh', category: 'holiday' },
  { ar: 'نجمة ذهبية', en: 'Golden Star', category: 'holiday' },
  { ar: 'بطريق', en: 'Penguin', category: 'animals' },
  { ar: 'قطة', en: 'Cat', category: 'animals' },
  { ar: 'فراشة', en: 'Butterfly', category: 'animals' },
  { ar: 'سمكة', en: 'Fish', category: 'animals' },
  { ar: 'غزالة', en: 'Reindeer', category: 'animals' },
  { ar: 'بيتزا', en: 'Pizza', category: 'food' },
  { ar: 'آيس كريم', en: 'Ice Cream', category: 'food' },
  { ar: 'كوب كاكاو ساخن', en: 'Hot Cocoa Mug', category: 'food' },
  { ar: 'بسكوتة كريسماس', en: 'Gingerbread Cookie', category: 'food' },
  { ar: 'تفاحة', en: 'Apple', category: 'food' },
  { ar: 'روبوت', en: 'Robot', category: 'technology' },
  { ar: 'لابتوب', en: 'Laptop', category: 'technology' },
  { ar: 'صاروخ فضاء', en: 'Space Rocket', category: 'technology' },
  { ar: 'سماعات رأس', en: 'Headphones', category: 'technology' },
  { ar: 'كاميرا', en: 'Camera', category: 'technology' },
  { ar: 'ساعة حائط', en: 'Wall Clock', category: 'objects' },
  { ar: 'مفتاح', en: 'Key', category: 'objects' },
  { ar: 'شمسية', en: 'Umbrella', category: 'objects' },
  { ar: 'دراجة', en: 'Bicycle', category: 'objects' },
  { ar: 'نظارة شمس', en: 'Sunglasses', category: 'objects' },
  { ar: 'جبل ثلجي', en: 'Snowy Mountain', category: 'nature' },
  { ar: 'قوس قزح', en: 'Rainbow', category: 'nature' },
  { ar: 'هلال ونجوم', en: 'Crescent Moon', category: 'nature' },
  { ar: 'سحابة مطر', en: 'Rain Cloud', category: 'nature' },
];
