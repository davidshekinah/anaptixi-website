// --- 1. Full Date, Time & Countdown Logic ---
function getOrdinalNum(n) {
    return n + (n > 0 ? ['th', 'st', 'nd', 'rd'][(n > 3 && n < 21) || n % 10 > 3 ? 0 : n % 10] : '');
}

function updateDateTime() {
    const now = new Date();
    
    // Formatting: Wednesday, 11th of July, 2026
    const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
    const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
    
    const dayName = days[now.getDay()];
    const dateNum = getOrdinalNum(now.getDate());
    const monthName = months[now.getMonth()];
    const year = now.getFullYear();
    const timeString = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    document.getElementById('datetime-container').innerText = `${dayName}, ${dateNum} of ${monthName}, ${year} | ${timeString}`;
    
    // Only run countdown if logged in
    if(localStorage.getItem('isLoggedIn') === 'true') {
        const endOfDay = new Date();
        endOfDay.setHours(23, 59, 59, 999);
        const diff = endOfDay - now;

        const h = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const m = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
        const s = Math.floor((diff % (1000 * 60)) / 1000);

        document.getElementById('countdown-text').innerText = 
            `You have ${h} Hours ${m} Minutes ${s} Seconds till end of day, has your day been productive so far? Continue grinding, God is for you`;
    }
}
setInterval(updateDateTime, 1000);
updateDateTime();

// --- 2. Work In Progress Links Interceptor ---
document.addEventListener("DOMContentLoaded", () => {
    document.querySelectorAll('#nav-list a').forEach(link => {
        const href = link.getAttribute('href');
        // If it's an HTML file but NOT home or contact
        if(href.endsWith('.html') && href !== 'index.html' && href !== 'contact.html') {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                alert("We're actively working on making this page functional and ready for use on the website. Kindly check back consistently as more updates would be done on the websites soon. Blessing!");
            });
        }
    });
});

// --- 3. Navigation & View State ---
function checkAuthState() {
    const isLoggedIn = localStorage.getItem('isLoggedIn') === 'true';
    const restrictedLinks = document.querySelectorAll('.restricted');
    
    if(isLoggedIn) {
        restrictedLinks.forEach(link => link.classList.remove('hidden'));
        document.getElementById('login-register-btn').classList.add('hidden');
        document.getElementById('profile-widget').classList.remove('hidden');
        document.getElementById('countdown-container').classList.remove('hidden');
        
        const userData = JSON.parse(localStorage.getItem('userData'));
        document.getElementById('nav-profile-pic').src = userData.picBase64;
    } else {
        restrictedLinks.forEach(link => link.classList.add('hidden'));
        document.getElementById('login-register-btn').classList.remove('hidden');
        document.getElementById('profile-widget').classList.add('hidden');
        document.getElementById('countdown-container').classList.add('hidden');
    }
}
document.addEventListener("DOMContentLoaded", checkAuthState);

// --- 4. Modals & UI Toggles ---
function openApplicationForm() { document.getElementById('application-modal').classList.remove('hidden'); }
function openAuthModal() { document.getElementById('auth-modal').classList.remove('hidden'); showLogin(); }
function openProfileModal() { 
    const data = JSON.parse(localStorage.getItem('userData'));
    document.getElementById('display-pic').src = data.picBase64;
    document.getElementById('display-first').innerText = data.firstName;
    document.getElementById('display-surname').innerText = data.surname;
    document.getElementById('display-handle').innerText = data.username;
    document.getElementById('display-age').innerText = data.age;
    document.getElementById('profile-modal').classList.remove('hidden'); 
}
function closeModals() { document.querySelectorAll('.modal').forEach(m => m.classList.add('hidden')); }
function toggleAskBox() { document.getElementById('ask-box').classList.toggle('hidden'); }

function showLogin() { 
    document.getElementById('login-section').classList.remove('hidden'); 
    document.getElementById('register-section').classList.add('hidden'); 
    document.getElementById('btn-login-tab').classList.add('active');
    document.getElementById('btn-reg-tab').classList.remove('active');
}
function showRegister() { 
    document.getElementById('register-section').classList.remove('hidden'); 
    document.getElementById('login-section').classList.add('hidden'); 
    document.getElementById('btn-reg-tab').classList.add('active');
    document.getElementById('btn-login-tab').classList.remove('active');
}

// --- 5. Application Form Logic ---
function handleEduStatus() {
    const status = document.getElementById('edu-status').value;
    document.getElementById('edu-secondary').classList.add('hidden');
    document.getElementById('edu-undergrad').classList.add('hidden');
    document.getElementById('edu-grad').classList.add('hidden');
    if(status === "Secondary School Student") document.getElementById('edu-secondary').classList.remove('hidden');
    if(status === "Undergraduate") document.getElementById('edu-undergrad').classList.remove('hidden');
    if(status === "Graduate") document.getElementById('edu-grad').classList.remove('hidden');
}
function handleDifficultPhase() {
    const val = document.getElementById('diff-status').value;
    val === 'Yes' ? document.getElementById('difficult-box').classList.remove('hidden') : document.getElementById('difficult-box').classList.add('hidden');
}
function handleTrauma() {
    const val = document.getElementById('trauma-status').value;
    val === 'Yes' ? document.getElementById('trauma-box').classList.remove('hidden') : document.getElementById('trauma-box').classList.add('hidden');
}

// --- 6. Security & Database Logic ---
function calculateAnaptixiKey(firstName) {
    firstName = firstName.toUpperCase().trim();
    let keyString = "";
    for(let i = 0; i < firstName.length; i++) {
        let code = firstName.charCodeAt(i) - 64; 
        if(code > 0 && code <= 26) keyString += code;
    }
    return keyString;
}

function getBase64(file) {
   return new Promise((resolve, reject) => {
     const reader = new FileReader();
     reader.readAsDataURL(file);
     reader.onload = () => resolve(reader.result);
     reader.onerror = error => reject(error);
   });
}

async function processRegistration() {
    const errorEl = document.getElementById('reg-error');
    errorEl.innerText = "Processing...";
    
    const fName = document.getElementById('reg-firstname').value;
    const sName = document.getElementById('reg-surname').value;
    const enteredKey = document.getElementById('reg-key').value;
    const age = document.getElementById('reg-age').value;
    const pass = document.getElementById('reg-pass').value;
    const fileInput = document.getElementById('reg-pic');

    const expectedKey = calculateAnaptixiKey(fName);
    if(enteredKey !== expectedKey) {
        errorEl.innerText = "Incorrect Anaptixi Key, contact the Admin for an Anaptixi key if you haven’t or enter the key correctly if you have";
        return;
    }

    if(fileInput.files.length === 0) {
        errorEl.innerText = "Please upload a profile picture.";
        return;
    }
    const picBase64 = await getBase64(fileInput.files[0]);
    const baseHandle = `${fName.toLowerCase()}${sName.toLowerCase()}@anaptixi.com`.replace(/\s/g, "");
    
    const newUser = {
        firstName: fName,
        surname: sName,
        username: baseHandle, 
        age: age,
        picBase64: picBase64,
        password: pass
    };
    
    try {
        const res = await fetch('/.netlify/functions/register', {
            method: 'POST',
            body: JSON.stringify(newUser)
        });
        const data = await res.json();
        
        if(data.success) {
            alert(`Registration Successful! Your login handle is: ${data.username}`);
            errorEl.innerText = "";
            showLogin();
        } else {
            errorEl.innerText = "Registration failed. Database error.";
        }
    } catch(err) {
        errorEl.innerText = "Network error connecting to backend.";
    }
}

async function processLogin() {
    const handle = document.getElementById('login-handle').value;
    const pass = document.getElementById('login-pass').value;

    try {
        const res = await fetch('/.netlify/functions/login', {
            method: 'POST',
            body: JSON.stringify({ username: handle, password: pass })
        });
        const data = await res.json();

        if(data.success) {
            localStorage.setItem('isLoggedIn', 'true');
            localStorage.setItem('userData', JSON.stringify(data.user));
            closeModals();
            checkAuthState();
        } else {
            alert(data.error || "Invalid handle or password");
        }
    } catch(err) {
        alert("Network error connecting to backend.");
    }
}

function logout() {
    localStorage.removeItem('isLoggedIn');
    localStorage.removeItem('userData');
    closeModals();
    checkAuthState();
}