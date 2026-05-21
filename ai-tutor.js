class AITutor {
    constructor(config) {
        this.apiKey = config.API_KEY;
        this.model = config.MODEL;
        this.apiUrl = config.API_URL;
        this.siteUrl = config.SITE_URL;
        this.siteName = config.SITE_NAME;
    }

    async getHint(task, userCode) {
        if (!userCode || userCode.trim() === '') {
            const prompt = `Дай подсказку по задаче, не показывая готовый код.
Задача: ${task}

Подскажи направление, ключевую идею или алгоритм решения.`;

            const messages = [
                { role: 'system', content: 'Ты — дружелюбный тьютор. Давай короткие подсказки по JavaScript, не пиши готовый код.' },
                { role: 'user', content: prompt }
            ];

            return this._callAPI(messages);
        }

        const prompt = `Студент пишет код для задачи. Дай подсказку, что можно улучшить или исправить, но не показывай готовое решение.

Задача: ${task}
Код студента:
\`\`\`javascript
${userCode}
\`\`\`

Дай совет без готового кода.`;

        const messages = [
            { role: 'system', content: 'Ты — дружелюбный тьютор. Давай короткие подсказки, не пиши готовый код.' },
            { role: 'user', content: prompt }
        ];

        return this._callAPI(messages);
    }

    async _callAPI(messages) {
        try {
            const response = await fetch(this.apiUrl, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${this.apiKey}`,
                    'Content-Type': 'application/json',
                    'HTTP-Referer': this.siteUrl,
                    'X-Title': this.siteName
                },
                body: JSON.stringify({
                    model: this.model,
                    messages: messages,
                    temperature: 0.3,
                    max_tokens: 800
                })
            });

            if (!response.ok) {
                const errorText = await response.text();
                throw new Error(`OpenRouter ошибка ${response.status}: ${errorText}`);
            }

            const data = await response.json();
            return data.choices?.[0]?.message?.content || '⚠️ Пустой ответ от нейросети.';

        } catch (error) {
            console.error('AI Tutor error:', error);
            return `⚠️ Ошибка: ${error.message}. Проверьте API-ключ или модель.`;
        }
    }

    async checkCode(task, userCode) {
        if (!userCode || userCode.trim() === '') {
            return '❌ Пустой ответ. Напишите код решения.';
        }

        const systemPrompt = `Ты — строгий, но дружелюбный тьютор по JavaScript.
Твоя задача: проверить код студента, указать на ошибки, объяснить их и дать советы.
Формат ответа:
1. Краткий вердикт (✅ Верно / ⚠️ Частично / ❌ Ошибка)
2. Что не так (если есть)
3. Как исправить (с примером)
4. Похвала за хорошие моменты

Задача студента: ${task}
Код студента:
\`\`\`javascript
${userCode}
\`\`\`

Будь полезным, не пиши слишком много лишнего.`;

        const messages = [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: `Вот код:\n${userCode}\n\nПроверь его и дай обратную связь.` }
        ];

        return this._callAPI(messages);
    }
}
