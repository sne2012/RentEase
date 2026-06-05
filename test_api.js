const fetch = require('node-fetch');

async function testApi() {
    try {
        const loginRes = await fetch("http://localhost:5000/api/auth/login", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email: "admin@rentease.com", password: "admin123" }),
        });
        const loginData = await loginRes.json();
        console.log("Login Status:", loginRes.status);
        console.log("Token:", loginData.token ? "Found" : "NOT FOUND");

        if (loginData.token) {
            const usersRes = await fetch("http://localhost:5000/api/admin/users", {
                headers: { "x-auth-token": loginData.token }
            });
            const users = await usersRes.json();
            console.log("Users API Status:", usersRes.status);
            console.log("Users Count:", Array.isArray(users) ? users.length : "NOT AN ARRAY");
            console.log("Users Data Snippet:", JSON.stringify(users).substring(0, 100));
        }
    } catch (e) {
        console.error("Test Failed:", e.message);
    }
}

testApi();
