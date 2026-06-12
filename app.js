let currId = null; 
let rooms_db = {};
for(let i=1; i<=9; i++) { 
    rooms_db[i] = { id: i, name: "غرفة " + i, status: "Available", customer_name: "", time: 0, start_time: "", end_time: "", orders: [] }; 
}
const prodMenu = { "hot": [{"name": "قهوة نوتيلا", "price": 50.00}], "cold": [{"name": "ريدبل سينامون", "price": 75.00}] };
let custom_tables = ["طاولة 1", "طاولة 2"];
let customers_db = [{ name: "كابتن ماجد كمال", phone: "01223456789" }, { name: "أحمد مصطفى", phone: "01009876543" }];

// خوارزمية توليد موجة صفارة التنبيه الحية من كارت الصوت الداخلي للابتوب مباشرة
function playSirenSound() {
    try {
        let audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        let osc = audioCtx.createOscillator(); let gain = audioCtx.createGain();
        osc.type = 'sine'; osc.frequency.setValueAtTime(880, audioCtx.currentTime);
        osc.frequency.linearRampToValueAtTime(440, audioCtx.currentTime + 0.4);
        gain.gain.setValueAtTime(0.3, audioCtx.currentTime); gain.gain.linearRampToValueAtTime(0, audioCtx.currentTime + 0.5);
        osc.connect(gain); gain.connect(audioCtx.destination); osc.start(); osc.stop(audioCtx.currentTime + 0.5);
    } catch(e) { console.log("تنشيط الصوت"); }
}

function toggleSidebar() {
    let sidebar = document.getElementById('sidebar'); let btn = document.getElementById('toggleBtn'); let content = document.getElementById('mainContent');
    sidebar.classList.toggle('closed'); btn.classList.toggle('moved'); content.classList.toggle('full-width');
    btn.innerText = sidebar.classList.contains('closed') ? "☰ إظهار القائمة" : "❌ إغلاق القائمة";
}

function switchPanel(pId, el) {
    document.querySelectorAll('.panel').forEach(p => p.classList.remove('active'));
    document.querySelectorAll('.menu-item').forEach(m => m.classList.remove('active'));
    document.getElementById(pId).classList.add('active'); el.classList.add('active');
}

function renderRooms() {
    for (let id in rooms_db) {
        let r = rooms_db[id]; document.getElementById('n-'+id).innerText = r.customer_name || "متاح وجاهز";
        let c = document.getElementById('c-'+id), t = document.getElementById('t-'+id);
        if (r.status === "Busy") { c.classList.add('busy'); t.innerText = r.start_time && r.end_time ? `🕒 ${r.start_time} - ${r.end_time}` : formatTime(r.time); } 
        else { c.classList.remove('busy'); t.innerText = "00:00:00"; }
    }
}

function formatTime(s) { let h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), sec = s % 60; return String(h).padStart(2,'0')+':'+String(m).padStart(2,'0')+':'+String(sec).padStart(2,'0'); }

function openRoom(id) {
    currId = id; let r = rooms_db[id]; document.getElementById('m-title').innerText = "غرفة " + id + " - لوحة التحكم";
    document.getElementById('in-cust').value = r.customer_name; document.getElementById('in-start').value = r.start_time; document.getElementById('in-end').value = r.end_time;
    document.getElementById('roomModal').style.display = 'flex';
}

function saveRoom() {
    let name = document.getElementById('in-cust').value;
    if(name) { rooms_db[currId].customer_name = name; rooms_db[currId].status = "Busy"; rooms_db[currId].start_time = document.getElementById('in-start').value; rooms_db[currId].end_time = document.getElementById('in-end').value; } 
    else { rooms_db[currId].customer_name = ""; rooms_db[currId].status = "Available"; rooms_db[currId].start_time = ""; rooms_db[currId].end_time = ""; }
    document.getElementById('roomModal').style.display = 'none'; renderRooms();
}

function clearRoom() { rooms_db[currId].status = "Available"; rooms_db[currId].customer_name = ""; rooms_db[currId].time = 0; rooms_db[currId].start_time = ""; rooms_db[currId].end_time = ""; document.getElementById('roomModal').style.display = 'none'; renderRooms(); }

function triggerRoomSignal(type) {
    let card = document.getElementById('c-' + currId); if(!card) return; card.classList.remove('need-help', 'need-check'); playSirenSound();
    if(type === 'help') { card.classList.add('need-help'); rooms_db[currId].customer_name = "⚠️ طلب مساعدة!"; } 
    else if(type === 'check') { card.classList.add('need-check'); rooms_db[currId].customer_name = "💵 طلب الشيك!"; }
    document.getElementById('roomModal').style.display = 'none'; renderRooms();
}

function clearRoomSignal() { let card = document.getElementById('c-' + currId); if(card) card.classList.remove('need-help', 'need-check'); rooms_db[currId].customer_name = "متاح وجاهز"; document.getElementById('roomModal').style.display = 'none'; renderRooms(); }

function openAssignRoomModal(custName, deviceType, startTimeStr, endTimeStr) {
    activeAssignData = { name: custName, device: deviceType, start: startTimeStr, end: endTimeStr };
    let selectBox = document.getElementById('assign-room-select'); if(!selectBox) return; selectBox.innerHTML = ''; let availableCount = 0;
    for(let id in rooms_db) { if(rooms_db[id].status === "Available") { selectBox.innerHTML += `<option value="${id}">غرفة ${id} (متاحة)</option>`; availableCount++; } }
    if(availableCount === 0) { alert('كل الغرف مشغولة حالياً يا ريس!'); return; }
    document.getElementById('assignRoomModal').style.display = 'flex';
}

function confirmRoomAssignment() {
    let targetRoomId = document.getElementById('assign-room-select').value; if(!targetRoomId || !activeAssignData) return; let totalSeconds = 0;
    if(activeAssignData.start && activeAssignData.end) {
        let startParts = activeAssignData.start.split(':'); let endParts = activeAssignData.end.split(':');
        let startMins = parseInt(startParts[0]) * 60 + parseInt(startParts[1]); let endMins = parseInt(endParts[0]) * 60 + parseInt(endParts[1]);
        if(endMins < startMins) endMins += 24 * 60; totalSeconds = (endMins - startMins) * 60;
    } else { totalSeconds = 60 * 60; }
    rooms_db[targetRoomId].customer_name = activeAssignData.name; rooms_db[targetRoomId].status = "Busy"; rooms_db[targetRoomId].time = totalSeconds; rooms_db[targetRoomId].is_countdown = true;
    document.getElementById('assignRoomModal').style.display = 'none'; alert(`🚀 تم ترحيل الكابتن [ ${activeAssignData.name} ] لغرفة [ ${targetRoomId} ] وبدأ العد التنازلي!`);
    switchPanel('p-rooms', document.querySelector('.sidebar .menu-item')); renderRooms();
}

setInterval(() => {
    for(let id in rooms_db) {
        let r = rooms_db[id];
        if(r.status === "Busy") {
            if(r.is_countdown) {
                if(r.time > 0) { r.time--; let timerEl = document.getElementById('t-'+id); if(timerEl) timerEl.innerText = "⏳ " + formatTime(r.time); } 
                else { r.customer_name = "🛑 انتهى الوقت!"; playSirenSound(); let card = document.getElementById('c-' + id); if(card) card.classList.add('need-check'); renderRooms(); }
            } else { r.time++; let timerEl = document.getElementById('t-'+id); if(timerEl) timerEl.innerText = formatTime(r.time); }
        }
    }
}, 1000);
