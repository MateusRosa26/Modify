#!/usr/bin/env node

const fetch = require("node-fetch");

const API_BASE = "http://localhost:3333";
const WEB_BASE = "http://localhost:3001";

async function testBackendHealth() {
  console.log("🔍 Testing Backend Health...");
  try {
    const response = await fetch(`${API_BASE}/health`);
    const data = await response.json();
    console.log("✅ Backend is healthy:", data);
    return true;
  } catch (error) {
    console.log("❌ Backend is not responding:", error.message);
    return false;
  }
}

async function testWebApp() {
  console.log("🔍 Testing Web App...");
  try {
    const response = await fetch(WEB_BASE);
    if (response.ok) {
      console.log("✅ Web app is running on", WEB_BASE);
      return true;
    } else {
      console.log("❌ Web app returned status:", response.status);
      return false;
    }
  } catch (error) {
    console.log("❌ Web app is not responding:", error.message);
    return false;
  }
}

async function testUserRegistration() {
  console.log("🔍 Testing User Registration...");
  try {
    const testUser = {
      name: "Test User",
      email: `test${Date.now()}@example.com`,
      password: "password123",
      confirmPassword: "password123",
    };

    const response = await fetch(`${API_BASE}/api/auth/register`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(testUser),
    });

    if (response.ok) {
      const data = await response.json();
      console.log("✅ User registration successful");
      return data;
    } else {
      const error = await response.json();
      console.log("❌ User registration failed:", error);
      return null;
    }
  } catch (error) {
    console.log("❌ Registration test failed:", error.message);
    return null;
  }
}

async function runTests() {
  console.log("🚀 Starting Integration Tests...\n");

  const backendHealthy = await testBackendHealth();
  console.log("");

  const webAppRunning = await testWebApp();
  console.log("");

  if (backendHealthy) {
    await testUserRegistration();
    console.log("");
  }

  console.log("📊 Test Summary:");
  console.log(`Backend: ${backendHealthy ? "✅ Healthy" : "❌ Down"}`);
  console.log(`Web App: ${webAppRunning ? "✅ Running" : "❌ Down"}`);

  if (backendHealthy && webAppRunning) {
    console.log("\n🎉 Integration test completed successfully!");
    console.log(`\n📱 Access your app at: ${WEB_BASE}`);
    console.log("🔗 Available routes:");
    console.log("  - /welcome - Welcome page");
    console.log("  - /login - Login page");
    console.log("  - /signup - Sign up page");
    console.log("  - /dashboard - Dashboard (requires login)");
  } else {
    console.log("\n⚠️  Some services are not running. Please check:");
    if (!backendHealthy)
      console.log("  - Start backend: cd backend && npm start");
    if (!webAppRunning) console.log("  - Start web app: npm run dev:web");
  }
}

runTests().catch(console.error);
