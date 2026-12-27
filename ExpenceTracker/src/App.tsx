import { useEffect, useRef, useState } from "react"
import { FiActivity, FiCoffee, FiCreditCard, FiFileText, FiGrid, FiEdit2, FiShoppingBag, FiTrash2, FiTruck, FiX } from "react-icons/fi"
import Header from "./components/Header"
import ExpenseImport from "./components/ExpenseImport"
import ExpenseModal from "./components/ExpenseModal"
import SpendingChart from "./components/SpendingChart"
import { skipDuplicateExpenses } from "./lib/expenseCsv"
import { categoryNames, currency, expenseCategory } from "./lib/expenses"
import type { ExpenseForm } from "./lib/expenses"

type Expense = ExpenseForm & { id: string }
type ExpenseState = {
  expenses: Expense[]
  deleted: { expense: Expense; index: number } | null
}

const STORAGE_KEY = "expenseflow-expenses"
const monthFormat = new Intl.DateTimeFormat(undefined, { month: "long", year: "numeric", timeZone: "UTC" })
const dateFormat = new Intl.DateTimeFormat(undefined, { dateStyle: "medium" })
const categories = [
  { name: "food", icon: FiCoffee, color: "#17846c", tint: "#e4f5ed" },
  { name: "transport", icon: FiTruck, color: "#3159a3", tint: "#e9efff" },
  { name: "bills", icon: FiFileText, color: "#7346a1", tint: "#f2eafd" },
  { name: "shopping", icon: FiShoppingBag, color: "#a54f23", tint: "#fff0e4" },
  { name: "other", icon: FiGrid, color: "#506078", tint: "#edf1f6" },
]

function focusUndo(button: HTMLButtonElement | null) {
  button?.focus({ preventScroll: true })
}

function loadExpenses(): Expense[] {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved === null) return []

    const parsed = JSON.parse(saved)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export default function App() {
  const [{ expenses, deleted }, setExpenseState] = useState<ExpenseState>(() => ({
    expenses: loadExpenses(),
    deleted: null,
  }))
  const [editing, setEditing] = useState<Expense | null>(null)
  const editButton = useRef<HTMLButtonElement>(null)
  const expenseHeading = useRef<HTMLHeadingElement>(null)

  const [month, setMonth] = useState("")
  const [categoryFilter, setCategoryFilter] = useState("")

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(expenses))
    } catch (error) {
      console.error("Could not save expenses to localStorage", error)
    }
  }, [expenses])

  function addExpense(values: ExpenseForm) {
    const expense = { ...values, id: crypto.randomUUID() }
    setExpenseState((current) => ({ ...current, expenses: [...current.expenses, expense] }))
  }

  function importExpenses(values: ExpenseForm[]) {
    const imported = values.map((expense) => ({ ...expense, id: crypto.randomUUID() }))
    setExpenseState((current) => ({
      ...current,
      expenses: [...current.expenses, ...imported.filter(skipDuplicateExpenses(current.expenses))],
    }))
    clearFilters()
  }

  function clearFilters() {
    setMonth("")
    setCategoryFilter("")
  }

  function editExpense(id: string, values: ExpenseForm) {
    setExpenseState((current) => ({
      ...current,
      expenses: current.expenses.map((expense) => expense.id === id ? { ...values, id } : expense),
    }))
  }

  function closeEdit() {
    setEditing(null)
    requestAnimationFrame(() => {
      if (editButton.current?.isConnected) editButton.current.focus()
      else expenseHeading.current?.focus()
    })
  }

  function deleteExpense(id: string) {
    setExpenseState((current) => {
      const index = current.expenses.findIndex((expense) => expense.id === id)
      if (index < 0) return current

      return {
        expenses: current.expenses.filter((expense) => expense.id !== id),
        deleted: { expense: current.expenses[index], index },
      }
    })
  }

  function undoDelete() {
    setExpenseState((current) => {
      if (!current.deleted) return current

      const { expense, index } = current.deleted
      return { expenses: current.expenses.toSpliced(index, 0, expense), deleted: null }
    })
    expenseHeading.current?.focus()
  }

  function dismissUndo() {
    setExpenseState((current) => ({ ...current, deleted: null }))
    expenseHeading.current?.focus()
  }

  const months = [...new Set([month, ...expenses.map(({ date }) => date.slice(0, 7))])]
    .filter((value) => /^\d{4}-(0[1-9]|1[0-2])$/.test(value))
    .sort()
    .reverse()
  const visibleExpenses = expenses.filter((expense) =>
    (!month || expense.date.slice(0, 7) === month) &&
    (!categoryFilter || expenseCategory(expense.category) === categoryFilter)
  )
  const total = visibleExpenses.reduce((sum, expense) => sum + expense.amount, 0)
  const categoryTotals = categories.map((category) => ({
    ...category,
    amount: visibleExpenses.reduce((sum, expense) => {
      return expenseCategory(expense.category) === category.name ? sum + expense.amount : sum
    }, 0),
  }))

  return (
    <>
      <Header onAddExpense={addExpense} />

      <main className="mx-auto max-w-6xl px-4 pt-9 pb-12 sm:px-8 sm:pt-13">
        <h1 className="text-4xl font-semibold tracking-[-0.055em] text-slate-950 sm:text-5xl">Spending overview</h1>
        <p className="mt-2 text-sm text-slate-600 sm:text-base">Track your expenses and see where your money goes.</p>

        <div className="mt-6 flex flex-wrap items-start justify-between gap-4">
          <div className="flex flex-wrap items-end gap-2 sm:gap-3">
            <label className="grid gap-1 text-xs font-semibold text-slate-700">
              Month
              <select className="expense-filter" value={month} onChange={(event) => setMonth(event.target.value)}>
                <option value="">All months</option>
                {months.map((value) => (
                  <option key={value} value={value}>{monthFormat.format(new Date(value + "-01T00:00:00Z"))}</option>
                ))}
              </select>
            </label>
            <label className="grid gap-1 text-xs font-semibold text-slate-700">
              Category
              <select className="expense-filter" value={categoryFilter} onChange={(event) => setCategoryFilter(event.target.value)}>
                <option value="">All categories</option>
                {categoryNames.map((name) => (
                  <option key={name} value={name}>{name[0].toUpperCase() + name.slice(1)}</option>
                ))}
              </select>
            </label>
            {(month || categoryFilter) && <button type="button" className="secondary-button" onClick={clearFilters}>Clear filters</button>}
          </div>
          <div className="sm:pt-5"><ExpenseImport expenses={expenses} onImport={importExpenses} /></div>
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-[1.55fr_1fr_1fr]">
          <section className="spending-card rounded-2xl p-5 text-white sm:p-6">
            <FiCreditCard className="metric-icon bg-white/12 text-emerald-100" aria-hidden />
            <h2 className="mt-4 text-sm font-medium text-emerald-100">Total spent</h2>
            <p className="mt-1 text-3xl font-semibold tracking-tight wrap-anywhere tabular-nums sm:text-4xl">{currency.format(total)}</p>
          </section>

          <section className="dashboard-panel p-5 sm:p-6">
            <FiFileText className="metric-icon bg-blue-50 text-blue-700" aria-hidden />
            <h2 className="mt-4 text-sm font-medium text-slate-600">Expenses logged</h2>
            <p className="mt-1 text-3xl font-semibold tracking-tight tabular-nums">{visibleExpenses.length}</p>
          </section>

          <section className="dashboard-panel p-5 sm:p-6">
            <FiActivity className="metric-icon bg-violet-50 text-violet-700" aria-hidden />
            <h2 className="mt-4 text-sm font-medium text-slate-600">Average expense</h2>
            <p className="mt-1 text-3xl font-semibold tracking-tight wrap-anywhere tabular-nums">{visibleExpenses.length ? currency.format(total / visibleExpenses.length) : "—"}</p>
          </section>
        </div>

        <SpendingChart expenses={visibleExpenses} daily={Boolean(month)} />

        <div className="mt-6 grid items-start gap-5 lg:grid-cols-[minmax(0,1.85fr)_minmax(0,1fr)]">
          <section className="dashboard-panel min-w-0">
            <div className="border-b border-slate-100 px-5 py-5 sm:px-6">
              <h2 ref={expenseHeading} tabIndex={-1} className="text-lg font-semibold tracking-tight">Expenses</h2>
            </div>

            {visibleExpenses.length === 0 ? (
              <div className="grid min-h-69 place-content-center justify-items-center px-5 py-10 text-center">
                <div className="grid size-14 place-items-center rounded-2xl bg-emerald-50 text-xl text-emerald-800">
                  <FiFileText aria-hidden />
                </div>
                <h3 className="mt-4 font-semibold">{expenses.length ? "No matching expenses" : "No expenses yet"}</h3>
                <p className="mt-1 max-w-64 text-sm leading-relaxed text-slate-600">{expenses.length ? "Clear filters to see all your expenses." : "Add an expense, import a CSV, or try the sample data."}</p>
              </div>
            ) : (
              <ul className="divide-y divide-slate-100">
                {visibleExpenses.map((expense) => {
                  const category = categories.find(({ name }) => name === expense.category) ?? categories[4]
                  const date = new Date(expense.date + "T00:00:00")
                  return (
                    <li key={expense.id} className="flex items-center gap-2 px-4 py-4 sm:gap-3 sm:px-6">
                      <span className="grid size-10 shrink-0 place-items-center rounded-xl" style={{ color: category.color, backgroundColor: category.tint }}>
                        <category.icon aria-hidden />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="font-medium wrap-anywhere">{expense.title}</p>
                        <p className="mt-0.5 text-xs text-slate-600">
                          <span className="capitalize">{expense.category}</span>
                          {" · "}
                          <time dateTime={expense.date}>{Number.isNaN(date.getTime()) ? expense.date : dateFormat.format(date)}</time>
                        </p>
                      </div>
                      <span className="max-w-[35%] text-right text-sm font-semibold wrap-anywhere tabular-nums">{currency.format(expense.amount)}</span>
                      <div className="flex shrink-0 items-center">
                        <button
                          type="button"
                          aria-label={"Edit " + expense.title}
                          title="Edit expense"
                          onClick={(event) => {
                            editButton.current = event.currentTarget
                            setEditing(expense)
                          }}
                          className="grid size-9 place-items-center rounded-lg text-slate-500 transition-colors hover:bg-emerald-50 hover:text-emerald-800"
                        >
                          <FiEdit2 aria-hidden />
                        </button>
                        <button
                          type="button"
                          aria-label={"Delete " + expense.title}
                          title="Delete expense"
                          onClick={() => deleteExpense(expense.id)}
                          className="grid size-9 place-items-center rounded-lg text-slate-500 transition-colors hover:bg-red-50 hover:text-red-700"
                        >
                          <FiTrash2 aria-hidden />
                        </button>
                      </div>
                    </li>
                  )
                })}
              </ul>
            )}
          </section>

          <section className="dashboard-panel px-5 py-5 sm:px-6">
            <h2 className="text-lg font-semibold tracking-tight">Spending by category</h2>
            <ul className="mt-5 space-y-4">
              {categoryTotals.map(({ name, icon: Icon, color, tint, amount }) => (
                <li key={name}>
                  <div className="flex items-center gap-2.5 text-sm">
                    <span className="grid size-8 shrink-0 place-items-center rounded-lg" style={{ color, backgroundColor: tint }}>
                      <Icon aria-hidden />
                    </span>
                    <span className="flex-1 font-medium capitalize">{name}</span>
                    <span className="min-w-0 text-right font-semibold wrap-anywhere tabular-nums">{currency.format(amount)}</span>
                  </div>
                  <div aria-hidden className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-100">
                    <div className="h-full rounded-full" style={{ backgroundColor: color, width: (total ? amount / total * 100 : 0) + "%" }} />
                  </div>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </main>

      {editing && (
        <ExpenseModal
          open
          initialExpense={editing}
          onSave={(values) => editExpense(editing.id, values)}
          onOpenChange={(open) => { if (!open) closeEdit() }}
        />
      )}

      <div aria-live="polite" className="sr-only">
        {deleted ? deleted.expense.title + " deleted. Undo is available." : ""}
      </div>
      {deleted && (
        <div className="dashboard-panel fixed inset-x-4 bottom-4 z-30 flex items-center gap-3 p-3 sm:right-6 sm:bottom-6 sm:left-auto sm:max-w-md">
          <p className="min-w-0 flex-1 text-sm wrap-anywhere">
            <strong>{deleted.expense.title}</strong> deleted
          </p>
          <button
            key={deleted.expense.id}
            ref={focusUndo}
            type="button"
            className="secondary-button"
            onClick={undoDelete}
          >
            Undo
          </button>
          <button type="button" aria-label="Dismiss undo" className="grid size-9 shrink-0 place-items-center rounded-lg text-slate-600 hover:bg-slate-100" onClick={dismissUndo}>
            <FiX aria-hidden />
          </button>
        </div>
      )}
    </>
  )
}
