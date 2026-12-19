// Get HTML elements
const form = document.getElementById("transaction-form");

const descriptionInput = document.getElementById("description");
const amountInput = document.getElementById("amount");
const categoryInput = document.getElementById("category");
const typeInput = document.getElementById("type");

const balanceDisplay = document.getElementById("balance");
const incomeDisplay = document.getElementById("income");
const expenseDisplay = document.getElementById("expense");

const transactionList = document.getElementById("transaction-list");


// Load saved transactions from Local Storage
let transactions = [];

try {
    const savedTransactions = JSON.parse(
        localStorage.getItem("transactions")
    );

    if (Array.isArray(savedTransactions)) {
        transactions = savedTransactions;
    }
} catch (error) {
    transactions = [];
}


// Format amounts into Indian Rupees
function formatMoney(amount) {
    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR"
    }).format(amount);
}


// Save transactions
function saveTransactions() {
    localStorage.setItem(
        "transactions",
        JSON.stringify(transactions)
    );
}


// Calculate and update dashboard
function updateDashboard() {

    let totalIncome = 0;
    let totalExpense = 0;

    for (let transaction of transactions) {

        if (transaction.type === "income") {
            totalIncome += transaction.amount;
        } else if (transaction.type === "expense") {
            totalExpense += transaction.amount;
        }
    }

    let totalBalance = totalIncome - totalExpense;

    balanceDisplay.textContent = formatMoney(totalBalance);
    incomeDisplay.textContent = formatMoney(totalIncome);
    expenseDisplay.textContent = formatMoney(totalExpense);

}


// Display transaction history
function displayTransactions() {

    transactionList.replaceChildren();

    if (transactions.length === 0) {

        const message = document.createElement("p");
        message.className = "empty-message";
        message.textContent =
            "No transactions yet. Add your first transaction!";

        transactionList.appendChild(message);

        return;
    }

    for (let transaction of transactions) {

        // Main transaction container
        const item = document.createElement("div");
        item.className = "transaction";

        // Transaction information
        const info = document.createElement("div");
        info.className = "transaction-info";

        const title = document.createElement("h3");
        title.textContent = transaction.description;

        const details = document.createElement("p");
        details.textContent =
            transaction.category + " • " + transaction.date;

        info.appendChild(title);
        info.appendChild(details);

        // Amount and delete button
        const right = document.createElement("div");
        right.className = "transaction-right";

        const amount = document.createElement("span");
        amount.className = "transaction-amount";

        if (transaction.type === "income") {
            amount.textContent = "+ " + formatMoney(transaction.amount);
            amount.classList.add("income-text");
        } else {
            amount.textContent = "- " + formatMoney(transaction.amount);
            amount.classList.add("expense-text");
        }

        // Delete button
        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";
        deleteButton.className = "delete-btn";

        deleteButton.addEventListener("click", function () {
            deleteTransaction(transaction.id);
        });

        right.appendChild(amount);
        right.appendChild(deleteButton);

        item.appendChild(info);
        item.appendChild(right);

        transactionList.appendChild(item);
    }
}


// Add a new transaction
form.addEventListener("submit", function (event) {

    event.preventDefault();

    const description = descriptionInput.value.trim();
    const amount = Number(amountInput.value);
    const category = categoryInput.value;
    const type = typeInput.value;

    if (
        description === "" ||
        !Number.isFinite(amount) ||
        amount <= 0
    ) {
        alert("Please enter a valid description and amount.");
        return;
    }

    // Create transaction object
    const newTransaction = {
        id: Date.now().toString() + Math.random().toString(36).slice(2),
        description: description,
        amount: amount,
        category: category,
        type: type,
        date: new Date().toLocaleDateString("en-IN")
    };

    // Add transaction to array
    transactions.unshift(newTransaction);

    // Save and update the application
    saveTransactions();
    updateDashboard();
    displayTransactions();

    // Clear the form
    form.reset();

});


// Delete a transaction
function deleteTransaction(id) {

    transactions = transactions.filter(function (transaction) {
        return transaction.id !== id;
    });

    saveTransactions();
    updateDashboard();
    displayTransactions();

}


// Display saved information when page opens
updateDashboard();
displayTransactions();