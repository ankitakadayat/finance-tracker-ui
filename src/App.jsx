import { useState } from 'react'

function App() {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [transactions, setTransactions] = useState([])
    const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("");
    const [monthlyTotal, setMonthlyTotal] = useState(null);
      const [budgets, setBudgets] = useState([]);
    const addTransaction = async (e) => {
    e.preventDefault();
    await fetch("http://localhost:8080/api/transactions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: "Basic " + btoa(username + ":" + password),
      },
      body: JSON.stringify({
        description,
        amount: Number(amount),
        category,
        type: "EXPENSE",
        status: "COMPLETED",
        date: new Date().toISOString().slice(0, 10),
        transactionDate: new Date().toISOString().slice(0, 19),
        accountNumber: "WEB-1",
        referenceId: "REF-" + Date.now(),
      }),
    });
    setDescription("");
    setAmount("");
    setCategory("");
  };
    const deleteTransaction = async (id) => {
    await fetch("http://localhost:8080/api/transactions/" + id, {
      method: "DELETE",
      headers: { Authorization: "Basic " + btoa(username + ":" + password) },
    });
    setTransactions(transactions.filter((t) => t.id !== id));
  };
    const loadMonthlyTotal = async () => {
    const now = new Date();
    const res = await fetch(
      "http://localhost:8080/api/transactions/monthly-total?year=" +
        now.getFullYear() +
        "&month=" +
        (now.getMonth() + 1),
      { headers: { Authorization: "Basic " + btoa(username + ":" + password) } }
    );
    setMonthlyTotal(await res.json());
  };
    const loadBudgets = async () => {
    const now = new Date();
    const res = await fetch(
      "http://localhost:8080/api/budgets/summary?year=" +
        now.getFullYear() +
        "&month=" +
        (now.getMonth() + 1),
      { headers: { Authorization: "Basic " + btoa(username + ":" + password) } }
    );
    setBudgets(await res.json());
  };
  const [message, setMessage] = useState('')

  const login = async (e) => {
    e.preventDefault()
    const res = await fetch('http://localhost:8080/api/transactions', {
      headers: { Authorization: 'Basic ' + btoa(username + ':' + password) },
    })
    if (res.ok) {
      setTransactions(await res.json())
      setMessage('Logged in')
    } else {
      setMessage('Wrong username or password')
    }
  }

  return (
    <div style={{ padding: 20 }}>
      <h1>Finance Tracker</h1>
      <form onSubmit={login}>
        <input placeholder="Username" value={username} onChange={(e) => setUsername(e.target.value)} />
        <input placeholder="Password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
        <button type="submit">Log in</button>
      </form>
      <p>{message}</p>
            <button onClick={loadMonthlyTotal}>Show this month's total</button>
      {monthlyTotal !== null && <p>Spent this month: ${monthlyTotal}</p>}
            <button onClick={loadBudgets}>Show budgets</button>
      <ul>
        {budgets.map((b) => (
          <li key={b.category}>
            {b.category}: limit ${b.limit}, spent ${b.spent}, left ${b.remaining}
          </li>
        ))}
      </ul>
      <ul>
              <form onSubmit={addTransaction}>
        <input placeholder="Description" value={description}
               onChange={(e) => setDescription(e.target.value)} />
        <input placeholder="Amount" value={amount}
               onChange={(e) => setAmount(e.target.value)} />
        <input placeholder="Category" value={category}
               onChange={(e) => setCategory(e.target.value)} />
        <button type="submit">Add</button>
      </form>
        {transactions.map((t) => (
          <li key={t.id}>{t.description}: ${t.amount} ({t.category}) <button onClick={() => deleteTransaction(t.id)}>Delete</button></li>
        ))}
      </ul>
    </div>
  )
}

export default App