function openRestSection(section) {
    document.getElementById('rest-main-view').style.display = 'none'; document.getElementById('rest-tables-view').style.display = 'none'; document.getElementById('rest-bar-view').style.display = 'none';
    if(section === 'tables') document.getElementById('rest-tables-view').style.display = 'block';
    else if(section === 'bar') document.getElementById('rest-bar-view').style.display = 'block';
    else if(section === 'takeaway') openMenuModal('طلب تيك اوي خارجي');
}
function backToRestMain() { document.getElementById('rest-main-view').style.display = 'grid'; document.getElementById('rest-tables-view').style.display = 'none'; document.getElementById('rest-bar-view').style.display = 'none'; }
function openMenuModal(title) { document.getElementById('m-title').innerText = "مبيعات: " + title; document.getElementById('roomModal').style.display = 'flex'; }
function renderTablesView() {
    let container = document.getElementById('tables-container'); if(!container) return; container.innerHTML = '';
    custom_tables.forEach(t => { container.innerHTML += `<div class="card" onclick="openMenuModal('${t}')" style="min-height: 160px; border-radius: 16px;"><h2>${t}</h2><div class="cust-name">حساب مفتوح</div></div>`; });
}
function renderMenuPricesTable() {
    let tbody = document.getElementById('menuPricesTableBody'); if(!tbody) return; tbody.innerHTML = '';
    for(let cat in prodMenu) { prodMenu[cat].forEach((p, idx) => { let catName = cat === 'hot' ? '☕ ساخن' : '🥤 بارد'; tbody.innerHTML += `<tr><td>${catName}</td><td>${p.name}</td><td>${p.price.toFixed(2)} جنيه</td><td><input type="number" value="${p.price}" style="width:80px; text-align:center;" onchange="prodMenu['${cat}'][${idx}].price=parseFloat(this.value)"></td></tr>`; }); }
}
