
const expressionDisplay = document.getElementById("expression");
const resultDisplay = document.getElementById("result");
const keypad = document.getElementById("keypad");

let expression = "";
let justCalculated = false;
let lastAnswer = "";

function formatNumber(number) {
  if (!Number.isFinite(number)) {
    throw new Error("Invalid calculation");
  }

  if (Object.is(number, -0)) number = 0;

  return Number(number.toPrecision(12)).toString();
}

function calculate(input) {
  const text = input
    .replace(/×/g, "*")
    .replace(/÷/g, "/")
    .replace(/−/g, "-")
    .replace(/\s/g, "");

  let position = 0;

  function parseExpression() {
    let value = parseTerm();

    while (position < text.length) {
      const operator = text[position];

      if (operator !== "+" && operator !== "-") break;

      position++;
      const next = parseTerm();

      value = operator === "+"
        ? value + next
        : value - next;
    }

    return value;
  }

  function parseTerm() {
    let value = parseUnary();

    while (position < text.length) {
      const operator = text[position];

      if (operator !== "*" && operator !== "/") break;

      position++;
      const next = parseUnary();

      if (operator === "/" && next === 0) {
        throw new Error("Cannot divide by zero");
      }

      value = operator === "*"
        ? value * next
        : value / next;
    }

    return value;
  }

  function parseUnary() {
    if (text[position] === "+") {
      position++;
      return parseUnary();
    }

    if (text[position] === "-") {
      position++;
      return -parseUnary();
    }

    return parseNumber();
  }

  function parseNumber() {
    const start = position;
    let decimalFound = false;

    while (position < text.length) {
      const char = text[position];

      if (char >= "0" && char <= "9") {
        position++;
      } else if (char === "." && !decimalFound) {
        decimalFound = true;
        position++;
      } else {
        break;
      }
    }

    if (start === position) {
      throw new Error("Number expected");
    }

    let value = Number(text.slice(start, position));

    if (!Number.isFinite(value)) {
      throw new Error("Invalid number");
    }

    while (text[position] === "%") {
      value /= 100;
      position++;
    }

    return value;
  }

  if (!text) throw new Error("Empty expression");

  const answer = parseExpression();

  if (position !== text.length || !Number.isFinite(answer)) {
    throw new Error("Invalid expression");
  }

  return answer;
}

function showDisplay() {
  expressionDisplay.textContent = expression || "0";

  if (!expression) {
    resultDisplay.textContent = "0";
    return;
  }

  try {
    resultDisplay.textContent = formatNumber(calculate(expression));
  } catch (error) {
    resultDisplay.textContent = " ";
  }
}

function addValue(value) {
  const operators = ["+", "−", "×", "÷"];
  const isOperator = operators.includes(value);

  if (justCalculated) {
    if (isOperator) {
      expression = lastAnswer;
    } else {
      expression = "";
    }

    justCalculated = false;
  }

  if (isOperator) {
    if (!expression) {
      if (value === "−") expression = "−";
      showDisplay();
      return;
    }

    const last = expression.slice(-1);

    if (operators.includes(last)) {
      expression = expression.slice(0, -1) + value;
    } else {
      expression += value;
    }

    showDisplay();
    return;
  }

  if (value === ".") {
    const currentNumber = expression.split(/[+−×÷]/).pop();

    if (currentNumber.includes(".")) return;

    if (!currentNumber) expression += "0";
  }

  if (value === "%" && !/[0-9]$/.test(expression)) return;

  if (expression.length >= 40) return;

  expression += value;
  showDisplay();
}

function clearAll() {
  expression = "";
  lastAnswer = "";
  justCalculated = false;
  showDisplay();
}

function backspace() {
  if (justCalculated) {
    clearAll();
    return;
  }

  expression = expression.slice(0, -1);
  showDisplay();
}

function showAnswer() {
  if (!expression) return;

  try {
    const answer = calculate(expression);
    lastAnswer = formatNumber(answer);

    // Keep the original calculation visible.
    expressionDisplay.textContent = expression;
    resultDisplay.textContent = lastAnswer;

    justCalculated = true;
  } catch (error) {
    resultDisplay.textContent =
      error.message === "Cannot divide by zero"
        ? "Cannot divide by 0"
        : "Invalid input";
  }
}

keypad.addEventListener("click", function(event) {
  const button = event.target.closest("button");
  if (!button) return;

  const action = button.dataset.action;
  const value = button.dataset.value;

  if (action === "clear") {
    clearAll();
  } else if (action === "backspace") {
    backspace();
  } else if (action === "equals") {
    showAnswer();
  } else if (value !== undefined) {
    addValue(value);
  }
});

document.addEventListener("keydown", function(event) {
  const key = event.key;

  if (/^[0-9.]$/.test(key)) {
    addValue(key);
  } else if (key === "+") {
    addValue("+");
  } else if (key === "-") {
    addValue("−");
  } else if (key === "*") {
    addValue("×");
  } else if (key === "/") {
    event.preventDefault();
    addValue("÷");
  } else if (key === "%") {
    addValue("%");
  } else if (key === "Enter" || key === "=") {
    event.preventDefault();
    showAnswer();
  } else if (key === "Backspace") {
    backspace();
  } else if (key === "Escape" || key === "Delete") {
    clearAll();
  }
});

showDisplay();
