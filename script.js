// --- 1. Full Date, Time & Countdown Logic ---
function getOrdinalNum(n) {
    return n + (n > 0 ? ['th', 'st', 'nd', 'rd'][(n > 3 && n < 21) || n % 10 > 3 ? 0 : n % 10] : '');
}

function updateDateTime() {
    const now = new Date();
    const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
    const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
    
    const dayName = days[now.getDay()];
    const dateNum = getOrdinalNum(now.getDate());
    const monthName = months[now.getMonth()];
    const year = now.getFullYear();
    const timeString = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    const dtContainer = document.getElementById('datetime-container');
    if (dtContainer) dtContainer.innerText = `${dayName}, ${dateNum} of ${monthName}, ${year} | ${timeString}`;
    
    if(localStorage.getItem('isLoggedIn') === 'true') {
        const endOfDay = new Date();
        endOfDay.setHours(23, 59, 59, 999);
        const diff = endOfDay - now;

        const h = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const m = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
        const s = Math.floor((diff % (1000 * 60)) / 1000);

        const countContainer = document.getElementById('countdown-container');
        const countText = document.getElementById('countdown-text');
        if (countContainer) countContainer.classList.remove('hidden');
        if (countText) {
            countText.innerText = `You have ${h} Hours ${m} Minutes ${s} Seconds till end of day, has your day been productive so far? Continue grinding, God is for you`;
        }
    }
}
setInterval(updateDateTime, 1000);
updateDateTime();

// --- 2. Safe Authentication View Loop ---
function checkAuthState() {
    const isLoggedIn = localStorage.getItem('isLoggedIn') === 'true';
    const loginBtn = document.getElementById('login-register-btn');
    const profileWidget = document.getElementById('profile-widget');
    const navProfilePic = document.getElementById('nav-profile-pic');

    if (isLoggedIn) {
        if (loginBtn) loginBtn.classList.add('hidden');
        if (profileWidget) profileWidget.classList.remove('hidden');
        
        const userDataStr = localStorage.getItem('userData');
        if (userDataStr) {
            const userData = JSON.parse(userDataStr);
            if (navProfilePic && userData.profilePic) navProfilePic.src = userData.profilePic;
            
            const dPic = document.getElementById('display-pic');
            const dFirst = document.getElementById('display-first');
            const dSurname = document.getElementById('display-surname');
            const dHandle = document.getElementById('display-handle');
            const dAge = document.getElementById('display-age');

            if (dPic && userData.profilePic) dPic.src = userData.profilePic;
            if (dFirst) dFirst.innerText = userData.firstName || '';
            if (dSurname) dSurname.innerText = userData.surname || '';
            if (dHandle) dHandle.innerText = userData.username || '';
            if (dAge) dAge.innerText = userData.age || '';
        }
    } else {
        if (loginBtn) loginBtn.classList.remove('hidden');
        if (profileWidget) profileWidget.classList.add('hidden');
        
        // Protect subpages from unauthenticated sessions
        if (window.location.pathname.includes('prayer.html')) {
            alert("Access denied. Please login first.");
            window.location.href = "index.html";
        }
    }
}

function openProfileModal() {
    const modal = document.getElementById('profile-modal');
    if (modal) modal.classList.remove('hidden');
}
function closeModals() {
    const pModal = document.getElementById('profile-modal');
    const sModal = document.getElementById('sound-prompt-modal');
    const aModal = document.getElementById('alarm-notification-modal');
    const eModal = document.getElementById('eod-report-modal');
    if (pModal) pModal.classList.add('hidden');
    if (sModal) sModal.classList.add('hidden');
    if (aModal) aModal.classList.add('hidden');
    if (eModal) eModal.classList.add('hidden');
}
function logout() {
    localStorage.removeItem('isLoggedIn');
    localStorage.removeItem('userData');
    closeModals();
    window.location.href = "index.html";
}

document.addEventListener('DOMContentLoaded', () => {
    checkAuthState();
    if(window.location.pathname.includes('prayer.html')) {
        buildHourlyGrid();
    }
});

// --- 3. Sequential Audio Framework ---
// PLACEHOLDER IDs: Replace these strings with your compressed file IDs later
const audioIds = [
    "1ydyjHpjODkRRK1k_E2dTXxCrocMN5KSh", "1yIIc1smJOYPiciVSxeAt7Qge5gMwCjBN",
    "1p2mztR3wEgsmRrbLKbXIuu9BOsHDPsUE", "1nAO0FitfauAAvP1PYBiRY-9VmlLy5f4S",
    "1d4X04EQ1QyC5WcpqdiyCZHV-sN0VhPgg", "1-hR2RcFnOl6b8CRrOxRO8m3iKxawlTZI",
    "1rsdEAvWGsQjeH_lsEbpJ-HFfzxCp_3Va", "1yFkD93TX6OxEQ09eIXp9ZrPwQ75mqFJc",
    "1EVZmGtwrE5NmaS0oAyzEEmOFFO0ZmLcR", "1S-ApMviNPVVsKdqt_9_pH8CvDh3SBBJq"
];
let currentAudioIndex = 0;
const audioPlayer = document.getElementById('ambient-audio-player');
const alarmAudio = new Audio('https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3');
alarmAudio.loop = true;

if (audioPlayer) {
    audioPlayer.addEventListener('ended', () => {
        currentAudioIndex = (currentAudioIndex + 1) % audioIds.length;
        playAmbientSound();
    });
}

function playAmbientSound() {
    if (!audioPlayer) return;
    const fileId = audioIds[currentAudioIndex];
    
    // UPDATED: Standardized Google CDN direct user-content connection link bypass
    audioPlayer.src = `https://drive.usercontent.google.com/download?id=${fileId}&export=download`;
    audioPlayer.play().catch(e => console.log("Audio contextual playback blocked", e));
}

function stopAmbientSound() {
    if (!audioPlayer) return;
    audioPlayer.pause();
    audioPlayer.currentTime = 0;
}

// --- 4. Sub-Tab Management ---
function switchPrayerTab(tabName) {
    document.querySelectorAll('.prayer-section').forEach(sec => sec.classList.add('hidden'));
    document.querySelectorAll('.sub-tab-btn').forEach(btn => btn.classList.remove('active'));
    
    const targetTab = document.getElementById(`${tabName}-prayer-tab`);
    const targetBtn = document.getElementById(`tab-btn-${tabName}`);
    if (targetTab) targetTab.classList.remove('hidden');
    if (targetBtn) targetBtn.add ? targetBtn.classList.add('active') : targetBtn.className += " active";

    if(tabName === 'progress') loadProgressData();
}

let activePrayerMode = null;
let prayerInterval = null;
let secondsPassed = 0;
let freewillStartTime = null;

function initiatePrayerSession(mode) {
    activePrayerMode = mode;
    const modal = document.getElementById('sound-prompt-modal');
    if (modal) modal.classList.remove('hidden');
}

function confirmSoundChoice(wantsSound) {
    closeModals();
    if (wantsSound) playAmbientSound();

    if (activePrayerMode === 'scheduled') {
        startScheduledTimer();
    } else {
        startFreewillTimer();
    }
}

// --- 5. Scheduled Core Loop ---
function startScheduledTimer() {
    const btn = document.getElementById('btn-start-scheduled');
    const display = document.getElementById('scheduled-timer-display');
    const statusText = document.getElementById('scheduled-status-text');
    
    if (btn) btn.classList.add('hidden');
    if (display) { display.classList.remove('hidden'); display.innerText = "05:00"; }
    if (statusText) statusText.classList.add('hidden');
    
    let timeLeft = 300;
    clearInterval(prayerInterval);

    prayerInterval = setInterval(() => {
        timeLeft--;
        const m = Math.floor(timeLeft / 60).toString().padStart(2, '0');
        const s = (timeLeft % 60).toString().padStart(2, '0');
        if (display) display.innerText = `${m}:${s}`;

        if (timeLeft <= 0) {
            clearInterval(prayerInterval);
            endScheduledPrayer();
        }
    }, 1000);
}

async function endScheduledPrayer() {
    stopAmbientSound();
    try { alarmAudio.play(); } catch(e){}
    
    const display = document.getElementById('scheduled-timer-display');
    if (display) display.innerText = "DONE!";
    
    setTimeout(() => { alarmAudio.pause(); alarmAudio.currentTime = 0; }, 4000);

    const btn = document.getElementById('btn-start-scheduled');
    const statusText = document.getElementById('scheduled-status-text');
    const currentHour = new Date().getHours();
    
    await saveSessionData('scheduled', { hour: currentHour, duration: 5 });

    if (display) display.classList.add('hidden');
    if (btn) {
        btn.classList.remove('hidden');
        btn.innerText = "Stop Praying";
        btn.disabled = true;
        btn.style.opacity = "0.5";
    }

    if (statusText) {
        statusText.innerText = `You’ve prayed in this hour. Waiting for next hour.`;
        statusText.classList.remove('hidden');
    }

    buildHourlyGrid();
    checkForEndOfDayReport(currentHour);
}

// --- 6. Free-Flow Core Loop ---
function startFreewillTimer() {
    const btn = document.getElementById('btn-start-freewill');
    const display = document.getElementById('freewill-timer-display');
    if (!btn) return;

    if (btn.innerText === "Stop Praying") {
        endFreewillPrayer();
        return;
    }

    btn.innerText = "Stop Praying";
    btn.classList.add('logout-btn');
    if (display) { display.classList.remove('hidden'); display.innerText = "00:00:00"; }
    
    freewillStartTime = new Date();
    secondsPassed = 0;
    clearInterval(prayerInterval);

    prayerInterval = setInterval(() => {
        secondsPassed++;
        const h = Math.floor(secondsPassed / 3600).toString().padStart(2, '0');
        const m = Math.floor((secondsPassed % 3600) / 60).toString().padStart(2, '0');
        const s = (secondsPassed % 60).toString().padStart(2, '0');
        if (display) display.innerText = `${h}:${m}:${s}`;
    }, 1000);
}

async function endFreewillPrayer() {
    clearInterval(prayerInterval);
    stopAmbientSound();
    
    const btn = document.getElementById('btn-start-freewill');
    const display = document.getElementById('freewill-timer-display');
    
    if (btn) {
        btn.innerText = "Start Praying";
        btn.classList.remove('logout-btn');
    }
    if (display) display.classList.add('hidden');
    
    const endTime = new Date();
    const durationMins = Math.round(secondsPassed / 60);
    
    if (durationMins >= 0) {
        await saveSessionData('freewill', { 
            duration: durationMins, 
            startTime: freewillStartTime.toLocaleTimeString(), 
            endTime: endTime.toLocaleTimeString() 
        });
        alert(`Session complete. Saved ${durationMins} minutes to your profile.`);
    }
}

// --- 7. Grid Matrix Realtime Hydration ---
async function buildHourlyGrid() {
    const grid = document.getElementById('hourly-grid');
    if (!grid) return;
    grid.innerHTML = '';
    
    const currentHour = new Date().getHours();
    const doneHours = await fetchTodayCompletedHours();

    for (let i = 0; i < 24; i++) {
        const box = document.createElement('div');
        box.className = 'hour-box';
        
        let displayHour = i === 0 ? '12 AM' : i < 12 ? `${i} AM` : i === 12 ? '12 PM' : `${i - 12} PM`;
        box.innerText = displayHour;

        if (doneHours.includes(i)) {
            box.classList.add('done');
        } else if (i < currentHour) {
            box.classList.add('missed');
        } else if (i === currentHour) {
            box.classList.add('active-hour');
        }
        grid.appendChild(box);
    }
}

// --- 8. Background Clock Monitor ---
setInterval(() => {
    if(localStorage.getItem('isLoggedIn') === 'true') {
        const now = new Date();
        if (now.getMinutes() === 0 && now.getSeconds() === 0) {
            const aModal = document.getElementById('alarm-notification-modal');
            if (aModal) {
                aModal.classList.remove('hidden');
                try { alarmAudio.play(); } catch(e){}
            }
        }
    }
}, 1000);

function handleAlarm(action) {
    closeModals();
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

function checkForEndOfDayReport(hour) {
    if (hour === 23) {
        const modal = document.getElementById('eod-report-modal');
        if (modal) modal.classList.remove('hidden');
    }
}

function handleReportPrompt(response) {
    closeModals();
    if(response === 'yes') {
        switchPrayerTab('progress');
        setTimeout(downloadProgressReport, 600);
    }
}

// --- 9. Document Exporter Engine ---
function downloadProgressReport() {
    const element = document.getElementById('report-container');
    if (!element) return;
    const opt = {
      margin:       0.5,
      filename:     `Anaptixi_Report_${new Date().toLocaleDateString().replace(/\//g, '-')}.pdf`,
      image:        { type: 'jpeg', quality: 0.98 },
      html2canvas:  { scale: 2 },
      jsPDF:        { unit: 'in', format: 'letter', orientation: 'portrait' }
    };
    html2pdf().set(opt).from(element).save();
}

// --- 10. Service Wrappers ---
async function saveSessionData(type, payload) {
    const userStr = localStorage.getItem('userData');
    if(!userStr) return;
    const user = JSON.parse(userStr);
    
    const body = { username: user.username, type: type, date: new Date().toISOString().split('T')[0], ...payload };
    try {
        await fetch('/.netlify/functions/prayerProgress', { method: 'POST', body: JSON.stringify(body) });
    } catch (e) { console.error(e); }
}

async function fetchTodayCompletedHours() {
    const userStr = localStorage.getItem('userData');
    if(!userStr) return [];
    const user = JSON.parse(userStr);
    
    try {
        const res = await fetch(`/.netlify/functions/prayerProgress?user=${user.username}&reqType=scheduledToday`);
        const data = await res.json();
        return data.hours || [];
    } catch(e) { return []; }
}

async function loadProgressData() {
    const userStr = localStorage.getItem('userData');
    if(!userStr) return;
    const user = JSON.parse(userStr);
    
    try {
        const res = await fetch(`/.netlify/functions/prayerProgress?user=${user.username}&reqType=stats`);
        const data = await res.json();
        
        const sd = document.getElementById('stat-daily');
        const sm = document.getElementById('stat-monthly');
        const sy = document.getElementById('stat-yearly');
        if (sd) sd.innerText = `${data.daily}%`;
        if (sm) sm.innerText = `${data.monthly}%`;
        if (sy) sy.innerText = `${data.yearly}%`;
        
        const list = document.getElementById('freewill-session-list');
        if (list) {
            list.innerHTML = '';
            if(!data.freewill || data.freewill.length === 0) {
                list.innerHTML = "<li>No free-will sessions logged yet.</li>";
            } else {
                data.freewill.forEach(session => {
                    const li = document.createElement('li');
                    li.innerText = `Free flow prayer for ${session.duration} minutes. Started: ${session.startTime} - Ended: ${session.endTime}`;
                    list.appendChild(li);
                });
            }
        }
    } catch(e) { console.error(e); }
}

// --- 11. ANAPTIXI AI Integration Engine ---
async function sendChatMessage() {
    const inputEl = document.getElementById('freewill-chat-input');
    if (!inputEl) return;
    const msg = inputEl.value.trim();
    if (!msg) return;

    const log = document.getElementById('freewill-chat-log');
    if (!log) return;
    
    const userDiv = document.createElement('div');
    userDiv.className = 'chat-message user';
    userDiv.innerText = msg;
    log.appendChild(userDiv);
    
    inputEl.value = '';
    log.scrollTop = log.scrollHeight;

    const aiDiv = document.createElement('div');
    aiDiv.className = 'chat-message ai';
    aiDiv.innerText = 'Typing...';
    log.appendChild(aiDiv);
    log.scrollTop = log.scrollHeight;

    try {
        const response = await fetch('/.netlify/functions/chat', {
            method: 'POST',
            body: JSON.stringify({ message: msg })
        });
        const data = await response.json();
        aiDiv.innerText = data.reply;
    } catch(err) {
        aiDiv.innerText = "Error connecting to ANAPTIXI AI.";
    }
    log.scrollTop = log.scrollHeight;
}