
const axios = require('axios');

async function testApi() {
    const url = 'http://localhost:3002/api/gemini';

    console.log(`Testing API at: ${url}`);

    const payload = {
        action: 'execute_code',
        code: 'console.log("Hello from Test Script");',
        language: 'javascript',
        currentQuestion: 'Test Question'
    };

    try {
        const response = await axios.post(url, payload);

        console.log(`Status: ${response.status}`);
        console.log('Response:', JSON.stringify(response.data, null, 2));

    } catch (error) {
        if (error.response) {
            // The request was made and the server responded with a status code
            // that falls out of the range of 2xx
            console.error('API Error Response:', error.response.status, error.response.data);
        } else if (error.request) {
            // The request was made but no response was received
            console.error('No response received:', error.message);
            if (error.code === 'ECONNREFUSED') {
                console.log('Ensure the Next.js server is running on port 3002.');
            }
        } else {
            // Something happened in setting up the request that triggered an Error
            console.error('Error:', error.message);
        }
    }
}

testApi();
