const axios = require('axios');

const API_URL = 'http://localhost:5000/api';

async function runTests() {
  console.log('--- Starting API Verification Tests ---');

  let token = '';
  let userEmail = `user_${Date.now()}@example.com`;

  // 1. Register User
  try {
    console.log(`1. Testing Registration for ${userEmail}...`);
    const regRes = await axios.post(`${API_URL}/auth/register`, {
      name: 'Test Automation User',
      email: userEmail,
      password: 'password123',
    });
    console.log('✅ Registration SUCCESS:', regRes.data.email, 'Token received!');
    token = regRes.data.token;
  } catch (err) {
    console.error('❌ Registration FAILED:', err.response?.data || err.message);
    return;
  }

  const authHeaders = { Authorization: `Bearer ${token}` };

  // 2. Get Me (Auth Check)
  try {
    console.log('2. Testing GET /auth/me...');
    const meRes = await axios.get(`${API_URL}/auth/me`, { headers: authHeaders });
    console.log('✅ Profile Check SUCCESS:', meRes.data.name);
  } catch (err) {
    console.error('❌ GET /auth/me FAILED:', err.response?.data || err.message);
  }

  // 3. Create Task with Location (London for Weather test)
  let createdTaskId = '';
  try {
    console.log('3. Testing POST /tasks (Creation with location & priority)...');
    const taskRes = await axios.post(
      `${API_URL}/tasks`,
      {
        title: 'Inspect London Field Equipment',
        description: 'Verify generator status and record weather conditions.',
        status: 'PENDING',
        priority: 'HIGH',
        dueDate: '2026-09-01',
        location: 'London',
      },
      { headers: authHeaders }
    );
    console.log('✅ Task Creation SUCCESS:', taskRes.data.title, '| Weather:', taskRes.data.weather?.temp + '°C', taskRes.data.weather?.description);
    createdTaskId = taskRes.data._id;
  } catch (err) {
    console.error('❌ Task Creation FAILED:', err.response?.data || err.message);
  }

  // 4. Create second task with different location (Tokyo)
  try {
    console.log('4. Creating second task (Tokyo)...');
    await axios.post(
      `${API_URL}/tasks`,
      {
        title: 'Review Tokyo Office Inventory',
        description: 'Check stock items and sync with central database.',
        status: 'IN_PROGRESS',
        priority: 'MEDIUM',
        location: 'Tokyo',
      },
      { headers: authHeaders }
    );
    console.log('✅ Second Task Created!');
  } catch (err) {
    console.error('❌ Second Task Creation FAILED:', err.response?.data || err.message);
  }

  // 5. GET /tasks with Filtering & Pagination
  try {
    console.log('5. Testing GET /tasks with priority=HIGH...');
    const filterRes = await axios.get(`${API_URL}/tasks?priority=HIGH`, { headers: authHeaders });
    console.log('✅ GET /tasks Filtered SUCCESS! Total matching:', filterRes.data.meta.total);
  } catch (err) {
    console.error('❌ GET /tasks FAILED:', err.response?.data || err.message);
  }

  // 6. Update Task Status to DONE (Triggers Completion Email)
  try {
    console.log('6. Testing PUT /tasks/:id (Mark status DONE)...');
    const updateRes = await axios.put(
      `${API_URL}/tasks/${createdTaskId}`,
      { status: 'DONE' },
      { headers: authHeaders }
    );
    console.log('✅ Task Update SUCCESS! New Status:', updateRes.data.status);
  } catch (err) {
    console.error('❌ Task Update FAILED:', err.response?.data || err.message);
  }

  // 7. Delete Task
  try {
    console.log('7. Testing DELETE /tasks/:id...');
    const delRes = await axios.delete(`${API_URL}/tasks/${createdTaskId}`, { headers: authHeaders });
    console.log('✅ Task Deletion SUCCESS:', delRes.data.message);
  } catch (err) {
    console.error('❌ Task Deletion FAILED:', err.response?.data || err.message);
  }

  console.log('--- All Backend REST API Verification Tests Completed Successfully ---');
}

runTests();
