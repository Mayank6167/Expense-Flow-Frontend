import { categoryNames } from "./expenses"
import type { ExpenseForm } from "./expenses"

export const sampleCsv = `title,amount,date,category
"Groceries, weekly shop",42.80,2026-01-05,food
Train fare,12.50,2026-01-06,transport
Electricity,65.00,2026-01-12,bills
Coffee,4.50,2026-02-01,food
Running shoes,79.90,2026-02-03,shopping
Lunch,13.75,2026-02-04,food`

type CsvRow = { row: number; title: string } & (
  | { expense: ExpenseForm; error?: never }
  | { expense?: never; error: string }
)

function parseCsv(text: string) {
  const records: string[][] = []
  const source = text.replace(/^\uFEFF/, "")
  // Read one field and its delimiter at a time, allowing line breaks inside quotes.
  const field = /(?:[ \t]*"((?:[^"]|"")*)"[ \t]*|([^",\r\n]*))(,|\r\n|\n|\r|$)/y
  let record: string[] = []
  let offset = 0

  while (offset < source.length) {
    field.lastIndex = offset
    const match = field.exec(source)
    if (!match) {
      const line = source.slice(0, offset).split(/\r\n|\n|\r/).length
      throw new Error("Check line " + line + " for an unclosed quote or an unexpected character after a quoted field.")
    }

    const [, quoted, plain, delimiter] = match
    record.push((quoted === undefined ? plain : quoted.replaceAll('""', '"')).trim())
    offset = field.lastIndex

    if (delimiter !== ",") {
      records.push(record)
      record = []
    }
  }

  if (record.length) records.push([...record, ""])
  return records
}

export function readExpenseCsv(text: string): CsvRow[] {
  const records = parseCsv(text)
  const headerIndex = records.findIndex((record) => record.some(Boolean))
  const header = records[headerIndex]?.map((column) => column.toLowerCase()) ?? []
  const required = ["title", "amount", "date", "category"]
  if (required.some((name) => header.indexOf(name) === -1 || header.indexOf(name) !== header.lastIndexOf(name))) {
    throw new Error("Include one column each for title, amount, date, and category.")
  }

  const [titleIndex, amountIndex, dateIndex, categoryIndex] = required.map((name) => header.indexOf(name))
  const rows: CsvRow[] = []

  for (let index = headerIndex + 1; index < records.length; index++) {
    const record = records[index]
    if (!record.some(Boolean)) continue

    const title = record[titleIndex] ?? ""
    const rawAmount = record[amountIndex] ?? ""
    const amount = Number(rawAmount.replace(/^\$/, "").replaceAll(",", ""))
    const date = record[dateIndex] ?? ""
    const category = record[categoryIndex]?.toLowerCase() ?? ""
    const timestamp = new Date(date + "T00:00:00Z")
    const errors: string[] = []

    if (record.length !== header.length) errors.push("Column count differs from the header")
    if (!title) errors.push("Title is required")
    if (!/^\$?(?:\d+|\d{1,3}(?:,\d{3})+)?(?:\.\d{1,2})?$/.test(rawAmount) || !(amount > 0) || !Number.isSafeInteger(Math.round(amount * 100))) {
      errors.push("Enter a positive amount with up to two decimal places")
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(timestamp.getTime()) || timestamp.toISOString().slice(0, 10) !== date) {
      errors.push("Use a valid date in YYYY-MM-DD format")
    }
    if (!categoryNames.some((name) => name === category)) errors.push("Choose a supported category")

    const row = index + 1
    if (errors.length) rows.push({ row, title, error: errors.join(". ") })
    else rows.push({ row, title, expense: { title, amount, date, category } })
  }

  if (!rows.length) throw new Error("The CSV has a header but no expense rows.")
  return rows
}

function expenseKey(expense: ExpenseForm) {
  return JSON.stringify([
    expense.title.trim().toLowerCase(),
    expense.amount,
    expense.date,
    expense.category.trim().toLowerCase(),
  ])
}

export function skipDuplicateExpenses(existing: ExpenseForm[]) {
  const seen = new Set(existing.map(expenseKey))
  return (expense: ExpenseForm) => {
    const key = expenseKey(expense)
    if (seen.has(key)) return false
    seen.add(key)
    return true
  }
}
