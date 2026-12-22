// 1. SELECT DOM ELEMENTS
const expenseForm = document.getElementById("expense-form");
const formHeading = document.getElementById("form-heading");
const titleInput = document.getElementById("title");
const amountInput = document.getElementById("amount");
const categoryInput = document.getElementById("category");
const dateInput = document.getElementById("date");
const submitBtn = document.getElementById("submit-btn");
const cancelEditBtn = document.getElementById("cancel-edit-btn");

const totalAmountEl = document.getElementById("total-amount");
const categoryTotalsEl = document.getElementById("category-totals");
const searchInput = document.getElementById("search-input");
const filterCategory = document.getElementById("filter-category");
const expenseList = document.getElementById("expense-list");

// 2. LOAD SAVED DATA FROM LOCALSTORAGE
// JSON.parse converts the saved text back into a JavaScript array
let expenses = JSON.parse(localStorage.getItem("student_expenses")) || [];
let editingId = null; // Stores the ID of the expense currently being edited

// Helper: Save current array to localStorage
function saveExpenses() {
  localStorage.setItem("student_expenses", JSON.stringify(expenses));
}

// 3. ADD OR UPDATE EXPENSE
expenseForm.addEventListener("submit", function (event) {
  event.preventDefault(); // Prevent page reload

  const title = titleInput.value.trim();
  const amount = parseFloat(amountInput.value);
  const category = categoryInput.value;
  const date = dateInput.value;

  if (editingId !== null) {
    // UPDATE existing expense
    expenses = expenses.map(function (expense) {
      if (expense.id === editingId) {
        return { id: editingId, title, amount, category, date };
      }
      return expense;
    });
    resetEditState();
  } else {
    // CREATE new expense
    const newExpense = {
      id: Date.now(), // Unique ID using timestamp
      title: title,
      amount: amount,
      category: category,
      date: date
    };
    expenses.push(newExpense);
  }

  saveExpenses();
  expenseForm.reset();
  renderApp();
});

// 4. DELETE EXPENSE
function deleteExpense(id) {
  // Keep every expense whose ID does NOT match the deleted one
  expenses = expenses.filter(function (expense) {
    return expense.id !== id;
  });

  // If the user deleted the item they were editing, reset the form
  if (editingId === id) {
    resetEditState();
    expenseForm.reset();
  }

  saveExpenses();
  renderApp();
}

// 5. START EDITING AN EXPENSE
function startEditExpense(id) {
  const target = expenses.find(function (expense) {
    return expense.id === id;
  });

  if (!target) return;

  // Populate form fields with existing values
  titleInput.value = target.title;
  amountInput.value = target.amount;
  categoryInput.value = target.category;
  dateInput.value = target.date;

  // Switch form into "Edit Mode"
  editingId = id;
  formHeading.textContent = "Edit Expense";
  submitBtn.textContent = "Update Expense";
  cancelEditBtn.classList.remove("hidden");
}

function resetEditState() {
  editingId = null;
  formHeading.textContent = "Add New Expense";
  submitBtn.textContent = "Add Expense";
  cancelEditBtn.classList.add("hidden");
}

cancelEditBtn.addEventListener("click", function () {
  resetEditState();
  expenseForm.reset();
});

// 6. CALCULATE & RENDER TOTALS
function renderTotals() {
  // Overall total using .reduce()
  const total = expenses.reduce(function (sum, expense) {
    return sum + expense.amount;
  }, 0);

  totalAmountEl.textContent = total.toFixed(2);

  // Totals grouped by category
  const totalsByCategory = {};
  expenses.forEach(function (expense) {
    if (!totalsByCategory[expense.category]) {
      totalsByCategory[expense.category] = 0;
    }
    totalsByCategory[expense.category] += expense.amount;
  });

  categoryTotalsEl.innerHTML = "";
  const categories = Object.keys(totalsByCategory);

  if (categories.length === 0) {
    categoryTotalsEl.innerHTML = "<li>No expenses recorded yet.</li>";
    return;
  }

  categories.forEach(function (cat) {
    const li = document.createElement("li");
    li.textContent = `${cat}: $${totalsByCategory[cat].toFixed(2)}`;
    categoryTotalsEl.appendChild(li);
  });
}

// 7. FILTER, SEARCH & RENDER TABLE ROWS
function renderExpenses() {
  const searchTerm = searchInput.value.toLowerCase().trim();
  const selectedCategory = filterCategory.value;

  // Filter by both category dropdown and search input
  const filteredExpenses = expenses.filter(function (expense) {
    const matchesCategory =
      selectedCategory === "All" || expense.category === selectedCategory;
    const matchesSearch =
      expense.title.toLowerCase().includes(searchTerm);

    return matchesCategory && matchesSearch;
  });

  expenseList.innerHTML = "";

  if (filteredExpenses.length === 0) {
    expenseList.innerHTML = `
      <tr>
        <td colspan="5" class="empty-row">No matching expenses found.</td>
      </tr>
    `;
    return;
  }

  filteredExpenses.forEach(function (expense) {
    const row = document.createElement("tr");

    row.innerHTML = `
      <td>${expense.title}</td>
      <td><span class="badge">${expense.category}</span></td>
      <td>${expense.date}</td>
      <td>$${expense.amount.toFixed(2)}</td>
      <td>
        <button class="btn edit-btn" onclick="startEditExpense(${expense.id})">Edit</button>
        <button class="btn delete-btn" onclick="deleteExpense(${expense.id})">Delete</button>
      </td>
    `;

    expenseList.appendChild(row);
  });
}

// Re-render table live when typing in search or changing category filters
searchInput.addEventListener("input", renderExpenses);
filterCategory.addEventListener("change", renderExpenses);

// Master render function
function renderApp() {
  renderTotals();
  renderExpenses();
}

// Initial render on page load
renderApp();
