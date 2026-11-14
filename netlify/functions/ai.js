const GROQ_API_KEY = process.env.GROQ_API_KEY;

export const handler = async (event) => {
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: 'Method not allowed' };
  }
  if (!GROQ_API_KEY) {
    return { statusCode: 500, body: JSON.stringify({ error: 'GROQ_API_KEY not set' }) };
  }
  try {
    const { text, ctx } = JSON.parse(event.body || '{}');
    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${GROQ_API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: 'llama-3.3-70b-versatile',
        messages: [
          {
            role: 'system',
            content: `Sen "Интизоми Мақсаднок" иловасининг маслиҳатчисан. Фойдаланувчига тоҷикӣ жавоб деҳ, кӯтоҳ ва амалӣ бош. Вазъияти фойдалануванда: ${ctx || 'номаълум'}`
          },
          { role: 'user', content: text }
        ],
        temperature: 0.7,
        max_tokens: 1024
      })
    });
    const data = await response.json();
    return {
      statusCode: 200,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ answer: data.choices[0].message.content })
    };
  } catch (error) {
    return {
      statusCode: 500,
      body: JSON.stringify({ error: error.message })
    };
  }
};
