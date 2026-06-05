const http = require('http');

function testChatbot() {
    return new Promise((resolve, reject) => {
        const postData = JSON.stringify({
            message: 'who won the last cricket world cup'
        });

        const options = {
            hostname: 'localhost',
            port: 5000,
            path: '/api/chatbot/message',
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Content-Length': Buffer.byteLength(postData)
            }
        };

        const req = http.request(options, (res) => {
            let data = '';
            
            res.on('data', (chunk) => {
                data += chunk;
            });
            
            res.on('end', () => {
                console.log('Response status:', res.statusCode);
                console.log('Response data:', JSON.stringify(JSON.parse(data), null, 2));
                resolve();
            });
        });

        req.on('error', (error) => {
            console.error('Error testing chatbot:', error.message);
            reject(error);
        });

        req.write(postData);
        req.end();
    });
}

testChatbot().catch(console.error);
