import { BookOpenCheck, Code2, AlertCircle } from 'lucide-react';

function fmt(val) {
  if (val === null || val === undefined) return 'None';
  if (typeof val === 'string') return `"${val}"`;
  if (typeof val === 'boolean') return val ? 'True' : 'False';
  if (Array.isArray(val) || typeof val === 'object') return JSON.stringify(val);
  return String(val);
}

function buildArabicExplanation(event, hasExecuted) {
  if (!event) {
    if (!hasExecuted) {
      return {
        title: 'جاهز للتنفيذ',
        body: 'اضغط على زر "تشغيل" لتنفيذ كود بايثون داخل المتصفح وتسجيل كل عملية على المكدس خطوة بخطوة.',
        tone: 'neutral',
      };
    }
    return {
      title: 'الحالة الابتدائية (المكدس فارغ)',
      body: 'قبل تنفيذ أي عملية، يبدأ المكدس فارغاً تماماً []. استخدم أزرار التنقل أو "تشغيل العرض" لمتابعة كل عملية ومشاهدة تغير المكدس.',
      tone: 'neutral',
    };
  }

  const stack = Array.isArray(event.stack) ? event.stack : [];
  const stackStr = `[${stack.map(fmt).join(', ')}]`;
  const valStr = fmt(event.value);
  const resStr = fmt(event.result);

  if (event.error) {
    const actionAr =
      event.op === 'pop'
        ? 'حذف عنصر من مكدس فارغ'
        : 'قراءة العنصر العلوي من مكدس فارغ';
    return {
      title: `خطأ: ${event.op}() على مكدس فارغ`,
      body: `حدث خطأ: حاول البرنامج ${actionAr}. عندما يكون المكدس فارغاً لا يوجد أي عنصر في Top، مما يسبب حالة Stack Underflow.`,
      tone: 'error',
      stackStr,
      resultText: 'Error (IndexError)',
    };
  }

  switch (event.op) {
    case 'push':
      return {
        title: `عملية الإضافة Push(${valStr})`,
        body: `أضفنا العنصر ${valStr} إلى أعلى المكدس. أصبح العنصر ${valStr} هو العنصر الموجود في Top، وأصبح عدد عناصر المكدس الآن ${stack.length}.`,
        tone: 'push',
        stackStr,
        resultText: 'None (تعديل المكدس)',
      };

    case 'pop': {
      const nextTopMsg =
        stack.length > 0
          ? `لاحظ أن العنصر السابق (${fmt(stack[stack.length - 1])}) أصبح الآن هو Top.`
          : 'أصبح المكدس فارغاً الآن لأننا أزلنا العنصر الوحيد المتبقي.';
      return {
        title: `عملية الحذف Pop() ← ${resStr}`,
        body: `تم حذف العنصر الموجود في أعلى المكدس (${resStr}) وإرجاع قيمته. ${nextTopMsg}`,
        tone: 'pop',
        stackStr,
        resultText: resStr,
      };
    }

    case 'peek':
      return {
        title: `عملية المعاينة Peek() ← ${resStr}`,
        body: `قرأنا قيمة العنصر الموجود في الأعلى (${resStr}) دون حذفه. لذلك لم تتغير حالة المكدس وبقي العنصر في Top.`,
        tone: 'peek',
        stackStr,
        resultText: resStr,
      };

    case 'is_empty':
      return {
        title: `فحص الفراغ is_empty() ← ${resStr}`,
        body: `تحققنا مما إذا كان المكدس فارغاً، فكانت النتيجة ${resStr} (${
          event.result ? 'المكدس لا يحتوي على عناصر' : `يحتوي على ${stack.length} عنصر`
        }). هذه العملية لا تضيف ولا تحذف أي عنصر.`,
        tone: 'check',
        stackStr,
        resultText: resStr,
      };

    default:
      return {
        title: `عملية: ${event.op}`,
        body: `تم تنفيذ العملية ${event.op}.`,
        tone: 'neutral',
        stackStr,
        resultText: resStr,
      };
  }
}

export function StepExplanation({ currentEvent = null, hasExecuted = false }) {
  const info = buildArabicExplanation(currentEvent, hasExecuted);

  return (
    <div className={`explanation-card explanation-card--${info.tone}`}>
      <div className="explanation-header">
        <div className="explanation-title-wrap">
          {info.tone === 'error' ? (
            <AlertCircle size={18} className="explanation-icon" />
          ) : (
            <BookOpenCheck size={18} className="explanation-icon" />
          )}
          <h3>{info.title}</h3>
        </div>

        {currentEvent && typeof currentEvent.sourceLine === 'number' && (
          <span className="explanation-line-tag" dir="ltr">
            <Code2 size={13} />
            line {currentEvent.sourceLine}
          </span>
        )}
      </div>

      <p className="explanation-body">{info.body}</p>

      {currentEvent && (
        <div className="explanation-facts">
          <div className="fact-box">
            <span className="fact-label">القيمة المُرجعة</span>
            <code className="fact-value" dir="ltr">
              {info.resultText}
            </code>
          </div>
          <div className="fact-box">
            <span className="fact-label">حالة المكدس بعد الخطوة</span>
            <code className="fact-value" dir="ltr">
              {info.stackStr}
            </code>
          </div>
        </div>
      )}
    </div>
  );
}
