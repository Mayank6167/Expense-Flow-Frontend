import { currency } from "@/lib/expenses"
import type { ExpenseForm } from "@/lib/expenses"

const dayFormat = new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric", timeZone: "UTC" })
const monthFormat = new Intl.DateTimeFormat(undefined, { month: "short", year: "numeric", timeZone: "UTC" })

type SpendingChartProps = {
  expenses: ExpenseForm[]
  daily: boolean
}

export default function SpendingChart({ expenses, daily }: SpendingChartProps) {
  const totals = new Map<string, number>()

  for (const { date, amount } of expenses) {
    const period = daily ? date : date.slice(0, 7)
    totals.set(period, (totals.get(period) ?? 0) + amount)
  }

  const periods = [...totals.keys()].sort()
  const peak = Math.max(0, ...totals.values())

  return (
    <section className="dashboard-panel mt-6 min-w-0 p-5 sm:p-6" aria-labelledby="spending-chart-title">
      <h2 id="spending-chart-title" className="text-lg font-semibold tracking-tight">
        {daily ? "Daily spending" : "Monthly spending"}
      </h2>

      {periods.length === 0 ? (
        <p className="mt-4 grid min-h-32 place-items-center rounded-xl bg-slate-50 px-4 text-center text-sm text-slate-600">
          No expenses to chart for this view.
        </p>
      ) : (
        <div
          className="mt-4 overflow-x-auto rounded-xl bg-slate-50 px-3 pt-3 pb-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 sm:px-5"
          role="region"
          aria-label={daily ? "Daily spending chart" : "Monthly spending chart"}
          tabIndex={0}
        >
          <ul className="flex w-max min-w-full gap-3" role="list">
            {periods.map((period) => {
              const amount = totals.get(period) ?? 0
              const date = new Date(period + (daily ? "T00:00:00Z" : "-01T00:00:00Z"))
              const label = Number.isNaN(date.getTime()) ? period : (daily ? dayFormat : monthFormat).format(date)

              return (
                <li key={period} className="flex min-w-24 flex-1 flex-col items-stretch text-center text-xs tabular-nums">
                  <span className="font-semibold text-slate-900">{currency.format(amount)}</span>
                  <div className="mt-2 flex h-28 items-end justify-center border-b border-slate-300" aria-hidden>
                    <div
                      className="w-1/2 max-w-22 rounded-t-md bg-emerald-700"
                      style={{ height: (peak ? amount / peak * 100 : 0) + "%" }}
                    />
                  </div>
                  <span className="mt-2 text-slate-600">{label}</span>
                </li>
              )
            })}
          </ul>
        </div>
      )}
    </section>
  )
}
