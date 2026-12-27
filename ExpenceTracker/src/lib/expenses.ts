export type ExpenseForm = {
  title: string
  amount: number
  date: string
  category: string
}

export const categoryNames = ["food", "transport", "bills", "shopping", "other"] as const

export function expenseCategory(category: string) {
  return categoryNames.find((name) => name === category) ?? "other"
}

export const currency = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" })
