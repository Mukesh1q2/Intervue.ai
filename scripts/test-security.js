// using global fetch

async function testSecurity() {
    console.log('Testing Resume API Security...');
    try {
        const response = await fetch('http://localhost:3002/api/resume', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                text: "Resume content",
            }),
        });

        const status = response.status;
        console.log(`Response Status: ${status}`);

        const data = await response.json();
        console.log('Response Body:', JSON.stringify(data, null, 2));

        if (status === 401) {
            console.log('✅ SUCCESS: API is secured (401 Unauthorized)');
        } else if (status === 200) {
            console.error('❌ FAIL: API is still public (200 OK)');
        } else {
            console.log(`Received status: ${status}`);
        }
    } catch (error) {
        console.error('Fetch Error:', error);
    }
}

testSecurity();
