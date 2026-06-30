import { py2vega, Py2VegaError } from '../main.js';

interface TestResult {
  name: string;
  passed: boolean;
  expected?: any;
  actual?: any;
}

const results: TestResult[] = [];

function assertEqual(actual: any, expected: any, name: string) {
  const passed = actual === expected;
  results.push({ name, passed, expected, actual: passed ? undefined : actual });
}

function test(name: string, fn: () => void) {
  try {
    fn();
  } catch (e) {
    results.push({
      name,
      passed: false,
      expected: 'no error',
      actual: (e as Error).message,
    });
  }
}

function printResults() {
  const passed = results.filter(r => r.passed).length;
  const failed = results.length - passed;

  console.log(`\n${results.length} tests → ${passed} passed, ${failed} failed\n`);

  results.forEach(r => {
    console.log(`${r.passed ? '✅' : '❌'} ${r.name}`);
    if (!r.passed) {
      console.log(`   expected: ${r.expected}`);
      console.log(`   got:      ${r.actual}`);
    }
  });

  return failed === 0 ? 0 : 1;
}

// CORE EXPRESSION TESTS
test('simple comparison', () => {
  assertEqual(
    py2vega('datum.value > 100'),
    'datum.value > 100',
    'comparison'
  );
});

test('equality check', () => {
  assertEqual(
    py2vega("datum.status == 'alert'"),
    "datum.status == 'alert'",
    'equality'
  );
});

test('binary arithmetic', () => {
  assertEqual(
    py2vega('datum.a + datum.b'),
    'datum.a + datum.b',
    'addition'
  );
});

test('nested arithmetic precedence', () => {
  assertEqual(
    py2vega('datum.a + datum.b * 2'),
    'datum.a + (datum.b * 2)',
    'precedence'
  );
});

// TERNARY TESTS
test('simple ternary', () => {
  assertEqual(
    py2vega("'red' if datum.status == 'alert' else 'green'"),
    "(datum.status == 'alert') ? 'red' : 'green'",
    'ternary'
  );
});

test('complex ternary', () => {
  assertEqual(
    py2vega('abs(datum.value) * 2 if datum.active else 0'),
    "datum.active ? (abs(datum.value) * 2) : 0",
    'complex ternary'
  );
});

// FUNCTION TESTS
test('function call', () => {
  assertEqual(
    py2vega('abs(datum.value)'),
    'abs(datum.value)',
    'abs()'
  );
});

// BOOLEAN LOGIC
test('and operator', () => {
  assertEqual(
    py2vega('datum.a > 1 and datum.b < 5'),
    '(datum.a > 1) && (datum.b < 5)',
    'and'
  );
});

test('or operator', () => {
  assertEqual(
    py2vega('datum.a > 1 or datum.b < 5'),
    '(datum.a > 1) || (datum.b < 5)',
    'or'
  );
});

test('not operator', () => {
  assertEqual(
    py2vega('not datum.active'),
    '!(datum.active)',
    'not'
  );
});

// ERROR HANDLING
test('invalid syntax throws', () => {
  try {
    py2vega('!!!');
    throw new Error('should fail');
  } catch (e) {
    if (e instanceof Py2VegaError) return;
    throw e;
  }
});

test('non-string input throws', () => {
  try {
    py2vega(123 as any);
    throw new Error('should fail');
  } catch (e) {
    if (e instanceof Py2VegaError) return;
    throw e;
  }
});

process.exit(printResults());
