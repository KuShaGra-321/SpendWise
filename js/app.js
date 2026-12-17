const STORAGE_KEY = "spendwise-data-v1";
const DEFAULT_BUDGET = 10000;
const categories = ["Food", "Transport", "Shopping", "Bills", "Health", "Education", "Entertainment", "Salary", "Other"];
const categoryColors = {Food:"#7664cf",Transport:"#42a6a0",Shopping:"#e6a34d",Bills:"#dc7184",Health:"#6e9bc9",Education:"#8c78c8",Entertainment:"#d18eae",Salary:"#279568",Other:"#a6a2b6"};
const categoryIcons = {Food:"bi-cup-hot",Transport:"bi-bus-front",Shopping:"bi-bag",Bills:"bi-receipt",Health:"bi-heart-pulse",Education:"bi-book",Entertainment:"bi-controller",Salary:"bi-briefcase",Other:"bi-three-dots"};

const today = new Date();
const dateString = date => `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,"0")}-${String(date.getDate()).padStart(2,"0")}`;
const monthKey = date => `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,"0")}`;
const sampleDate = day => dateString(new Date(today.getFullYear(), today.getMonth(), day));

function sampleData() {
  return {
    budget: DEFAULT_BUDGET,
    transactions: [
      {id:"s1",name:"Monthly salary",category:"Salary",type:"income",amount:28000,date:sampleDate(1)},
      {id:"s2",name:"Grocery shopping",category:"Food",type:"expense",amount:1850,date:sampleDate(3)},
      {id:"s3",name:"Bus pass",category:"Transport",type:"expense",amount:650,date:sampleDate(5)},
      {id:"s4",name:"Freelance project",category:"Other",type:"income",amount:4500,date:sampleDate(8)},
      {id:"s5",name:"Electricity bill",category:"Bills",type:"expense",amount:1200,date:sampleDate(10)},
      {id:"s6",name:"Online course",category:"Education",type:"expense",amount:999,date:sampleDate(12)},
      {id:"s7",name:"Dinner with friends",category:"Food",type:"expense",amount:780,date:sampleDate(15)},
      {id:"s8",name:"New headphones",category:"Shopping",type:"expense",amount:2100,date:sampleDate(18)}
    ]
  };
}

function loadData() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (saved && Array.isArray(saved.transactions) && Number.isFinite(saved.budget)) return saved;
  } catch (error) {
    console.warn("Saved SpendWise data could not be read.", error);
  }
  return sampleData();
}

let state = loadData();
let spendingChart;
let monthlyChart;
const transactionModal = new bootstrap.Modal(document.getElementById("transactionModal"));
const budgetModal = new bootstrap.Modal(document.getElementById("budgetModal"));
const toast = new bootstrap.Toast(document.getElementById("appToast"), {delay:2200});

const money = value => new Intl.NumberFormat("en-IN",{style:"currency",currency:"INR",maximumFractionDigits:0}).format(value);
const escapeHTML = value => String(value).replace(/[&<>"']/g, char => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"}[char]));
const formatDate = value => new Date(`${value}T00:00:00`).toLocaleDateString("en-IN",{day:"numeric",month:"short",year:"numeric"});
const currentTransactions = () => state.transactions.filter(item => item.date.slice(0,7) === monthKey(today));
const sum = items => items.reduce((total,item) => total + Number(item.amount),0);
const showToast = message => { document.getElementById("toastMessage").textContent = message; toast.show(); };
const persist = () => localStorage.setItem(STORAGE_KEY, JSON.stringify(state));

function totals() {
  const items = currentTransactions();
  const income = sum(items.filter(item => item.type === "income"));
  const expense = sum(items.filter(item => item.type === "expense"));
  return {income,expense,balance:income-expense};
}

function transactionRow(item, actions = false) {
  const income = item.type === "income";
  const icon = categoryIcons[item.category] || categoryIcons.Other;
  return `<tr>
    <td><div class="transaction-name"><span class="transaction-icon ${income ? "income" : ""}"><i class="bi ${icon}"></i></span>${escapeHTML(item.name)}</div></td>
    <td><span class="category-pill">${escapeHTML(item.category)}</span></td>
    <td>${formatDate(item.date)}</td>
    ${actions ? `<td><span class="category-pill">${income ? "Income" : "Expense"}</span></td>` : ""}
    <td class="text-end ${income ? "amount-income" : "amount-expense"}">${income ? "+" : "−"}${money(item.amount)}</td>
    ${actions ? `<td class="text-end"><button class="action-btn" data-edit="${item.id}" aria-label="Edit ${escapeHTML(item.name)}"><i class="bi bi-pencil"></i></button><button class="action-btn" data-delete="${item.id}" aria-label="Delete ${escapeHTML(item.name)}"><i class="bi bi-trash3"></i></button></td>` : ""}
  </tr>`;
}

function renderSummary() {
  const {income,expense,balance} = totals();
  document.getElementById("balanceValue").textContent = money(balance);
  document.getElementById("incomeValue").textContent = money(income);
  document.getElementById("expenseValue").textContent = money(expense);
  document.getElementById("analyticsIncome").textContent = money(income);
  document.getElementById("analyticsExpense").textContent = money(expense);
  document.getElementById("savingsRate").textContent = income ? `${Math.round((balance/income)*100)}%` : "0%";
}

function renderRows() {
  const sorted = [...state.transactions].sort((a,b) => b.date.localeCompare(a.date));
  document.getElementById("recentRows").innerHTML = sorted.slice(0,5).map(item => transactionRow(item)).join("") || `<tr><td colspan="4" class="text-center py-4 text-muted">No transactions yet. Add your first one.</td></tr>`;
  const query = document.getElementById("searchInput").value.trim().toLowerCase();
  const type = document.getElementById("typeFilter").value;
  const category = document.getElementById("categoryFilter").value;
  const filtered = sorted.filter(item => item.name.toLowerCase().includes(query) && (type === "all" || item.type === type) && (category === "all" || item.category === category));
  document.getElementById("allRows").innerHTML = filtered.map(item => transactionRow(item,true)).join("");
  document.getElementById("emptyState").classList.toggle("d-none", filtered.length > 0);
  document.querySelector("#transactionsSection .table-responsive").classList.toggle("d-none", filtered.length === 0);
}

function renderBudget() {
  const spent = totals().expense;
  const limit = state.budget;
  const percent = limit > 0 ? Math.round(spent / limit * 100) : 0;
  const remaining = limit - spent;
  const width = Math.min(percent,100);
  ["budgetSpent","budgetPageSpent"].forEach(id => document.getElementById(id).textContent = money(spent));
  ["budgetLimitText","budgetPageLimit"].forEach(id => document.getElementById(id).textContent = `of ${money(limit)}`);
  ["budgetPercent","budgetPagePercent"].forEach(id => document.getElementById(id).textContent = `${percent}% used`);
  ["budgetRemaining","budgetPageRemaining"].forEach(id => document.getElementById(id).textContent = `${money(Math.max(remaining,0))} left`);
  document.getElementById("budgetPageLeft").textContent = money(Math.max(remaining,0));
  ["budgetProgress","budgetPageProgress"].forEach(id => {
    const bar = document.getElementById(id);
    bar.style.width = `${width}%`;
    bar.style.background = percent >= 100 ? "#d65b70" : percent >= 80 ? "#e6a34d" : "#7765d2";
  });
  document.getElementById("budgetMessage").textContent = percent >= 100 ? "You’ve reached your monthly budget. Keep an eye on any new spending." : percent >= 80 ? "You’re getting close to your monthly limit." : "You’re doing well. Keep tracking your spending.";
}

function renderCharts() {
  const expenses = currentTransactions().filter(item => item.type === "expense");
  const grouped = {};
  expenses.forEach(item => grouped[item.category] = (grouped[item.category] || 0) + Number(item.amount));
  const labels = Object.keys(grouped);
  const values = Object.values(grouped);
  document.getElementById("chartTotal").textContent = money(sum(expenses));
  document.getElementById("categoryLegend").innerHTML = labels.length ? labels.map(label => `<div class="legend-item"><span class="legend-name"><i class="legend-dot" style="background:${categoryColors[label] || "#a6a2b6"}"></i>${escapeHTML(label)}</span><strong>${money(grouped[label])}</strong></div>`).join("") : `<p class="text-muted small mb-0">Add expenses to see your breakdown.</p>`;
  if (spendingChart) spendingChart.destroy();
  spendingChart = new Chart(document.getElementById("spendingChart"), {
    type:"doughnut",
    data:{labels:labels.length ? labels : ["No expenses"],datasets:[{data:values.length ? values : [1],backgroundColor:labels.length ? labels.map(label => categoryColors[label] || "#a6a2b6") : ["#eeedf3"],borderWidth:0,hoverOffset:4}]},
    options:{responsive:true,maintainAspectRatio:false,cutout:"76%",plugins:{legend:{display:false},tooltip:{enabled:labels.length>0}}}
  });

  const monthLabels = [];
  const monthValues = [];
  for (let offset=5; offset>=0; offset--) {
    const date = new Date(today.getFullYear(),today.getMonth()-offset,1);
    const key = monthKey(date);
    monthLabels.push(date.toLocaleDateString("en-IN",{month:"short"}));
    monthValues.push(sum(state.transactions.filter(item => item.type === "expense" && item.date.slice(0,7) === key)));
  }
  if (monthlyChart) monthlyChart.destroy();
  monthlyChart = new Chart(document.getElementById("monthlyChart"), {
    type:"bar",
    data:{labels:monthLabels,datasets:[{label:"Expenses",data:monthValues,backgroundColor:"#8879d8",borderRadius:7,maxBarThickness:34}]},
    options:{responsive:true,maintainAspectRatio:false,plugins:{legend:{display:false}},scales:{x:{grid:{display:false},ticks:{color:"#9996a8",font:{family:"DM Sans"}}},y:{beginAtZero:true,grid:{color:"#f0eef5"},ticks:{color:"#9996a8",callback:value=>`₹${value.toLocaleString("en-IN")}`}}}}
  });
}

function render() {
  renderSummary();
  renderRows();
  renderBudget();
  renderCharts();
}

function openTransaction(item = null) {
  document.getElementById("transactionForm").reset();
  document.getElementById("transactionId").value = item?.id || "";
  document.getElementById("transactionModalTitle").textContent = item ? "Edit transaction" : "Add transaction";
  document.getElementById("transactionName").value = item?.name || "";
  document.getElementById("transactionType").value = item?.type || "expense";
  document.getElementById("transactionAmount").value = item?.amount || "";
  document.getElementById("transactionCategory").value = item?.category || "Food";
  document.getElementById("transactionDate").value = item?.date || dateString(today);
  transactionModal.show();
}

function setPage(section) {
  const valid = ["overview","transactions","analytics","budget","settings"].includes(section) ? section : "overview";
  document.querySelectorAll(".page-section").forEach(page => page.classList.remove("active"));
  document.getElementById(`${valid}Section`).classList.add("active");
  document.querySelectorAll(".nav-item[data-section]").forEach(link => link.classList.toggle("active",link.dataset.section === valid));
  const titles = {overview:["Overview","Here’s what’s happening with your money."],transactions:["Transactions","A clear view of your money activity."],analytics:["Analytics","Understand your spending patterns."],budget:["Budget","Make a plan for your monthly spending."],settings:["Settings","Manage your SpendWise workspace."]};
  document.getElementById("pageTitle").textContent = titles[valid][0];
  document.getElementById("pageSubtitle").textContent = titles[valid][1];
  if (valid === "analytics") setTimeout(() => { if(monthlyChart) monthlyChart.resize(); },50);
  window.scrollTo({top:0,behavior:"smooth"});
}

document.querySelectorAll("[data-section]").forEach(link => link.addEventListener("click",event => {
  const section = link.dataset.section;
  if (!section) return;
  event.preventDefault();
  setPage(section);
  history.replaceState(null,"",`#${section}`);
  const offcanvasElement = document.getElementById("mobileSidebar");
  const instance = bootstrap.Offcanvas.getInstance(offcanvasElement);
  if (instance) instance.hide();
}));

document.querySelectorAll('a[href^="#"]').forEach(link => {
  if (link.dataset.section) return;
  link.addEventListener("click",event => { event.preventDefault(); const section = link.getAttribute("href").slice(1); setPage(section); });
});

["addTransaction","addTransactionAlt","mobileAdd","emptyAdd"].forEach(id => document.getElementById(id).addEventListener("click",() => openTransaction()));
document.getElementById("editBudget").addEventListener("click",() => {document.getElementById("budgetInput").value=state.budget;budgetModal.show();});
document.getElementById("budgetEditAlt").addEventListener("click",() => {document.getElementById("budgetInput").value=state.budget;budgetModal.show();});

document.getElementById("transactionForm").addEventListener("submit",event => {
  event.preventDefault();
  const id = document.getElementById("transactionId").value;
  const item = {id:id || (crypto.randomUUID ? crypto.randomUUID() : String(Date.now())),name:document.getElementById("transactionName").value.trim(),type:document.getElementById("transactionType").value,amount:Number(document.getElementById("transactionAmount").value),category:document.getElementById("transactionCategory").value,date:document.getElementById("transactionDate").value};
  if (!item.name || !Number.isFinite(item.amount) || item.amount <= 0 || !item.date) return;
  if (id) state.transactions = state.transactions.map(existing => existing.id === id ? item : existing);
  else state.transactions.push(item);
  persist(); render(); transactionModal.hide(); showToast(id ? "Transaction updated." : "Transaction added.");
});

document.getElementById("allRows").addEventListener("click",event => {
  const editButton = event.target.closest("[data-edit]");
  const deleteButton = event.target.closest("[data-delete]");
  if (editButton) {
    const item = state.transactions.find(entry => entry.id === editButton.dataset.edit);
    if (item) openTransaction(item);
  }
  if (deleteButton) {
    const id = deleteButton.dataset.delete;
    const item = state.transactions.find(entry => entry.id === id);
    if (item && confirm(`Delete "${item.name}"?`)) {
      state.transactions = state.transactions.filter(entry => entry.id !== id);
      persist(); render(); showToast("Transaction deleted.");
    }
  }
});

["searchInput","typeFilter","categoryFilter"].forEach(id => document.getElementById(id).addEventListener(id === "searchInput" ? "input" : "change",renderRows));

document.getElementById("budgetForm").addEventListener("submit",event => {
  event.preventDefault();
  const value = Number(document.getElementById("budgetInput").value);
  if (!Number.isFinite(value) || value <= 0) return;
  state.budget = value; persist(); renderBudget(); budgetModal.hide(); showToast("Monthly budget updated.");
});

document.getElementById("resetData").addEventListener("click",() => {
  if (confirm("Restore the sample transactions and default budget? Your current local data will be replaced.")) {
    state = sampleData(); persist(); render(); showToast("Sample data restored.");
  }
});

function initialize() {
  document.getElementById("currentMonth").textContent = today.toLocaleDateString("en-IN",{month:"long",year:"numeric"});
  document.getElementById("todayLabel").textContent = today.toLocaleDateString("en-IN",{weekday:"long",day:"numeric",month:"long"}).toUpperCase();
  const categoryFilter = document.getElementById("categoryFilter");
  categories.forEach(category => categoryFilter.add(new Option(category,category)));
  render();
  const initialSection = location.hash.slice(1);
  if (initialSection) setPage(initialSection);
}
initialize();
