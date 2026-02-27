const OpenAI = require('openai');
const fs = require('fs');
const path = require('path');

function getEnvKey(keyName) {
    const envPath = path.resolve(__dirname, '../.env.local');
    if (!fs.existsSync(envPath)) return null;
    const content = fs.readFileSync(envPath, 'utf8');
    const lines = content.split('\n');
    for (const line of lines) {
        if (line.startsWith(`${keyName}=`)) {
            return line.split('=')[1].trim();
        }
    }
    return null;
}

const apiKey = getEnvKey('OPENAI_API_KEY');

const openai = new OpenAI({
    apiKey: apiKey,
});

async function testConnection() {
    console.log('Testing OpenAI connection...');
    if (!apiKey || apiKey === 'your_openai_key') {
        console.error('Error: OPENAI_API_KEY is missing or still set to the placeholder in .env.local');
        return;
    }

    try {
        const response = await openai.chat.completions.create({
            model: 'gpt-4o-mini',
            messages: [{ role: 'user', content: 'Say "OpenAI is working!" if you can see this.' }],
            max_tokens: 10,
        });

        console.log('Response from OpenAI:');
        console.log(response.choices[0].message.content);
        console.log('\n✅ Verification successful!');
    } catch (error) {
        console.error('❌ Verification failed:', error.message);
    }
}

testConnection();
