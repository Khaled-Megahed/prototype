/**
 * Balanced Brackets coding challenge definition and JavaScript reference solution.
 */

export const SAMPLE_TEST_INPUTS = [
  '()',
  '{[()]}',
  '([)]',
  '(((',
  '())',
  '',
  '[]{}',
];

export function solveBalancedBracketsReference(text) {
  if (typeof text !== 'string') {
    return false;
  }

  const pairs = {
    ')': '(',
    ']': '[',
    '}': '{',
  };

  const stack = [];
  for (const char of text) {
    if (char === '(' || char === '[' || char === '{') {
      stack.push(char);
    } else if (char === ')' || char === ']' || char === '}') {
      if (stack.length === 0) {
        return false;
      }
      if (stack.pop() !== pairs[char]) {
        return false;
      }
    }
  }

  return stack.length === 0;
}

export const BALANCED_BRACKETS_TESTS = SAMPLE_TEST_INPUTS.map((input, index) => ({
  id: `test-${index + 1}`,
  input,
  expected: solveBalancedBracketsReference(input),
}));

export const BALANCED_BRACKETS_TASK = {
  id: 'balanced-brackets',
  titleAr: 'تحدي برمجي: التحقق من توازن الأقواس',
  titleEn: 'Check Balanced Brackets',
  descriptionAr:
    'اكتب دالة بايثون solve(text) تتحقق مما إذا كان النص يحتوي على أقواس متوازنة بشكل صحيح باستخدام المكدس (Stack) عبر الدوال push و pop و peek و is_empty.',
  examples: [
    { input: '()', output: 'True' },
    { input: '{[()]}', output: 'True' },
    { input: '([)]', output: 'False' },
    { input: '(((', output: 'False' },
    { input: '())', output: 'False' },
  ],
  defaultInput: '{[()()]}',
  starterCode: `def solve(text):

    pairs = {
        ')': '(',
        ']': '[',
        '}': '{'
    }

    for char in text:

        if char in "([{":
            push(char)

        elif char in ")]}":

            if is_empty():
                return False

            if pop() != pairs[char]:
                return False

    return is_empty()
`,
  tests: BALANCED_BRACKETS_TESTS,
};
