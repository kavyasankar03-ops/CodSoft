/**
 * ============================================================
 *  CALC PRO – script.js
 *  Modern Scientific Calculator – Main Logic
 *  CodSoft Internship Project
 * ============================================================
 *
 *  Sections:
 *  1.  State variables
 *  2.  DOM references
 *  3.  Display helpers
 *  4.  State mutations (append number, operator, dot, etc.)
 *  5.  Calculation engine (evaluate expression)
 *  6.  Scientific functions
 *  7.  Button click handler (event delegation)
 *  8.  Keyboard input handler
 *  9.  Mode toggle (standard ↔ scientific)
 * 10.  Initialisation
 * ============================================================
 */

'use strict';

/* ─────────────────────────────────────────────
   1. STATE VARIABLES
   All calculator state lives in this object.
───────────────────────────────────────────── */
const state = {
  expression:   '',       // full expression string (shown in small display)
  displayValue: '0',      // current main display value
  justEvaluated: false,   // true right after = was pressed
  activeOp: null,         // which operator button is currently highlighted
  parenDepth: 0,          // tracks open parentheses for auto-close hint
};

/* ─────────────────────────────────────────────
   2. DOM REFERENCES
───────────────────────────────────────────── */
const displayEl    = document.getElementById('display');
const expressionEl = document.getElementById('expression');
const sciPanel     = document.getElementById('scientificPanel');
const modeToggle   = document.getElementById('modeToggle');

/* ─────────────────────────────────────────────
   3. DISPLAY HELPERS
───────────────────────────────────────────── */

/**
 * Sync the DOM display elements with current state.
 * Automatically shrinks large numbers to fit the screen.
 */
function updateDisplay() {
  // Show the main value
  displayEl.textContent = state.displayValue;
  // Remove error class first
  displayEl.classList.remove('error');

  // Show expression (history) line
  expressionEl.textContent = state.expression;

  // Dynamic font sizing based on length
  const len = state.displayValue.length;
  if (len > 16)      displayEl.style.fontSize = '1.1rem';
  else if (len > 12) displayEl.style.fontSize = '1.5rem';
  else if (len > 9)  displayEl.style.fontSize = '2rem';
  else if (len > 6)  displayEl.style.fontSize = '2.3rem';
  else               displayEl.style.fontSize = '';
}

/**
 * Show an error message on the display with a shake animation.
 * @param {string} msg - The error string to display.
 */
function showError(msg) {
  state.displayValue = msg;
  state.expression   = '';
  state.justEvaluated = false;
  displayEl.textContent = msg;
  displayEl.classList.add('error');
  displayEl.style.fontSize = '';
  expressionEl.textContent = '';
  // Reset state after showing error
  setTimeout(() => {
    state.displayValue = '0';
    state.expression   = '';
    updateDisplay();
  }, 2200);
}

/**
 * Flash a brief pop animation on a button element.
 * @param {HTMLElement} btn
 */
function popAnimate(btn) {
  if (!btn) return;
  btn.classList.remove('btn-pop');
  // Force reflow so the class re-triggers
  void btn.offsetWidth;
  btn.classList.add('btn-pop');
  btn.addEventListener('animationend', () => btn.classList.remove('btn-pop'), { once: true });
}

/* ─────────────────────────────────────────────
   4. STATE MUTATION FUNCTIONS
───────────────────────────────────────────── */

/**
 * Append a digit (0–9) to the expression.
 * If we just finished a calculation, start fresh.
 * @param {string} digit
 */
function appendDigit(digit) {
  if (state.justEvaluated) {
    // After =, typing a new digit starts fresh
    state.expression  = '';
    state.displayValue = digit;
    state.justEvaluated = false;
    updateDisplay();
    return;
  }

  // Prevent multiple leading zeros (e.g. "007")
  if (state.displayValue === '0' && digit !== '.') {
    state.displayValue = digit;
  } else {
    // Limit input to 16 significant digits to avoid overflow
    if (state.displayValue.replace(/[^0-9]/g, '').length >= 16) return;
    state.displayValue += digit;
  }

  state.expression += digit;
  clearActiveOp();
  updateDisplay();
}

/**
 * Append an arithmetic operator (+, −, ×, ÷).
 * Replaces the last operator if pressed consecutively.
 * @param {string} op – display symbol (÷ × − +)
 */
function appendOperator(op) {
  state.justEvaluated = false;

  // If expression ends with an operator already, replace it
  const lastChar = state.expression.slice(-1);
  if (['+', '−', '×', '÷'].includes(lastChar)) {
    state.expression = state.expression.slice(0, -1) + op;
    state.displayValue = op;
    updateDisplay();
    highlightOp(op);
    return;
  }

  // Allow negative start: if expression is empty and op is −
  if (state.expression === '' && op === '−') {
    state.expression  = '−';
    state.displayValue = '-';
    updateDisplay();
    return;
  }

  if (state.expression === '') return; // nothing to operate on yet

  state.expression  += op;
  state.displayValue = op;
  highlightOp(op);
  updateDisplay();
}

/**
 * Append a decimal point.
 * Prevents double decimals in the current number segment.
 */
function appendDot() {
  if (state.justEvaluated) {
    state.expression  = '0.';
    state.displayValue = '0.';
    state.justEvaluated = false;
    updateDisplay();
    return;
  }

  // Find the last number segment in the expression
  const segments = state.expression.split(/[+\−\×\÷()]/);
  const lastSeg  = segments[segments.length - 1];

  // If current segment already has a dot, do nothing
  if (lastSeg.includes('.')) return;

  // If expression is empty or last char is an operator, prefix 0
  const lastChar = state.expression.slice(-1);
  if (state.expression === '' || ['+','−','×','÷','('].includes(lastChar)) {
    state.expression  += '0.';
    state.displayValue = '0.';
  } else {
    state.expression  += '.';
    state.displayValue += '.';
  }

  clearActiveOp();
  updateDisplay();
}

/**
 * Append an open or close parenthesis.
 * @param {string} paren - '(' or ')'
 */
function appendParen(paren) {
  if (paren === '(') {
    state.parenDepth++;
    // If previous char is digit, insert × before (
    const last = state.expression.slice(-1);
    if (last && !isNaN(last)) {
      state.expression += '×(';
    } else {
      state.expression += '(';
    }
    state.displayValue = '(';
  } else {
    // Only close if there's a matching open paren
    if (state.parenDepth <= 0) return;
    state.parenDepth--;
    state.expression += ')';
    state.displayValue = ')';
  }
  state.justEvaluated = false;
  clearActiveOp();
  updateDisplay();
}

/**
 * Calculate percentage of the current number (÷ 100).
 */
function applyPercent() {
  if (!state.expression) return;
  try {
    const segments = state.expression.split(/([+\−×÷])/);
    // Get the last numeric part and divide by 100
    const lastNum = parseFloat(segments[segments.length - 1]);
    if (isNaN(lastNum)) return;
    const percentVal = lastNum / 100;
    segments[segments.length - 1] = String(percentVal);
    state.expression = segments.join('');
    state.displayValue = String(percentVal);
    updateDisplay();
  } catch {
    showError('Invalid percent');
  }
}

/**
 * Toggle positive/negative sign on the last number in the expression.
 */
function toggleSign() {
  if (!state.expression || state.expression === '0') return;
  // Find last number and negate it
  const match = state.expression.match(/(−?\d*\.?\d+)([^0-9.]*)$/);
  if (match) {
    const num = parseFloat(match[1]);
    const negated = -num;
    state.expression = state.expression.slice(0, state.expression.lastIndexOf(match[1])) + String(negated) + match[2];
    state.displayValue = String(negated);
    updateDisplay();
  }
}

/**
 * Delete the last character from the expression.
 */
function deleteLast() {
  if (state.justEvaluated) {
    clearAll();
    return;
  }
  if (!state.expression) return;

  const lastChar = state.expression.slice(-1);

  // Track paren depth
  if (lastChar === '(') state.parenDepth = Math.max(0, state.parenDepth - 1);
  if (lastChar === ')') state.parenDepth++;

  state.expression = state.expression.slice(0, -1);

  // Update displayValue to last meaningful item
  if (!state.expression) {
    state.displayValue = '0';
  } else {
    // Show the last number/operator in the expression
    const parts = state.expression.match(/(−?\d*\.?\d+|[+\−×÷()])$/);
    state.displayValue = parts ? parts[0] : state.expression.slice(-1);
  }

  clearActiveOp();
  updateDisplay();
}

/**
 * Clear everything – reset to initial state.
 */
function clearAll() {
  state.expression   = '';
  state.displayValue = '0';
  state.justEvaluated = false;
  state.parenDepth   = 0;
  clearActiveOp();
  updateDisplay();
}

/* ─────────────────────────────────────────────
   5. CALCULATION ENGINE
───────────────────────────────────────────── */

/**
 * Evaluate the current expression and show result.
 * Uses a safe replacement of custom symbols before eval().
 */
function calculate() {
  if (!state.expression || state.justEvaluated) return;

  // Save the expression for the history line
  const originalExpression = state.expression;

  try {
    // Auto-close any open parentheses
    let expr = state.expression;
    for (let i = 0; i < state.parenDepth; i++) expr += ')';

    // Replace display symbols with JS-compatible equivalents
    expr = expr
      .replace(/÷/g, '/')
      .replace(/×/g, '*')
      .replace(/−/g, '-');

    // Validate: only allow safe characters (digits, operators, parens, dot)
    if (!/^[0-9+\-*/.()e ]+$/.test(expr)) {
      throw new Error('Invalid characters in expression');
    }

    // Evaluate
    // eslint-disable-next-line no-new-func
    const result = Function('"use strict"; return (' + expr + ')')();

    // Handle special result cases
    if (!isFinite(result)) {
      showError('Cannot divide by zero');
      return;
    }
    if (isNaN(result)) {
      showError('Invalid expression');
      return;
    }

    // Round floating point noise (e.g. 0.1 + 0.2 = 0.3, not 0.30000000000000004)
    const rounded = parseFloat(result.toPrecision(12));

    state.expression   = String(rounded);
    state.displayValue = String(rounded);
    state.justEvaluated = true;
    state.parenDepth   = 0;

    // Show original expression in history line
    expressionEl.textContent = originalExpression + ' =';
    displayEl.textContent    = state.displayValue;
    clearActiveOp();

    // Dynamically adjust font size
    updateDisplay();
    expressionEl.textContent = originalExpression + ' =';

  } catch (err) {
    showError('Error');
    console.warn('Calc error:', err.message);
  }
}

/* ─────────────────────────────────────────────
   6. SCIENTIFIC FUNCTIONS
───────────────────────────────────────────── */

/**
 * Apply a trig / log function to the current expression value.
 * @param {string} fn - 'sin', 'cos', 'tan', 'log', 'ln'
 */
function applyTrig(fn) {
  // Get current display value as number
  const raw = parseFloat(state.displayValue);
  if (isNaN(raw)) { showError('Enter a number first'); return; }

  let result;
  const rad = (raw * Math.PI) / 180; // convert degrees → radians for trig

  switch (fn) {
    case 'sin': result = Math.sin(rad); break;
    case 'cos': result = Math.cos(rad); break;
    case 'tan':
      // tan(90°) and tan(270°) are undefined
      if (Math.abs(raw % 180) === 90) { showError('Undefined'); return; }
      result = Math.tan(rad);
      break;
    case 'log':
      if (raw <= 0) { showError('Domain error'); return; }
      result = Math.log10(raw);
      break;
    case 'ln':
      if (raw <= 0) { showError('Domain error'); return; }
      result = Math.log(raw);
      break;
    default: return;
  }

  const rounded = parseFloat(result.toPrecision(10));
  state.expression   = `${fn}(${raw}) = ${rounded}`;
  state.displayValue = String(rounded);
  state.justEvaluated = true;
  updateDisplay();
  expressionEl.textContent = `${fn}(${raw}) =`;
}

/**
 * Apply square root to the current display value.
 */
function applySqrt() {
  const raw = parseFloat(state.displayValue);
  if (isNaN(raw)) { showError('Enter a number first'); return; }
  if (raw < 0)    { showError('No real root'); return; }
  const result = parseFloat(Math.sqrt(raw).toPrecision(10));
  state.expression   = `√(${raw}) = ${result}`;
  state.displayValue = String(result);
  state.justEvaluated = true;
  updateDisplay();
  expressionEl.textContent = `√(${raw}) =`;
}

/**
 * Begin a power operation: sets base then awaits exponent.
 */
function applyPow() {
  if (!state.expression) { showError('Enter a number first'); return; }
  state.expression  += '^';
  state.displayValue = '^';
  updateDisplay();
}

/**
 * Insert π constant into expression.
 */
function insertPi() {
  const pi = String(Math.PI);
  state.expression  += pi;
  state.displayValue = pi;
  state.justEvaluated = false;
  updateDisplay();
}

/**
 * Insert Euler's number e into expression.
 */
function insertEuler() {
  const e = String(Math.E);
  state.expression  += e;
  state.displayValue = e;
  state.justEvaluated = false;
  updateDisplay();
}

/**
 * Apply 1/x inverse function.
 */
function applyInverse() {
  const raw = parseFloat(state.displayValue);
  if (isNaN(raw))     { showError('Enter a number first'); return; }
  if (raw === 0)      { showError('Cannot divide by zero'); return; }
  const result = parseFloat((1 / raw).toPrecision(10));
  state.expression   = `1/(${raw}) = ${result}`;
  state.displayValue = String(result);
  state.justEvaluated = true;
  updateDisplay();
  expressionEl.textContent = `1/(${raw}) =`;
}

/* ─────────────────────────────────────────────
   6b. POWER CALCULATION HELPER
   Handle the '^' symbol in expression evaluation.
───────────────────────────────────────────── */

/**
 * Evaluate expression with '^' as Math.pow.
 * Called in the main calculate() flow.
 */
function preprocessPower(expr) {
  // Replace a^b with Math.pow(a,b) — handle sequences like 2^10
  return expr.replace(/(-?\d*\.?\d+)\^(-?\d*\.?\d+)/g, (_, base, exp) => {
    return String(Math.pow(parseFloat(base), parseFloat(exp)));
  });
}

/* ─────────────────────────────────────────────
   7. BUTTON CLICK HANDLER (EVENT DELEGATION)
   We attach ONE listener to the whole page and
   route actions based on data-action attributes.
───────────────────────────────────────────── */
document.addEventListener('click', function (e) {
  const btn = e.target.closest('.btn');
  if (!btn) return;

  // Pop animation
  popAnimate(btn);

  const action = btn.dataset.action;

  switch (action) {
    case 'num':          appendDigit(btn.dataset.val); break;
    case 'op':           appendOperator(btn.dataset.val); break;
    case 'dot':          appendDot(); break;
    case 'paren':        appendParen(btn.dataset.paren); break;
    case 'percent':      applyPercent(); break;
    case 'toggle-sign':  toggleSign(); break;
    case 'delete':       deleteLast(); break;
    case 'clear':        clearAll(); break;
    case 'equals':       evaluateWithPower(); break;

    // Scientific actions
    case 'trig':         applyTrig(btn.dataset.fn); break;
    case 'sqrt':         applySqrt(); break;
    case 'pow':          applyPow(); break;
    case 'pi':           insertPi(); break;
    case 'euler':        insertEuler(); break;
    case 'inv':          applyInverse(); break;
  }
});

/**
 * Wrapper for calculate() that first preprocesses '^' (power).
 */
function evaluateWithPower() {
  // Pre-process power before standard evaluation
  state.expression = preprocessPower(state.expression);
  calculate();
}

/* ─────────────────────────────────────────────
   8. KEYBOARD INPUT HANDLER
   Maps keyboard keys to calculator actions.
───────────────────────────────────────────── */
document.addEventListener('keydown', function (e) {
  // Don't intercept browser shortcuts (Ctrl+R, etc.)
  if (e.ctrlKey || e.altKey || e.metaKey) return;

  const key = e.key;

  // Prevent default for calculator keys (avoid page scroll with arrows)
  const calcKeys = ['0','1','2','3','4','5','6','7','8','9',
                    '+','-','*','/','.','%','(',')',
                    'Enter','Backspace','Escape','Delete','='];
  if (calcKeys.includes(key)) e.preventDefault();

  // Map key → button ID for visual feedback
  const keyToId = {
    '0': 'btn-0', '1': 'btn-1', '2': 'btn-2', '3': 'btn-3',
    '4': 'btn-4', '5': 'btn-5', '6': 'btn-6', '7': 'btn-7',
    '8': 'btn-8', '9': 'btn-9',
    '+': 'btn-add', '-': 'btn-sub', '*': 'btn-mul', '/': 'btn-div',
    '.': 'btn-dot', '%': 'btn-percent',
    '(': 'btn-open-paren', ')': 'btn-close-paren',
    'Enter': 'btn-equals', '=': 'btn-equals',
    'Backspace': 'btn-del', 'Delete': 'btn-clear', 'Escape': 'btn-clear',
  };

  if (keyToId[key]) {
    const el = document.getElementById(keyToId[key]);
    if (el) { popAnimate(el); el.classList.add('active-op-flash'); }
    setTimeout(() => {
      const el = document.getElementById(keyToId[key]);
      if (el) el.classList.remove('active-op-flash');
    }, 150);
  }

  // Handle actions
  if (key >= '0' && key <= '9')              appendDigit(key);
  else if (key === '.')                        appendDot();
  else if (key === '+')                        appendOperator('+');
  else if (key === '-')                        appendOperator('−');
  else if (key === '*')                        appendOperator('×');
  else if (key === '/')                        appendOperator('÷');
  else if (key === '%')                        applyPercent();
  else if (key === '(')                        appendParen('(');
  else if (key === ')')                        appendParen(')');
  else if (key === 'Enter' || key === '=')    evaluateWithPower();
  else if (key === 'Backspace')               deleteLast();
  else if (key === 'Escape' || key === 'Delete') clearAll();
});

/* ─────────────────────────────────────────────
   9. MODE TOGGLE  (Standard ↔ Scientific)
───────────────────────────────────────────── */
let scientificMode = false;

modeToggle.addEventListener('click', () => {
  scientificMode = !scientificMode;
  modeToggle.classList.toggle('active', scientificMode);
  modeToggle.setAttribute('aria-pressed', String(scientificMode));

  if (scientificMode) {
    sciPanel.classList.add('open');
    sciPanel.setAttribute('aria-hidden', 'false');
  } else {
    sciPanel.classList.remove('open');
    sciPanel.setAttribute('aria-hidden', 'true');
  }
});

/* ─────────────────────────────────────────────
   10. OPERATOR HIGHLIGHT HELPERS
───────────────────────────────────────────── */

/**
 * Highlight the currently active operator button.
 * @param {string} op
 */
function highlightOp(op) {
  clearActiveOp();
  const opMap = { '+': 'btn-add', '−': 'btn-sub', '×': 'btn-mul', '÷': 'btn-div' };
  const id = opMap[op];
  if (id) {
    const el = document.getElementById(id);
    if (el) el.classList.add('active-op');
    state.activeOp = id;
  }
}

/**
 * Remove the active-op highlight from all operator buttons.
 */
function clearActiveOp() {
  if (state.activeOp) {
    const el = document.getElementById(state.activeOp);
    if (el) el.classList.remove('active-op');
    state.activeOp = null;
  }
}

/* ─────────────────────────────────────────────
   11. INITIALISATION
───────────────────────────────────────────── */

/**
 * Initialise the calculator on page load.
 */
function init() {
  updateDisplay();
  console.log('✅ Calc Pro loaded. Keyboard enabled, scientific mode available.');
}

// Run on DOM ready
document.addEventListener('DOMContentLoaded', init);
