let totals = {

    housing: 0, food: 0, transportation: 0,

    education: 0, lifestyle: 0, subscription: 0, pets: 0, other: 0

};



let budgetHistory = [];

let totalAccumulatedSavings = 0;

let currentHistoryIndex = null;



// Icons for the History Detail View

const categoryIcons = {

    housing: '🏠 Housing & Utils',

    food: '🍲 Food & Dining',

    transportation: '🚗 Transport',

    education: '📚 Education',

    lifestyle: '🎨 Lifestyle',

    subscription: '📺 Subscriptions',

    pets: '🐾 Pets',

    other: '⚙️ Other'

};



function addExpense(type, prefix = "") {

    const nameInput = document.getElementById(prefix + type + "Name");

    const amountInput = document.getElementById(prefix + type + "Amount");

   

    if (prefix === "edit-" && document.getElementById('editBtn').style.display !== 'none') {

        alert("Please click 'Edit Record' first.");

        return;

    }



    let name = nameInput.value;

    let amount = parseFloat(amountInput.value);



    if (!name || isNaN(amount) || amount <= 0) {

        alert("Enter valid item details.");

        return;

    }



    const table = document.getElementById(prefix + type + "Table");

    const row = table.insertRow();

    row.innerHTML = `<td>${name}</td><td>₱${amount.toFixed(2)}</td>`;



    nameInput.value = "";

    amountInput.value = "";

    recalculateUI(prefix);

}



function recalculateUI(prefix = "") {

    let grandTotal = 0;

    const cats = Object.keys(totals);



    cats.forEach(cat => {

        let catTotal = 0;

        const table = document.getElementById(prefix + cat + "Table");

        if (table) {

            Array.from(table.rows).forEach(row => {

                let val = parseFloat(row.cells[1].innerText.replace('₱', ''));

                catTotal += val;

            });

            document.getElementById(prefix + cat + "Total").innerText = catTotal.toFixed(2);

            grandTotal += catTotal;

        }

    });



    const income = parseFloat(document.getElementById(prefix + "income").value) || 0;

    const percent = parseFloat(document.getElementById(prefix + "savingsPercent").value) || 0;

    const savingsValue = income * (percent / 100);



    if (prefix === "") {

        document.getElementById("totalExpenses").value = grandTotal.toFixed(2);

        document.getElementById("remaining").value = (income - grandTotal - savingsValue).toFixed(2);

    }

}



// Live Update Listeners

document.getElementById("income").addEventListener("input", () => recalculateUI(""));

document.getElementById("savingsPercent").addEventListener("input", () => recalculateUI(""));



function saveBudget() {

    const income = parseFloat(document.getElementById("income").value) || 0;

    const percent = parseFloat(document.getElementById("savingsPercent").value) || 0;

   

    if (income <= 0) {

        alert("Please enter income first.");

        return;

    }



    const currentSavingsValue = income * (percent / 100);

    totalAccumulatedSavings += currentSavingsValue;



    let record = {

        date: new Date().toLocaleString(),

        income: income,

        savingsPercent: percent,

        amountSaved: currentSavingsValue,

        items: {}

    };



    Object.keys(totals).forEach(cat => {

        record.items[cat] = [];

        const rows = document.getElementById(cat + "Table").rows;

        Array.from(rows).forEach(row => {

            record.items[cat].push({

                name: row.cells[0].innerText,

                amount: parseFloat(row.cells[1].innerText.replace('₱', ''))

            });

        });

    });



    budgetHistory.push(record);

    alert(`Saved! ₱${currentSavingsValue.toFixed(2)} added to Savings Pot.`);

    clearMainDashboard();

}



function clearMainDashboard() {

    document.getElementById("income").value = "";

    document.getElementById("savingsPercent").value = "";

    document.getElementById("totalExpenses").value = "0";

    document.getElementById("remaining").value = "0";

    Object.keys(totals).forEach(cat => {

        document.getElementById(cat + "Name").value = "";

        document.getElementById(cat + "Amount").value = "";

        document.getElementById(cat + "Table").innerHTML = "";

        document.getElementById(cat + "Total").innerText = "0";

    });

}



function showSavingsBox() {

    document.getElementById("savingsValueDisplay").innerText = totalAccumulatedSavings.toFixed(2);

    new bootstrap.Modal(document.getElementById('savingsModal')).show();

}



function clearSavings() {

    if (confirm("Clear your accumulated savings pot?")) {

        totalAccumulatedSavings = 0;

        document.getElementById("savingsValueDisplay").innerText = "0.00";

        bootstrap.Modal.getInstance(document.getElementById('savingsModal')).hide();

    }

}



function toggleHistory() {

    loadHistoryList();

    new bootstrap.Modal(document.getElementById('historyListModal')).show();

}



function loadHistoryList() {

    const list = document.getElementById("historyList");

    list.innerHTML = "";

    if (budgetHistory.length === 0) {

        list.innerHTML = '<p class="text-center text-muted py-3">No records yet.</p>';

        return;

    }

    budgetHistory.forEach((item, index) => {

        const btn = document.createElement("button");

        btn.className = "list-group-item list-group-item-action d-flex justify-content-between align-items-center";

        btn.innerHTML = `<div><small>${item.date}</small><br><strong>₱${item.income.toFixed(2)}</strong></div> <span class="badge bg-primary">View</span>`;

        btn.onclick = () => {

            bootstrap.Modal.getInstance(document.getElementById('historyListModal')).hide();

            openHistoryDetail(index);

        };

        list.appendChild(btn);

    });

}



function openHistoryDetail(index) {

    currentHistoryIndex = index;

    const item = budgetHistory[index];

    document.getElementById("editBtn").style.display = "inline-block";

    document.getElementById("saveBtn").style.display = "none";



    let html = `

        <div class="row mb-3">

            <div class="col-6"><label>Income</label><input id="edit-income" type="number" class="form-control" value="${item.income}" readonly></div>

            <div class="col-6"><label>Savings %</label><input id="edit-savingsPercent" type="number" class="form-control" value="${item.savingsPercent}" readonly></div>

        </div>

        <div class="row g-2">`;



    Object.keys(totals).forEach(cat => {

        html += `

            <div class="col-md-6 border p-2 rounded">

                <strong class="text-capitalize">${categoryIcons[cat]}</strong>

                <div class="edit-controls d-none">

                    <input id="edit-${cat}Name" class="form-control form-control-sm mb-1" placeholder="Item">

                    <input id="edit-${cat}Amount" type="number" class="form-control form-control-sm mb-1" placeholder="Amount">

                    <button class="btn btn-success btn-sm w-100 mb-2" onclick="addExpense('${cat}', 'edit-')">Add</button>

                </div>

                <table class="table table-sm"><tbody id="edit-${cat}Table">

                    ${item.items[cat].map(i => `<tr><td>${i.name}</td><td>₱${i.amount.toFixed(2)}</td></tr>`).join('')}

                </tbody></table>

                <small>Total: ₱<span id="edit-${cat}Total">0</span></small>

            </div>`;

    });



    html += `</div>`;

    document.getElementById("modalContent").innerHTML = html;

    setTimeout(() => recalculateUI("edit-"), 200);

    new bootstrap.Modal(document.getElementById('historyModal')).show();

}



function enableEdit() {

    document.getElementById("edit-income").removeAttribute("readonly");

    document.getElementById("edit-savingsPercent").removeAttribute("readonly");

    document.querySelectorAll(".edit-controls").forEach(el => el.classList.remove("d-none"));

    document.getElementById("editBtn").style.display = "none";

    document.getElementById("saveBtn").style.display = "inline-block";

}



function saveEditedHistory() {

    const idx = currentHistoryIndex;

    budgetHistory[idx].income = parseFloat(document.getElementById("edit-income").value);

    budgetHistory[idx].savingsPercent = parseFloat(document.getElementById("edit-savingsPercent").value);

   

    Object.keys(totals).forEach(cat => {

        budgetHistory[idx].items[cat] = [];

        const rows = document.getElementById(`edit-${cat}Table`).rows;

        Array.from(rows).forEach(row => {

            budgetHistory[idx].items[cat].push({

                name: row.cells[0].innerText,

                amount: parseFloat(row.cells[1].innerText.replace('₱', ''))

            });

        });

    });



    alert("Changes saved to history!");

    bootstrap.Modal.getInstance(document.getElementById('historyModal')).hide();

}