# ExpenseFlow

**[Live Demo](https://tracksexpense.netlify.app/)**

ExpenseFlow is a frontend expense tracker built with React and TypeScript. Add purchases by hand or import a CSV, then filter by month and category to see how your spending changes over time.

## Try it in a minute

1. Start the app using the commands below.
2. Select **Try sample data**, review the six sample expenses, and confirm the import. The dashboard should show **$218.45** across January and February 2026.
3. Select **February 2026** and **Food**. The chart switches to daily spending and the total drops to **$18.25**.
4. Edit or delete an expense and watch the chart update. Select **Undo** to restore the most recently deleted expense.

## Run locally

Use Node.js 20.19+ on the 20.x release line, or Node.js 22.12 or newer.

```bash
git clone https://github.com/Mayank6167/Expense-Flow-Frontend.git
cd Expense-Flow-Frontend/ExpenceTracker
npm ci
npm run dev
```

Open the URL printed by Vite. From the same directory, run `npm run build` to create a production build, `npm run preview` to serve it locally, or `npm run lint` to check the source.

## CSV import

Use a comma-separated file with `title`, `amount`, `date`, and `category` headers. Dates use `YYYY-MM-DD`, and amounts are positive USD values with up to two decimal places. Categories are `food`, `transport`, `bills`, `shopping`, and `other`.

```csv
title,amount,date,category
"Groceries, weekly shop",42.80,2026-01-05,food
Train fare,12.50,2026-01-06,transport
```

The preview marks each row as ready, duplicate, or invalid. Confirming saves ready rows only. A duplicate matches an existing expense or an earlier valid row on title, amount, date, and category. Title and category matching ignore case and surrounding whitespace.

## How it works

- React and TypeScript manage expenses and filters. The expense list, summary cards, chart, and category breakdown all use the same filtered data.
- React Hook Form handles validation for the shared add and edit form. Tailwind CSS styles the dashboard and Base UI provides the dialogs.
- The app parses CSVs in the browser and saves expenses in local storage. Saved expenses survive a reload in the same browser. The Undo action is available during the current page session.
