const TASKS = [
    {
        title: 'Привет, мир!',
        description: 'Напишите функцию `hello()`, которая возвращает строку "Hello, World!".',
        checkHint: 'Функция должна возвращать ровно "Hello, World!"'
    },
    {
        title: 'Сумма двух чисел',
        description: 'Напишите функцию `sum(a, b)`, которая возвращает сумму двух чисел.',
        checkHint: 'Используйте return a + b'
    },
    {
        title: 'Чётное или нечётное',
        description: 'Напишите функцию `isEven(n)`, которая возвращает true, если число чётное, и false если нечётное.',
        checkHint: 'Используйте оператор %'
    },
    {
        title: 'Факториал',
        description: 'Напишите функцию `factorial(n)`, которая вычисляет факториал числа n (n! = 1×2×3×...×n).',
        checkHint: 'Можно через цикл или рекурсию'
    },
    {
        title: 'Палиндром',
        description: 'Напишите функцию `isPalindrome(s)`, которая проверяет, является ли строка палиндромом. Регистр и пробелы не учитывайте.',
        checkHint: 'Приведите к нижнему регистру и уберите пробелы'
    },
    {
        title: 'Числа Фибоначчи',
        description: 'Напишите функцию `fibonacci(n)`, возвращающую n-е число Фибоначчи. F(0)=0, F(1)=1.',
        checkHint: 'Можно через цикл, без рекурсии для скорости'
    },
    {
        title: 'Сортировка пузырьком',
        description: 'Напишите функцию `bubbleSort(arr)`, сортирующую массив чисел методом пузырька.',
        checkHint: 'Два вложенных цикла, сравнивайте соседние элементы'
    },
    {
        title: 'Поиск подстроки',
        description: 'Напишите функцию `strStr(haystack, needle)`, возвращающую индекс первого вхождения needle в haystack или -1.',
        checkHint: 'Можно через indexOf, а можно вручную'
    }
];

let currentTaskIndex = 0;

const aiTutor = new AITutor(AI_CONFIG);

const taskTextDiv = document.getElementById('task-text');
const codeInput = document.getElementById('code-input');
const checkBtn = document.getElementById('check-btn');
const hintBtn = document.getElementById('hint-btn');
const resetBtn = document.getElementById('reset-btn');
const aiFeedbackDiv = document.getElementById('ai-feedback');
const pupilLeft = document.getElementById('pupilLeft');
const pupilRight = document.getElementById('pupilRight');
const clipMouth = document.getElementById('clipMouth');
const clipChar = document.getElementById('clipCharacter');

const TUTOR = {
    setMood(eyes, mouth, statusText) {
        pupilLeft.style.transform = eyes;
        pupilRight.style.transform = eyes;
        clipMouth.className = 'clip-mouth ' + mouth;
        if (statusText) {
            const el = document.getElementById('tutorStatus');
            if (el) el.textContent = '🧷 ' + statusText;
        }
        clipChar.classList.remove('bounce');
        void clipChar.offsetWidth;
        clipChar.classList.add('bounce');
    },
    idle()    { this.setMood('translate(0,0)', 'smile', 'жду задачу...'); },
    thinking(){ this.setMood('translate(2px,-3px)', 'ooh', 'думаю...'); },
    correct() { this.setMood('translate(0,0)', 'happy', 'всё верно! ✓'); },
    wrong()   { this.setMood('translate(0,0)', 'sad', 'есть ошибки'); },
    hint()    { this.setMood('translate(3px,0)', 'wink', 'даю подсказку'); },
    error()   { this.setMood('translate(1px,0)', 'ooh', 'ой...'); },
    reset()   { this.setMood('translate(0,0)', 'smile', 'давай заново'); }
};

function loadTask(index) {
    const task = TASKS[index];
    if (!task) return;
    taskTextDiv.innerHTML = `
        <h3>${task.title}</h3>
        <p>${task.description}</p>
        <small>💡 Подсказка: ${task.checkHint}</small>
    `;
    codeInput.value = '';
    aiFeedbackDiv.innerHTML = '✨ Напишите код и нажмите "Проверить" ✨';
    TUTOR.idle();
}

async function checkWithAI() {
    const userCode = codeInput.value;
    if (!userCode.trim()) {
        aiFeedbackDiv.innerHTML = '⚠️ Введите код решения перед проверкой.';
        TUTOR.error();
        return;
    }

    const currentTask = TASKS[currentTaskIndex];
    const fullTaskText = `${currentTask.title}\n${currentTask.description}`;

    TUTOR.thinking();
    aiFeedbackDiv.innerHTML = '⏳ Отправляем код нейросети OpenRouter, ждите ответа...';

    const feedback = await aiTutor.checkCode(fullTaskText, userCode);
    aiFeedbackDiv.innerHTML = feedback;

    if (feedback.includes('✅') || feedback.includes('Верно')) {
        TUTOR.correct();
    } else {
        TUTOR.wrong();
    }
}

async function getHint() {
    const userCode = codeInput.value;
    const currentTask = TASKS[currentTaskIndex];
    const fullTaskText = `${currentTask.title}\n${currentTask.description}`;

    aiFeedbackDiv.innerHTML = '⏳ Просим подсказку у нейросети...';

    TUTOR.hint();
    const hint = await aiTutor.getHint(fullTaskText, userCode);
    aiFeedbackDiv.innerHTML = '💡 <strong>Подсказка:</strong><br><br>' + hint;
}

function resetEditor() {
    codeInput.value = '';
    aiFeedbackDiv.innerHTML = '🧹 Поле очищено. Напишите новый код и проверьте.';
    TUTOR.reset();
}

function nextTask() {
    currentTaskIndex = (currentTaskIndex + 1) % TASKS.length;
    loadTask(currentTaskIndex);
    document.getElementById('task-counter').textContent =
        `Задача ${currentTaskIndex + 1} из ${TASKS.length}`;
}

function prevTask() {
    currentTaskIndex = (currentTaskIndex - 1 + TASKS.length) % TASKS.length;
    loadTask(currentTaskIndex);
    document.getElementById('task-counter').textContent =
        `Задача ${currentTaskIndex + 1} из ${TASKS.length}`;
}

checkBtn.addEventListener('click', checkWithAI);
hintBtn.addEventListener('click', getHint);
resetBtn.addEventListener('click', resetEditor);
document.getElementById('prev-btn').addEventListener('click', prevTask);
document.getElementById('next-btn').addEventListener('click', nextTask);

codeInput.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        e.preventDefault();
        checkWithAI();
    }
});

loadTask(0);
if (document.getElementById('task-counter')) {
    document.getElementById('task-counter').textContent =
        `Задача 1 из ${TASKS.length}`;
}
