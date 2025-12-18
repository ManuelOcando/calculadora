/*
  script.js - Lógica básica de la calculadora

  Resumen: captura clicks en botones (.btn), construye una cadena 'expression',
  la muestra en el elemento '.display' y permite evaluar la expresión de forma
  controlada (con validaciones).
*/

// Referencias a elementos del DOM
const display = document.querySelector('.display'); // Elemento donde se muestra el resultado
const buttons = document.querySelectorAll('.btn');  // Todos los botones de la calculadora
const historyDiv = document.querySelector('.history'); // Contenedor del historial

// Estado de la calculadora
let firstOperand = '';
let operator = '';
let secondOperand = '';
let result = '';
let history = [];
let enteringSecond = false; // Indica si estamos escribiendo el segundo operando

// Actualiza el contenido del display.
// Si 'expression' está vacío muestra '0'.
// Actualiza el contenido del display según el estado
function updateDisplay() {
  if (!operator) {
    // Mostrando el primer operando
    display.textContent = firstOperand || '0';
  } else if (!enteringSecond) {
    // Operador seleccionado pero aún no se escribe el segundo operando
    display.textContent = firstOperand || '0';
  } else {
    // Mostrando el segundo operando
    display.textContent = secondOperand || '0';
  }
}

// Actualiza el historial visual
function updateHistory() {
  if (history.length === 0) {
    historyDiv.textContent = '';
    return;
  }
  historyDiv.innerHTML = history.map(item =>
    `<div>${item}</div>`
  ).join('');
}

// Comprueba si un carácter es un operador aritmético.
function isOperator(char) {
  return ['+', '-', '*', '/'].includes(char);
}

/*
  Añade un valor a la expresión (número, punto o operador)
  - Maneja el punto decimal evitando duplicados en el mismo número.
  - Evita operadores inválidos al inicio y reemplaza operadores consecutivos
    (por ejemplo, si el usuario escribe '4+' y luego presiona '-', se reemplaza '+' por '-').
*/
function appendValue(value) {
  // Decidir a qué operando agregar el valor
  if (!operator) {
    // Escribiendo el primer operando
    if (value === '.' && firstOperand.includes('.')) return;
    if (value === '.' && firstOperand === '') firstOperand = '0';
    firstOperand += value;
    updateDisplay();
  } else {
    // Escribiendo el segundo operando
    if (!enteringSecond) enteringSecond = true;
    if (value === '.' && secondOperand.includes('.')) return;
    if (value === '.' && secondOperand === '') secondOperand = '0';
    secondOperand += value;
    updateDisplay();
  }
}

// Borra el último carácter (C)
function clearEntry() {
  // Borra el último dígito del operando actual
  if (!operator) {
    firstOperand = firstOperand.slice(0, -1);
  } else if (enteringSecond) {
    secondOperand = secondOperand.slice(0, -1);
  }
  updateDisplay();
}

// Borra todo (AC)
function allClear() {
  firstOperand = '';
  operator = '';
  secondOperand = '';
  result = '';
  enteringSecond = false;
  history = [];
  updateDisplay();
  updateHistory();
}

/*
  Evalúa la expresión de forma controlada:
  1. Elimina operadores o puntos al final que puedan causar errores.
  2. Valida que sólo haya caracteres permitidos (dígitos, operadores, paréntesis, espacios y puntos).
  3. Evalúa usando Function en modo estricto (más controlado que eval, pero aún ejecuta código).
  4. Comprueba que el resultado es finito y recorta decimales innecesarios.
  -> Lanza excepciones en caso de entrada inválida o errores matemáticos.
*/
function safeEval(a, op, b) {
  // Evalúa la operación básica entre dos operandos
  const n1 = parseFloat(a);
  const n2 = parseFloat(b);
  if (isNaN(n1) || isNaN(n2)) throw new Error('Operandos inválidos');
  let res;
  switch (op) {
    case '+': res = n1 + n2; break;
    case '-': res = n1 - n2; break;
    case '*': res = n1 * n2; break;
    case '/':
      if (n2 === 0) throw new Error('División por cero');
      res = n1 / n2;
      break;
    default: throw new Error('Operador inválido');
  }
  // Limitar decimales
  if (Number.isFinite(res) && !Number.isInteger(res))
    return parseFloat(res.toFixed(10)).toString();
  return res.toString();
}

// Gestiona la acción de evaluar la expresión y captura errores para mostrar 'Error'
function evaluateExpression() {
  if (!firstOperand || !operator || !secondOperand) return;
  try {
    const res = safeEval(firstOperand, operator, secondOperand);
    // Guardar en historial
    const histItem = `${firstOperand} ${operator} ${secondOperand} = ${res}`;
    history.unshift(histItem);
    updateHistory();
    // Mostrar solo el resultado en el display
    display.textContent = res;
    // Preparar para nueva operación
    firstOperand = res;
    operator = '';
    secondOperand = '';
    enteringSecond = false;
  } catch (e) {
    display.textContent = 'Error';
    setTimeout(() => {
      firstOperand = '';
      operator = '';
      secondOperand = '';
      enteringSecond = false;
      updateDisplay();
    }, 1200);
  }
}

// Añade listeners a cada botón: lee su 'data-value' y ejecuta la acción correspondiente
buttons.forEach(btn => {
  btn.addEventListener('click', () => {
    const val = btn.dataset.value;
    if (isOperator(val)) {
      // Seleccionar operador solo si hay primer operando y no hay operador aún
      if (firstOperand && !operator) {
        operator = val;
        enteringSecond = false;
        updateDisplay();
      }
      return;
    }
    switch (val) {
      case 'C':
        clearEntry();
        break;
      case 'AC':
        allClear();
        break;
      case '=':
        evaluateExpression();
        break;
      default:
        appendValue(val);
    }
  });
});

// Botón Nueva operación: limpia operandos y display, pero deja historial
const newOpBtn = document.querySelector('.btn--newop');
if (newOpBtn) {
  newOpBtn.addEventListener('click', () => {
    firstOperand = '';
    operator = '';
    secondOperand = '';
    result = '';
    enteringSecond = false;
    updateDisplay();
    // El historial NO se borra
  });
}

// Soporte de teclado: números, operadores, punto, Enter (=), Backspace (C), Escape (AC)
document.addEventListener('keydown', (e) => {
  const key = e.key;
  if (/^[0-9]$/.test(key)) {
    appendValue(key);
    return;
  }
  if (key === '.') {
    appendValue('.');
    return;
  }
  if (["+", "-", "*", "/"].includes(key)) {
    if (firstOperand && !operator) {
      operator = key;
      enteringSecond = false;
      updateDisplay();
    }
    return;
  }
  if (key === 'Enter' || key === '=') {
    evaluateExpression();
    return;
  }
  if (key === 'Backspace') {
    clearEntry();
    return;
  }
  if (key === 'Escape') {
    allClear();
    return;
  }
});

// Inicializa el display e historial
updateDisplay();
updateHistory();
