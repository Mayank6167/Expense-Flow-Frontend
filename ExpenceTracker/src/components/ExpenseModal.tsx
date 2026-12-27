import { useId } from "react"
import { useForm } from "react-hook-form"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/shared/ui/dialog"

import { categoryNames } from "@/lib/expenses"
import type { ExpenseForm } from "@/lib/expenses"

type ExpenseModalProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSave: (expense: ExpenseForm) => void
  initialExpense?: ExpenseForm
}

const fieldClass =
  "w-full min-w-0 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-950 focus:border-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-700/20"

export default function ExpenseModal({
  open,
  onOpenChange,
  onSave,
  initialExpense,
}: ExpenseModalProps) {
  const fieldId = useId()
  const editing = initialExpense !== undefined
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ExpenseForm>({
    defaultValues: initialExpense ?? { title: "", date: "", category: "" },
  })

  function onSubmit(expense: ExpenseForm) {
    onSave({ ...expense, title: expense.title.trim() })
    reset()
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="rounded-2xl p-5 sm:max-w-md sm:p-6">
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold tracking-tight">{editing ? "Edit expense" : "Add expense"}</DialogTitle>
          <DialogDescription>
            {editing ? "Update the details of this expense." : "Enter the details of your expense."}
          </DialogDescription>
        </DialogHeader>

        <form noValidate onSubmit={handleSubmit(onSubmit)}>
          <div className="flex flex-col gap-1.5">
            <label htmlFor={fieldId + "-title"} className="text-sm font-medium">
              Title
            </label>
            <input
              id={fieldId + "-title"}
              className={fieldClass}
              placeholder="Coffee, groceries, etc."
              {...register("title", {
                validate: (value) =>
                  value.trim().length > 0 || "Title is required",
              })}
            />
            {errors.title && (
              <p role="alert" className="text-sm text-red-600">
                {errors.title.message}
              </p>
            )}
          </div>

          <div className="mt-4 grid gap-4 min-[380px]:grid-cols-2">
            <div className="flex min-w-0 flex-1 flex-col gap-1.5">
              <label htmlFor={fieldId + "-amount"} className="text-sm font-medium">
                Amount ($)
              </label>
              <input
                id={fieldId + "-amount"}
                type="number"
                min="0.01"
                step="0.01"
                placeholder="0.00"
                className={fieldClass}
                {...register("amount", {
                  valueAsNumber: true,
                  validate: (value) =>
                    (Number.isFinite(value) && value >= 0.01) ||
                    "Enter an amount of at least $0.01",
                })}
              />
              {errors.amount && (
                <p role="alert" className="text-sm text-red-600">
                  {errors.amount.message}
                </p>
              )}
            </div>

            <div className="flex min-w-0 flex-1 flex-col gap-1.5">
              <label htmlFor={fieldId + "-date"} className="text-sm font-medium">
                Date
              </label>
              <input
                id={fieldId + "-date"}
                type="date"
                className={fieldClass}
                {...register("date", { required: "Date is required" })}
              />
              {errors.date && (
                <p role="alert" className="text-sm text-red-600">
                  {errors.date.message}
                </p>
              )}
            </div>
          </div>

          <div className="mt-4 flex flex-col gap-1.5">
            <label htmlFor={fieldId + "-category"} className="text-sm font-medium">
              Category
            </label>
            <select
              id={fieldId + "-category"}
              className={fieldClass}
              {...register("category", { required: "Category is required" })}
            >
              <option value="" disabled>Choose a category</option>
              {categoryNames.map((category) => (
                <option key={category} value={category}>
                  {category[0].toUpperCase() + category.slice(1)}
                </option>
              ))}
            </select>
            {errors.category && (
              <p role="alert" className="text-sm text-red-600">
                {errors.category.message}
              </p>
            )}
          </div>

          <button
            type="submit"
            className="expense-button mt-6 w-full"
          >
            {editing ? "Save changes" : "Add expense"}
          </button>
        </form>
      </DialogContent>
    </Dialog>
  )
}
