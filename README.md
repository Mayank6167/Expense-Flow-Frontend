# ExpenseFlow

**[Live Demo](https://tracksexpense.netlify.app/)**

## About

ExpenseFlow helps you answer a simple question: where did my money go this month? Log a purchase as it happens, or import a spreadsheet when you have a batch of expenses to catch up on. Then narrow the dashboard to a month or category to see what adds up.

The app runs in your browser, and your expenses are saved in that browser's local storage. You can open the demo without signing in.

## Try it out

1. Open the live demo and click **Try sample data**. Review the six expenses in the preview and confirm the import.
2. Choose **February 2026** and **Food**. You'll see two purchases totaling **$18.25**, with a bar for each day you spent money.
3. Try editing one of the amounts. The total and chart update as soon as you save. If you delete a purchase by mistake, click **Undo** to bring it back.

## Run it locally

You'll need Node.js 20.19 or later on the 20.x line, or Node.js 22.12 or newer.

```bash
git clone https://github.com/Mayank6167/Expense-Flow-Frontend.git
cd Expense-Flow-Frontend/ExpenceTracker
npm ci
npm run dev
```

Open the address Vite prints in the terminal. Run `npm run lint` to check the code, or `npm run build` and `npm run preview` to try a production build locally.

## Import your own expenses

Save your spreadsheet as a CSV with these four columns:

```csv
title,amount,date,category
"Groceries, weekly shop",42.80,2026-01-05,food
Train fare,12.50,2026-01-06,transport
```

Use dates in `YYYY-MM-DD` format and positive USD amounts with up to two decimal places. The available categories are `food`, `transport`, `bills`, `shopping`, and `other`.

The preview shows which rows are ready to save and flags rows with errors or duplicates. A row counts as a duplicate when its title, amount, date, and category match another expense. Title and category are compared without regard to case or surrounding spaces.

## Built with

The app uses React, TypeScript, and Vite, with Tailwind CSS for styling, shadcn/ui dialogs built on Base UI, and React Hook Form for validation. The chart, totals, and expense list all use the same filtered data, so they stay in sync when you change a filter or edit an expense.
