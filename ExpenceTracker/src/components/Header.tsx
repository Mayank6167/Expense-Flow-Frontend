import { useState } from "react"
import { FiPlus, FiTrendingUp } from "react-icons/fi"
import ExpenseModal from "./ExpenseModal"
import type { ExpenseForm } from "@/lib/expenses"

type HeaderProps = {
  onAddExpense: (expense: ExpenseForm) => void
}

export default function Header({ onAddExpense }: HeaderProps) {
  const [isModalOpen, setisModalOpen] = useState(false)

  return (
    <header className="border-b border-slate-200/80 bg-white">
      <div className="mx-auto flex min-h-18 max-w-6xl items-center justify-between gap-3 px-4 sm:px-8">
        <div className="flex items-center gap-2.5 text-lg font-bold tracking-tight text-slate-950">
          <span className="grid size-9 place-items-center rounded-xl bg-emerald-900 text-white">
            <FiTrendingUp aria-hidden />
          </span>
          ExpenseFlow
        </div>

        <button type="button" className="expense-button" onClick={() => setisModalOpen(true)}>
          <FiPlus aria-hidden />
          Add expense
        </button>
      </div>

      <ExpenseModal
        open={isModalOpen}
        onOpenChange={setisModalOpen}
        onSave={onAddExpense}
      />
    </header>
  )
}

