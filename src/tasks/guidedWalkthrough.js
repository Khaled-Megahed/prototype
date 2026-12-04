export const GUIDED_WALKTHROUGH_TASK = {
  id: 'guided-walkthrough',
  titleAr: 'جولة موجهة: استكشاف عمليات المكدس',
  titleEn: 'Guided Walkthrough',
  descriptionAr:
    'نفّذ هذا المثال التفاعلي لتشاهد عملياً كيف تعمل العمليات الأربع الأساسية للمكدس (Push, Pop, Peek, is_empty) خطوة بخطوة مع تتبع المكدس والأسطر البرمجية.',
  starterCode: `def solve(_input):

    push(10)
    push(20)

    print("Top element:", peek())

    pop()

    push(30)

    print("Top element:", peek())

    pop()

    print("Is empty:", is_empty())

    return peek()
`,
  defaultInput: '',
};
