// using native fetch

async function testScoutWebhook() {
    const url = 'http://localhost:3000/api/webhooks/n8n/jobs';
    const secret = 'intervue-n8n-inbound-secret';

    const payload = {
        jobs: [
            {
                title: "Senior AI Engineer (Scout Test)",
                company: "Intervue AI Labs",
                location: "San Francisco, CA",
                description: "This is a test job inserted by the Scout Verification script.",
                salary: "$200k - $280k",
                isRemote: true,
                link: "https://intervue.ai/careers/ai-eng",
                source: "Scout Verification Bot"
            },
            {
                title: "Frontend Architect (Scout Test)",
                company: "Intervue AI Labs",
                location: "London, UK",
                description: "Another test job to verify bulk ingestion.",
                salary: "£90k - £120k",
                isRemote: false,
                link: "https://intervue.ai/careers/fe-arch",
                source: "Scout Verification Bot"
            }
        ]
    };

    try {
        console.log('🚀 Sending Scout Webhook Payload to:', url);
        const res = await fetch(url, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'x-webhook-secret': secret
            },
            body: JSON.stringify(payload)
        });

        const data = await res.json();
        console.log('✅ Response:', res.status, data);

        if (res.ok && data.success) {
            console.log('🎉 Scout Agent Verification SUCCESS!');
        } else {
            console.error('❌ Scout Agent Verification FAILED.');
        }

    } catch (error) {
        console.error('❌ Error sending webhook:', error);
    }
}

testScoutWebhook();
