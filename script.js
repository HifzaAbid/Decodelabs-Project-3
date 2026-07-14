const display = document.getElementById('display');
const historyLine = document.getElementById('history-line');
const logList = document.getElementById('log-list');
const keys = document.querySelectorAll('.key');

let currentValue = '0';
let previousValue = null;
let currentOperator = null;
let justEvaluated = false;

function updateScreen() {
  display.textContent = currentValue;
  display.classList.add('pulse');
  setTimeout(() => display.classList.remove('pulse'), 150);
}

function updateHistoryLine() {
  if (previousValue !== null && currentOperator) {
    historyLine.textContent = previousValue + ' ' + currentOperator;
  } else {
    historyLine.textContent = '';
  }
}

function clearOperatorHighlight() {
  keys.forEach(k => k.classList.remove('is-active'));
}

function addLogEntry(text) {
  const emptyState = logList.querySelector('.log-empty');
  if (emptyState) emptyState.remove();

  const entry = document.createElement('li');
  entry.textContent = text;
  logList.insertBefore(entry, logList.firstChild);

  while (logList.children.length > 8) {
    logList.removeChild(logList.lastChild);
  }
}

function handleNumber(value) {
  if (justEvaluated) {
    currentValue = value;
    justEvaluated = false;
  } else if (currentValue === '0') {
    currentValue = value;
  } else {
    currentValue += value;
  }
  updateScreen();
}

function handleDecimal() {
  if (justEvaluated) {
    currentValue = '0.';
    justEvaluated = false;
  } else if (!currentValue.includes('.')) {
    currentValue += '.';
  }
  updateScreen();
}

function handleOperator(op, btn) {
  if (currentOperator && previousValue !== null && !justEvaluated) {
    evaluate();
  }
  previousValue = currentValue;
  currentOperator = op;
  justEvaluated = true;
  updateHistoryLine();
  clearOperatorHighlight();
  if (btn) btn.classList.add('is-active');
}

function evaluate() {
  if (currentOperator === null || previousValue === null) return;

  const a = parseFloat(previousValue);
  const b = parseFloat(currentValue);
  let result;

  switch (currentOperator) {
    case '+': result = a + b; break;
    case '−': result = a - b; break;
    case '×': result = a * b; break;
    case '÷': result = b === 0 ? 'Error' : a / b; break;
    default: return;
  }

  const equation = previousValue + ' ' + currentOperator + ' ' + currentValue;

  if (result !== 'Error') {
    result = Math.round((result + Number.EPSILON) * 1e10) / 1e10;
    result = String(result);
  }

  addLogEntry(equation + ' = ' + result);

  historyLine.textContent = equation + ' =';
  currentValue = result;
  previousValue = null;
  currentOperator = null;
  justEvaluated = true;
  clearOperatorHighlight();
  updateScreen();
}

function handlePercent() {
  currentValue = String(parseFloat(currentValue) / 100);
  updateScreen();
}

function handleBackspace() {
  if (justEvaluated) return;
  currentValue = currentValue.length > 1 ? currentValue.slice(0, -1) : '0';
  updateScreen();
}

function handleClear() {
  currentValue = '0';
  previousValue = null;
  currentOperator = null;
  justEvaluated = false;
  clearOperatorHighlight();
  updateHistoryLine();
  updateScreen();
}

keys.forEach(key => {
  key.addEventListener('click', () => {
    const action = key.dataset.action;
    const value = key.dataset.value;

    switch (action) {
      case 'number': handleNumber(value); break;
      case 'decimal': handleDecimal(); break;
      case 'operator': handleOperator(value, key); break;
      case 'equals': evaluate(); break;
      case 'percent': handlePercent(); break;
      case 'backspace': handleBackspace(); break;
      case 'clear': handleClear(); break;
    }
  });
});

document.addEventListener('keydown', (e) => {
  if (e.key >= '0' && e.key <= '9') handleNumber(e.key);
  else if (e.key === '.') handleDecimal();
  else if (e.key === '+') handleOperator('+', document.querySelector('[data-value="+"]'));
  else if (e.key === '-') handleOperator('−', document.querySelector('[data-value="−"]'));
  else if (e.key === '*') handleOperator('×', document.querySelector('[data-value="×"]'));
  else if (e.key === '/') { e.preventDefault(); handleOperator('÷', document.querySelector('[data-value="÷"]')); }
  else if (e.key === 'Enter' || e.key === '=') evaluate();
  else if (e.key === 'Backspace') handleBackspace();
  else if (e.key === 'Escape') handleClear();
});