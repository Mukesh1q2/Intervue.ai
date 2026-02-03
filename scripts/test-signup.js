// using global fetch

async function testSignup() {
    console.log('Testing Signup API...');
    try {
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

            if (status === 500) {
                console.error('SERVER ERROR DETECTED');
            } else if (status === 200 || status === 201) {
                console.log('Signup Successful');
            }
        } catch (error) {
            console.error('Fetch Error:', error);
        }
    }

testSignup();
