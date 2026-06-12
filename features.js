function toggleExpenseFormView() {
    let body = document.getElementById('expenseFormBody'); let btn = document.getElementById('expArrowBtn');
    if(body.style.display === 'none') { body.style.display = 'block'; btn.innerText = "🔼"; } 
    else { body.style.display = 'none'; btn.innerText = "🔽"; }
}
let currentExpenseMode = 'prev';
function switchExpenseType(mode) {
    currentExpenseMode = mode;
    let btnNew = document.getElementById('btnExpNew'); let btnPrev = document.getElementById('btnExpPrev');
    let selectBox = document.getElementById('exp-select-purpose'); let textBox = document.getElementById('exp-text-purpose');
    if(mode === 'new') { btnNew.style.background = 'var(--sidebar-bg)'; btnNew.style.color = '#fff'; btnPrev.style.background = '#f1f5f9'; btnPrev.style.color = 'var(--text)'; selectBox.style.display = 'none'; textBox.style.display = 'block'; textBox.value = ''; } 
    else { btnPrev.style.background = 'var(--sidebar-bg)'; btnPrev.style.color = '#fff'; btnNew.style.background = '#f1f5f9'; btnNew.style.color = 'var(--text)'; selectBox.style.display = 'block'; textBox.style.display = 'none'; }
}
let globalExpenseCounter = 2;
function addNewExpenseRecord() {
    let purpose = currentExpenseMode === 'new' ? document.getElementById('exp-text-purpose').value.trim() : document.getElementById('exp-select-purpose').value;
    let cost = parseFloat(document.getElementById('exp-input-cost').value); if(!purpose || isNaN(cost) || cost <= 0) { alert('برجاء إدخال الغرض والتكلفة الصحيحة يا ريس!'); return; }
    let today = new Date().toISOString().split('T')[0]; let tbody = document.getElementById('expensesTableBody');
    tbody.innerHTML += `<tr><td>${today}</td><td>haitham</td><td id="exp-purpose-${globalExpenseCounter}" style="font-weight:bold;">${purpose}</td><td id="exp-val-${globalExpenseCounter}" style="color:var(--danger); font-weight:bold;">${cost.toFixed(1)}</td><td>المحل</td><td style="text-align:center;"><button style="background:none; border:none; font-size:18px; cursor:pointer;" onclick="openEditExpenseModal(${globalExpenseCounter})">📝</button></td></tr>`;
    if(currentExpenseMode === 'new') { document.getElementById('exp-select-purpose').innerHTML += `<option value="${purpose}">${purpose}</option>`; }
    document.getElementById('exp-input-cost').value = ''; if(currentExpenseMode === 'new') document.getElementById('exp-text-purpose').value = '';
    globalExpenseCounter++; alert(`✓ تم تسجيل مصروف [ ${purpose} ] بقيمة [ ${cost} جنيه ]!`);
}
function toggleBookingFormView() {
    let body = document.getElementById('bookingFormBody'); let btn = document.getElementById('bookArrowBtn');
    if(body.style.display === 'none') { body.style.display = 'block'; btn.innerText = "🔼"; } 
    else { body.style.display = 'none'; btn.innerText = "🔽"; }
}
function convertTo12HourFormat(timeStr) {
    if(!timeStr) return ""; let parts = timeStr.split(':'); let hours = parseInt(parts[0]);
    let ampm = hours >= 12 ? 'PM' : 'AM'; hours = hours % 12; hours = hours ? hours : 12;
    return String(hours).padStart(2, '0') + ':' + parts[1] + ' ' + ampm;
}
function addNewBookingToGrid() {
    let name = document.getElementById('bk-new-name').value.trim(); let start = document.getElementById('bk-new-start').value; let end = document.getElementById('bk-new-end').value;
    let room = document.getElementById('bk-new-room').value; let sm = document.querySelector('input[name="bk-sm"]:checked').value;
    let game = document.getElementById('bk-new-game').value.trim() || "-"; let notes = document.getElementById('bk-new-notes').value.trim() || "-";
    if(!name || !start || !end) { alert('برجاء تحديد اسم العميل ووقت البدء والانتهاء أولاً يا ريس!'); return; }
    let formattedStart = convertTo12HourFormat(start); let formattedEnd = convertTo12HourFormat(end);
    let tbody = document.getElementById('bookingsGridTableBody');
    tbody.innerHTML += `<tr><td style="font-weight:bold; color:#1e293b;">🕒 ${formattedStart} - ${formattedEnd}</td><td style="font-weight:bold; color:#0284c7;">${name}</td><td>${room}</td><td>${sm}</td><td>${game}</td><td>${notes}</td><td style="text-align:center; color:var(--success); font-size:18px; cursor:pointer; font-weight:bold;" onclick="openAssignRoomModal('${name}', '${room}', '${start}', '${end}')">▶ البدء</td><td style="text-align:center; color:var(--danger); font-size:18px; cursor:pointer;" onclick="if(confirm('هل تريد إلغاء الحجز؟')) this.closest('tr').remove()">🗑️</td></tr>`;
}
let activeAssignData = null;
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
