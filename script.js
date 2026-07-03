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

// --- PRAYER TAB LOGIC ---

// 1. Audio System (Sequential Queue from Google Drive IDs)
const audioIds = [
    "1ydyjHpjODkRRK1k_E2dTXxCrocMN5KSh", "1yIIc1smJOYPiciVSxeAt7Qge5gMwCjBN",
    "1p2mztR3wEgsmRrbLKbXIuu9BOsHDPsUE", "1nAO0FitfauAAvP1PYBiRY-9VmlLy5f4S",
    "1d4X04EQ1QyC5WcpqdiyCZHV-sN0VhPgg", "1-hR2RcFnOl6b8CRrOxRO8m3iKxawlTZI",
    "1rsdEAvWGsQjeH_lsEbpJ-HFfzxCp_3Va", "1yFkD93TX6OxEQ09eIXp9ZrPwQ75mqFJc",
    "1EVZmGtwrE5NmaS0oAyzEEmOFFO0ZmLcR", "1S-ApMviNPVVsKdqt_9_pH8CvDh3SBBJq"
];
let currentAudioIndex = 0;
const audioPlayer = document.getElementById('ambient-audio-player');

// Alert sound using a generic reliable web beep or base64 (Placeholder audio source for alarm)
const alarmAudio = new Audio('https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3'); 
alarmAudio.loop = true;

if (audioPlayer) {
    audioPlayer.addEventListener('ended', () => {
        currentAudioIndex = (currentAudioIndex + 1) % audioIds.length;
        playAmbientSound();
    });
}

function playAmbientSound() {
    const fileId = audioIds[currentAudioIndex];
    audioPlayer.src = `https://docs.google.com/uc?export=download&id=${fileId}`;
    audioPlayer.play().catch(e => console.log("Audio play prevented by browser policy", e));
}

function stopAmbientSound() {
    audioPlayer.pause();
    audioPlayer.currentTime = 0;
}


// 2. Sub-Tab Navigation
function switchPrayerTab(tabName) {
    document.querySelectorAll('.prayer-section').forEach(sec => sec.classList.add('hidden'));
    document.querySelectorAll('.sub-tab-btn').forEach(btn => btn.classList.remove('active'));
    
    document.getElementById(`${tabName}-prayer-tab`).classList.remove('hidden');
    document.getElementById(`tab-btn-${tabName}`).classList.add('active');

    if(tabName === 'progress') loadProgressData();
}


// 3. Variables for Timers
let activePrayerMode = null; // 'scheduled' or 'freewill'
let prayerInterval = null;
let secondsPassed = 0;
let freewillStartTime = null;


// 4. Initiating Prayer & Sound Prompt
function initiatePrayerSession(mode) {
    activePrayerMode = mode;
    document.getElementById('sound-prompt-modal').classList.remove('hidden');
}

function confirmSoundChoice(wantsSound) {
    document.getElementById('sound-prompt-modal').classList.add('hidden');
    if (wantsSound) playAmbientSound();

    if (activePrayerMode === 'scheduled') {
        startScheduledTimer();
    } else {
        startFreewillTimer();
    }
}


// 5. Scheduled Prayer (5 Minutes)
function startScheduledTimer() {
    const btn = document.getElementById('btn-start-scheduled');
    const display = document.getElementById('scheduled-timer-display');
    const statusText = document.getElementById('scheduled-status-text');
    
    btn.classList.add('hidden');
    display.classList.remove('hidden');
    statusText.classList.add('hidden');
    
    let timeLeft = 300; // 5 mins in seconds

    prayerInterval = setInterval(() => {
        timeLeft--;
        const m = Math.floor(timeLeft / 60).toString().padStart(2, '0');
        const s = (timeLeft % 60).toString().padStart(2, '0');
        display.innerText = `${m}:${s}`;

        if (timeLeft <= 0) {
            clearInterval(prayerInterval);
            endScheduledPrayer();
        }
    }, 1000);
}

async function endScheduledPrayer() {
    stopAmbientSound();
    alarmAudio.play(); // Ring alarm to alert completion
    
    const display = document.getElementById('scheduled-timer-display');
    display.innerText = "DONE!";
    
    // Stop alarm logic when they acknowledge
    setTimeout(() => { alarmAudio.pause(); alarmAudio.currentTime = 0; }, 3000); 

    const btn = document.getElementById('btn-start-scheduled');
    const statusText = document.getElementById('scheduled-status-text');
    const currentHour = new Date().getHours();
    
    // Save to MongoDB via Serverless
    await saveSessionData('scheduled', { hour: currentHour, duration: 5 });

    display.classList.add('hidden');
    btn.classList.remove('hidden');
    btn.innerText = "Stop Praying";
    btn.disabled = true; // Make unresponsive
    btn.style.opacity = "0.5";

    // Setup Status Text
    const nextHour = (currentHour + 1) % 24;
    statusText.innerText = `You’ve prayed in this hour. Waiting for next hour.`;
    statusText.classList.remove('hidden');

    buildHourlyGrid(); // Refresh grid colors
    checkForEndOfDayReport(currentHour);
}


// 6. Free-Will Prayer (Stopwatch)
function startFreewillTimer() {
    const btn = document.getElementById('btn-start-freewill');
    const display = document.getElementById('freewill-timer-display');
    
    if (btn.innerText === "Stop Praying") {
        endFreewillPrayer();
        return;
    }

    btn.innerText = "Stop Praying";
    btn.classList.add('logout-btn'); // Turn button red to indicate STOP
    display.classList.remove('hidden');
    
    freewillStartTime = new Date();
    secondsPassed = 0;

    prayerInterval = setInterval(() => {
        secondsPassed++;
        const h = Math.floor(secondsPassed / 3600).toString().padStart(2, '0');
        const m = Math.floor((secondsPassed % 3600) / 60).toString().padStart(2, '0');
        const s = (secondsPassed % 60).toString().padStart(2, '0');
        display.innerText = `${h}:${m}:${s}`;
    }, 1000);
}

async function endFreewillPrayer() {
    clearInterval(prayerInterval);
    stopAmbientSound();
    
    const btn = document.getElementById('btn-start-freewill');
    const display = document.getElementById('freewill-timer-display');
    
    btn.innerText = "Start Praying";
    btn.classList.remove('logout-btn');
    display.classList.add('hidden');
    
    const endTime = new Date();
    const durationMins = Math.round(secondsPassed / 60);
    
    if (durationMins > 0) {
        await saveSessionData('freewill', { 
            duration: durationMins, 
            startTime: freewillStartTime.toLocaleTimeString(), 
            endTime: endTime.toLocaleTimeString() 
        });
        alert(`Session saved! You prayed for ${durationMins} minutes.`);
    }
}


// 7. Grid Builder & Missed Hours Logic
async function buildHourlyGrid() {
    const grid = document.getElementById('hourly-grid');
    if (!grid) return;
    grid.innerHTML = '';
    
    const currentHour = new Date().getHours();
    
    // Fetch user's completed hours for TODAY from database
    const doneHours = await fetchTodayCompletedHours();

    for (let i = 0; i < 24; i++) {
        const box = document.createElement('div');
        box.classList.add('hour-box');
        
        let displayHour = i === 0 ? '12 AM' : i < 12 ? `${i} AM` : i === 12 ? '12 PM' : `${i - 12} PM`;
        box.innerText = displayHour;

        if (doneHours.includes(i)) {
            box.classList.add('done'); // Green
        } else if (i < currentHour) {
            box.classList.add('missed'); // Red (Passed and not done)
        } else if (i === currentHour) {
            box.classList.add('active-hour'); // Current hour highlight
        }

        grid.appendChild(box);
    }
}
if(window.location.pathname.includes('prayer.html')) { buildHourlyGrid(); }


// 8. Background Alarm Notification Loop (Every Hour at 00:00)
setInterval(() => {
    if(localStorage.getItem('isLoggedIn') === 'true') {
        const now = new Date();
        // Trigger exact on the hour top
        if (now.getMinutes() === 0 && now.getSeconds() === 0) {
            document.getElementById('alarm-notification-modal').classList.remove('hidden');
            alarmAudio.play();
        }
    }
}, 1000);

function handleAlarm(action) {
    document.getElementById('alarm-notification-modal').classList.add('hidden');
    alarmAudio.pause();
    alarmAudio.currentTime = 0;
    
    if (action === 'pray') {
        if(!window.location.pathname.includes('prayer.html')) {
            window.location.href = "prayer.html";
        } else {
            switchPrayerTab('scheduled');
        }
    }
}


// 9. EOD Progress Report Logic
function checkForEndOfDayReport(hour) {
    if (hour === 23) { // 11 PM Prayer Completed
        document.getElementById('eod-report-text').innerText = "You are done with scheduled prayers today, would you like to download a progress report?";
        document.getElementById('eod-report-modal').classList.remove('hidden');
    }
}

function handleReportPrompt(response) {
    document.getElementById('eod-report-modal').classList.add('hidden');
    if(response === 'yes') {
        switchPrayerTab('progress');
        setTimeout(downloadProgressReport, 500); // Slight delay to render UI
    }
}


// 10. PDF Downloader
function downloadProgressReport() {
    const element = document.getElementById('report-container');
    const opt = {
      margin:       0.5,
      filename:     `Anaptixi_Progress_${new Date().toLocaleDateString().replace(/\//g, '-')}.pdf`,
      image:        { type: 'jpeg', quality: 0.98 },
      html2canvas:  { scale: 2 },
      jsPDF:        { unit: 'in', format: 'letter', orientation: 'portrait' }
    };
    html2pdf().set(opt).from(element).save();
}


// 11. Database Fetching/Saving Wrappers
async function saveSessionData(type, payload) {
    const user = JSON.parse(localStorage.getItem('userData'));
    if(!user) return;
    
    const body = { username: user.username, type: type, date: new Date().toISOString().split('T')[0], ...payload };
    
    try {
        await fetch('/.netlify/functions/prayerProgress', {
            method: 'POST',
            body: JSON.stringify(body)
        });
    } catch (e) { console.error("Failed to save session", e); }
}

async function fetchTodayCompletedHours() {
    const user = JSON.parse(localStorage.getItem('userData'));
    if(!user) return [];
    
    try {
        const res = await fetch(`/.netlify/functions/prayerProgress?user=${user.username}&reqType=scheduledToday`);
        const data = await res.json();
        return data.hours || []; // Array of integers [1, 5, 14, 23]
    } catch(e) { return []; }
}

async function loadProgressData() {
    const user = JSON.parse(localStorage.getItem('userData'));
    if(!user) return;
    
    try {
        const res = await fetch(`/.netlify/functions/prayerProgress?user=${user.username}&reqType=stats`);
        const data = await res.json();
        
        document.getElementById('stat-daily').innerText = `${data.daily}%`;
        document.getElementById('stat-monthly').innerText = `${data.monthly}%`;
        document.getElementById('stat-yearly').innerText = `${data.yearly}%`;
        
        const list = document.getElementById('freewill-session-list');
        list.innerHTML = '';
        if(data.freewill.length === 0) {
            list.innerHTML = "<li>No free-will sessions logged yet.</li>";
        } else {
            data.freewill.forEach(session => {
                const li = document.createElement('li');
                li.innerText = `Free flow prayer for ${session.duration} minutes. Started: ${session.startTime} - Ended: ${session.endTime}`;
                list.appendChild(li);
            });
        }
    } catch(e) { console.error("Failed to load stats", e); }
}


// 12. ANAPTIXI AI Chat Function (UI Wrapper)
async function sendChatMessage() {
    const inputEl = document.getElementById('freewill-chat-input');
    const msg = inputEl.value.trim();
    if (!msg) return;

    const log = document.getElementById('freewill-chat-log');
    
    // User Message
    const userDiv = document.createElement('div');
    userDiv.className = 'chat-message user';
    userDiv.innerText = msg;
    log.appendChild(userDiv);
    
    inputEl.value = '';
    log.scrollTop = log.scrollHeight;

    // AI Placeholder Loading
    const aiDiv = document.createElement('div');
    aiDiv.className = 'chat-message ai';
    aiDiv.innerText = 'Typing...';
    log.appendChild(aiDiv);

    try {
        // Send request to Netlify Serverless Function bridging Gemini AI
        const response = await fetch('/.netlify/functions/chat', {
            method: 'POST',
            body: JSON.stringify({ message: msg })
        });
        const data = await response.json();
        aiDiv.innerText = data.reply;
    } catch(err) {
        aiDiv.innerText = "Error connecting to ANAPTIXI AI. Please try again later.";
    }
    
    log.scrollTop = log.scrollHeight;
}