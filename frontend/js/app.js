const API = 'http://localhost:4000/api';

document.addEventListener('DOMContentLoaded', () => {

  // ----------- Detect page -------------
  const loginCard = document.getElementById('login-card');
  const registerCard = document.getElementById('register-card');
  const dashInfo = document.getElementById('dashboard-info');
  const content = document.getElementById('content');
  const btnProfile = document.getElementById('btnProfile');
  const btnChallenges = document.getElementById('btnChallenges');
  const btnLogout = document.getElementById('btnLogout');

  const token = localStorage.getItem('token');
  const role = localStorage.getItem('role');

  // ------------------ INDEX PAGE LOGIC ------------------
  if (loginCard && registerCard) {
    loginCard.classList.remove('hidden');
    registerCard.classList.add('hidden');

    const navRegister = document.getElementById('nav-register');
    const backToLogin = document.getElementById('back-to-login');

    navRegister.addEventListener('click', () => {
      registerCard.classList.remove('hidden');
      loginCard.classList.add('hidden');
    });

    backToLogin.addEventListener('click', () => {
      loginCard.classList.remove('hidden');
      registerCard.classList.add('hidden');
    });

    // -------- LOGIN --------
    document.getElementById('btn-login').addEventListener('click', async (e) => {
      e.preventDefault(); // ✅ prevent page refresh
      const email = document.getElementById('login-email').value;
      const password = document.getElementById('login-password').value;

      try {
        const res = await fetch(`${API}/auth/login`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password })
        });
        const data = await res.json();

        if (res.ok) {
          localStorage.setItem('token', data.token);
          localStorage.setItem('role', data.user.role);

          if (data.user.role === 'admin') window.location.href = 'admin.html';
          else window.location.href = 'dashboard.html';
        } else {
          alert(data.msg || 'Login failed');
        }
      } catch (err) {
        console.error(err);
        alert('Login error');
      }
    });

    // -------- SIGNUP --------
    document.getElementById('btn-register').addEventListener('click', async (e) => {
      e.preventDefault(); // ✅ prevent page refresh
      const name = document.getElementById('reg-name').value;
      const usernameField = document.getElementById('reg-username');
      const username = usernameField ? usernameField.value : '';
      const email = document.getElementById('reg-email').value;
      const password = document.getElementById('reg-password').value;

      try {
        const res = await fetch(`${API}/auth/signup`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name, username, email, password })
        });
        const data = await res.json();

        if (res.ok) {
          localStorage.setItem('token', data.token);
          localStorage.setItem('role', data.user.role);

          if (data.user.role === 'admin') window.location.href = 'admin.html';
          else window.location.href = 'dashboard.html';
        } else {
          alert(data.msg || 'Register failed');
        }
      } catch (err) {
        console.error(err);
        alert('Register error');
      }
    });

    return; // stop further dashboard logic on index page
  }

  // ------------------ DASHBOARD PAGE LOGIC ------------------
  if (!token) {
    alert('Please login first');
    window.location.href = 'index.html';
    return;
  }

  // LOGOUT
  if (btnLogout) {
    btnLogout.addEventListener('click', () => {
      localStorage.removeItem('token');
      localStorage.removeItem('role');
      window.location.href = 'index.html';
    });
  }

  // PROFILE
  if (btnProfile) btnProfile.addEventListener('click', showProfile);

  async function showProfile() {
    try {
      const res = await fetch(`${API}/users/me`, {
        headers: { 'Authorization': 'Bearer ' + token }
      });
      if (!res.ok) throw new Error('Failed to load profile');
      const user = await res.json();

      content.innerHTML = `
        <div class="card"><h2>Profile</h2>
        <p><strong>${user.name}</strong><br>${user.email}</p>
        <p>eCoins: ${user.ecoCoins}</p></div>`;
    } catch(err) {
      console.error(err);
      alert('Failed to load profile');
    }
  }

  // CHALLENGES
  if (btnChallenges) btnChallenges.addEventListener('click', showChallenges);

  async function showChallenges() {
    try {
      const res = await fetch(`${API}/challenges`, {
        headers: { 'Authorization': 'Bearer ' + token }
      });
      if (!res.ok) throw new Error('Failed to load challenges');
      const challenges = await res.json();

      let html = `<div class="card"><h2>Challenges</h2>
        <p>Complete a challenge and upload proof image to earn eCoins.</p></div>`;

      challenges.forEach(ch => {
        html += `<div class="card challenge">
          <strong>${ch.title}</strong>
          <p>${ch.description}</p>
          <p>Reward: ${ch.eCoins} eCoins</p>
          <form data-id="${ch._id}" class="upload-form">
            <input type="file" name="proof" accept="image/*" required />
            <button type="submit">Upload Proof</button>
            <div class="status" style="margin-top:4px;"></div>
          </form>
        </div>`;
      });

      content.innerHTML = html;

      // Upload event listener
      document.querySelectorAll('.upload-form').forEach(form => {
        form.addEventListener('submit', async e => {
          e.preventDefault();
          const fid = form.getAttribute('data-id');
          const fileInput = form.querySelector('input[type=file]');
          const status = form.querySelector('.status');
          if (!fileInput.files.length) return alert('Select an image first!');
          const fd = new FormData();
          fd.append('proof', fileInput.files[0]);

          status.textContent = 'Uploading...';
          try {
            const r = await fetch(`${API}/challenges/submit-proof`, {
              method: 'POST',
              headers: { 'Authorization': 'Bearer ' + token },
              body: fd
            });
            const data = await r.json();
            if (r.ok) status.textContent = 'Uploaded successfully! Waiting for admin approval.';
            else status.textContent = data.msg || 'Upload failed';
          } catch(err) {
            console.error(err);
            status.textContent = 'Error uploading';
          }
        });
      });

    } catch(err) {
      console.error(err);
      alert('Failed to load challenges');
    }
  }

  // Default dashboard info
  if (dashInfo) content.innerHTML = dashInfo.outerHTML;
  else content.innerHTML = `<div class="card"><h2>Welcome to EcoSteps</h2></div>`;
});
