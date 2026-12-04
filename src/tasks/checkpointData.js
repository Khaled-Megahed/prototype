export const CHECKPOINT_OPS = [
  { id: 1, label: 'push(5)', stackAfter: [5], hintGroup: 1 },
  { id: 2, label: 'push(12)', stackAfter: [5, 12], hintGroup: 1 },
  { id: 3, label: 'pop()', stackAfter: [5], hintGroup: 2 },
  { id: 4, label: 'push(8)', stackAfter: [5, 8], hintGroup: 3 },
];

export const CHECKPOINT_CHOICES = [
  { id: '5', label: '5' },
  { id: '12', label: '12' },
  { id: '8', label: '8' },
  { id: 'empty', label: 'فارغ (Empty)' },
];

export const CHECKPOINT_CORRECT_ID = '8';

export const CHECKPOINT_HINTS = [
  {
    kicker: 'قريب! تلميح 1 من 3',
    title: 'تتبّع أول عمليتي إضافة أولاً',
    body: 'بعد push(5) ثم push(12)، يصبح العنصر 12 فوق 5 في القمة (Top).',
  },
  {
    kicker: 'تلميح 2 من 3',
    title: 'ماذا تفعل pop() هنا؟',
    body: 'عند تنفيذ pop() يُحذف آخر عنصر دخل وهو 12، فيبقى [5] فقط في المكدس.',
  },
  {
    kicker: 'التلميح 3 • توضيح القاعدة',
    title: 'آخر عملية تحدد الـ Top الجديد',
    body: 'أخيراً نُنفذ push(8)، فيوضع 8 فوق 5 مباشرة. إذن قيمة Top الآن هي 8!',
  },
];
