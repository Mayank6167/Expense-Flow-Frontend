import { useRef, useState } from "react"
import { FiUpload } from "react-icons/fi"
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/shared/ui/dialog"
import { readExpenseCsv, sampleCsv, skipDuplicateExpenses } from "@/lib/expenseCsv"
import { categoryNames, currency } from "@/lib/expenses"
import type { ExpenseForm } from "@/lib/expenses"

type ImportProps = {
  expenses: ExpenseForm[]
  onImport: (expenses: ExpenseForm[]) => void
}

export default function ExpenseImport({ expenses, onImport }: ImportProps) {
  const fileInput = useRef<HTMLInputElement>(null)
  const opener = useRef<HTMLButtonElement>(null)
  const [preview, setPreview] = useState<{ name: string; rows: ReturnType<typeof readExpenseCsv> } | null>(null)
  const [error, setError] = useState("")
  const [notice, setNotice] = useState("")
  const [reading, setReading] = useState(false)
  const isNew = skipDuplicateExpenses(expenses)
  const rows = preview?.rows.map((record) => ({
    ...record,
    duplicate: record.expense ? !isNew(record.expense) : false,
  })) ?? []
  const ready = rows.flatMap(({ expense, duplicate }) => expense && !duplicate ? [expense] : [])
  const duplicateCount = rows.filter(({ duplicate }) => duplicate).length
  const invalidCount = rows.length - ready.length - duplicateCount

  function openPreview(name: string, csv: string) {
    const rows = readExpenseCsv(csv)
    if (rows.length > 2000) throw new Error("Split the CSV into files of 2,000 expense rows or fewer.")
    setPreview({ name, rows })
  }

  async function loadFile(file: File) {
    setError("")
    setNotice("")
    setReading(true)
    try {
      if (file.size > 2 * 1024 * 1024) throw new Error("Choose a CSV file smaller than 2 MB.")
      openPreview(file.name, await file.text())
    } catch (error) {
      setError(error instanceof Error ? error.message : "The CSV could not be read.")
    } finally {
      setReading(false)
    }
  }

  return (
    <div className="min-w-0">
      <div className="flex flex-wrap items-center gap-2">
        <input
          ref={fileInput}
          type="file"
          accept=".csv,text/csv"
          hidden
          onChange={(event) => {
            const file = event.currentTarget.files?.[0]
            event.currentTarget.value = ""
            if (file) void loadFile(file)
          }}
        />
        <button
          type="button"
          className="secondary-button"
          aria-disabled={reading}
          onClick={(event) => {
            if (reading) return
            opener.current = event.currentTarget
            fileInput.current?.click()
          }}
        >
          <FiUpload aria-hidden />
          {reading ? "Reading CSV…" : "Import CSV"}
        </button>
        <button
          type="button"
          className="secondary-button"
          aria-disabled={reading}
          onClick={(event) => {
            if (reading) return
            opener.current = event.currentTarget
            setError("")
            setNotice("")
            openPreview("Sample expenses", sampleCsv)
          }}
        >
          Try sample data
        </button>
      </div>
      {error && <p role="alert" className="mt-2 text-sm text-red-700">{error}</p>}
      {notice && <p role="status" className="mt-2 text-sm text-emerald-800">{notice}</p>}

      <Dialog open={preview !== null} onOpenChange={(open) => { if (!open) setPreview(null) }}>
        <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto rounded-2xl p-5 sm:max-w-2xl sm:p-6" finalFocus={opener}>
          <DialogHeader className="pr-8">
            <DialogTitle className="text-xl font-semibold tracking-tight">Preview import</DialogTitle>
            <DialogDescription className="wrap-anywhere">{preview?.name}. Confirm to save the ready expenses.</DialogDescription>
          </DialogHeader>
          <p className="text-sm text-slate-700">
            <strong>{ready.length} ready</strong> · {duplicateCount} {duplicateCount === 1 ? "duplicate" : "duplicates"} · {invalidCount} invalid
          </p>
          <div className="overflow-x-auto rounded-xl border border-slate-200" tabIndex={0} role="region" aria-label="CSV rows">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-slate-700">
                <tr>
                  <th scope="col" className="px-3 py-2">Row</th>
                  <th scope="col" className="px-3 py-2">Expense</th>
                  <th scope="col" className="px-3 py-2 text-right">Amount</th>
                  <th scope="col" className="px-3 py-2">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {rows.map(({ row, title, expense, duplicate, error }) => (
                  <tr key={row}>
                    <td className="px-3 py-2 text-slate-600">{row}</td>
                    <td className="px-3 py-2 wrap-anywhere">
                      {title || "Untitled"}
                      {expense && <div className="text-xs text-slate-600 capitalize">{expense.date} · {expense.category}</div>}
                    </td>
                    <td className="px-3 py-2 text-right tabular-nums">{expense ? currency.format(expense.amount) : "—"}</td>
                    <td className="px-3 py-2">
                      {error ? (
                        <><span className="font-medium text-red-700">Invalid</span><p className="text-xs text-slate-600">{error}</p></>
                      ) : duplicate ? (
                        <span className="font-medium text-amber-800">Duplicate</span>
                      ) : (
                        <span className="font-medium text-emerald-800">Ready</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-xs leading-relaxed text-slate-600">
            CSV columns: title, amount, date (YYYY-MM-DD), and category ({categoryNames.join(", ")}).
            Rows with the same title, amount, date, and category are treated as duplicates.
          </p>
          <div className="flex flex-wrap justify-end gap-2">
            <DialogClose className="secondary-button">Cancel</DialogClose>
            <button
              type="button"
              className="expense-button disabled:cursor-not-allowed disabled:opacity-50"
              disabled={!ready.length}
              onClick={() => {
                onImport(ready)
                setNotice(ready.length + (ready.length === 1 ? " expense imported." : " expenses imported."))
                setPreview(null)
              }}
            >
              Import {ready.length} {ready.length === 1 ? "expense" : "expenses"}
            </button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
