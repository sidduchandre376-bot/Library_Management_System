# Stacks – Digital Library Management System

A lightweight, front-end library management system built with plain **HTML, CSS and JavaScript**. No server, build step or dependencies required. Data is saved in your browser's `localStorage`.

## Features
- **Dashboard** – totals for titles, shelf copies, members, loans and overdue books, plus a list of loans due within 3 days
- **Books** – add, edit, delete, search by title/author/ISBN, filter by category, live availability
- **Members** – add, edit, delete, search, see how many books each member holds
- **Loans** – issue books (14-day default due date), return them, filter by active / overdue / returned
- Validation: cannot issue a book with no copies left, delete a book or member with active loans, or reduce copies below the number on loan
- Responsive layout, keyboard-accessible, automatic dark mode

## Project structure
```
digital-library/
├── index.html   # page structure
├── style.css    # styling
├── script.js    # application logic
└── README.md
```

## Run locally
Open `index.html` in any modern browser.

## Publish on GitHub Pages
1. Create a new repository on GitHub (e.g. `digital-library`).
2. Upload these four files to the repository root, or from a terminal:
   ```bash
   git init
   git add .
   git commit -m "Add Digital Library Management System"
   git branch -M main
   git remote add origin https://github.com/<your-username>/digital-library.git
   git push -u origin main
   ```
3. In the repository go to **Settings → Pages**.
4. Under **Build and deployment**, choose **Deploy from a branch**, select `main` and `/ (root)`, then **Save**.
5. After a minute your site is live at `https://<your-username>.github.io/digital-library/`.

## Notes and limitations
- Data lives only in the browser it was entered in. Clearing site data erases it.
- To share data across devices, connect the app to a backend (e.g. Firebase or a Node.js + database API).
- There is no login; add authentication before using it with real member data.

## License
MIT – free to use and modify.
