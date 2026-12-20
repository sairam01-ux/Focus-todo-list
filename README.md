# Focus To-Do List

A clean, fast, professional to-do list built with plain HTML, CSS, and JavaScript. No framework, no npm install, no build step, and no database. It runs instantly in any modern browser and saves your tasks in the browser itself.

---

## Quick start

### Option 1: Easiest

1. Open the folder.
2. Double-click `index.html`.
3. It opens in your browser and works immediately.

### Option 2: Local server (recommended for a portfolio demo)

1. Open a terminal in this folder.
2. Run:

   ```bash
   py serve.py
   ```

   If `py` does not work, try:

   ```bash
   python serve.py
   ```

3. Open this address in your browser:

   ```text
   http://127.0.0.1:5173
   ```

4. Press `Ctrl + C` in the terminal to stop the server.

> If you have Node/npm installed, `npm start` does the same thing. npm is not required.

---

## Features

- Add a task by typing and pressing `Enter` or clicking **Add**
- Click the square to mark a task complete
- Double-click a task (or click the pencil) to edit it
- Click `×` to delete a task
- **Undo** after deleting or clearing tasks
- Filter tasks by **All**, **Active**, and **Done**
- Clear all completed tasks in one click
- Live progress bar and task counters
- Helpful empty states
- Tasks persist after refreshing the page
- Keyboard shortcut: press `/` to jump to the input
- Responsive on phones and desktops
- Respects reduced-motion preferences

---

## Weekly ranking & rewards

Every completed task earns **10 points**. Points reset each **Monday**, and the previous week's result is saved automatically in the weekly report.

### Ranks

| Rank | Points | Badge |
| --- | --- | --- |
| Unranked | 0-29 | ○ |
| Bronze | 30 | 🥉 |
| Silver | 80 | 🥈 |
| Gold | 150 | 🥇 |
| Platinum | 250 | 💎 |
| Diamond | 400 | 👑 |

### What the weekly panel shows

- Your current rank and badge
- Points earned this week
- Progress to the next rank
- Tasks completed this week
- Days active this week
- Days left in the week
- Best rank ever
- Unlocked rewards
- Archived results for previous weeks

When you reach a new rank, a small **Rank up!** message appears. When a new week starts, the finished week is archived and shown in **Weekly report & rewards**.

### Change the rules

Open `script.js` and edit near the top:

```js
const POINTS_PER_TASK = 10;

const TIERS = [
  { name: "Bronze", min: 30, icon: "🥉" },
  { name: "Silver", min: 80, icon: "🥈" },
  { name: "Gold", min: 150, icon: "🥇" },
  { name: "Platinum", min: 250, icon: "💎" },
  { name: "Diamond", min: 400, icon: "👑" },
];
```

Ranking data is stored separately under `focus-todo-weekly-v1`, so it never interferes with your task list.

---

## File map

| File | What it does |
| --- | --- |
| `index.html` | The page structure and content |
| `style.css` | All styling, colors, layout, and animations |
| `script.js` | All app logic and browser storage |
| `assets/favicon.svg` | The browser tab icon |
| `manifest.webmanifest` | Makes the app installable as a web app |
| `serve.py` | Tiny local server for a nicer preview |
| `package.json` | Optional npm metadata and `npm start` shortcut |
| `README.md` | This guide |
| `.gitignore` | Files to ignore if you upload to GitHub |
| `LICENSE` | MIT license (replace "Your Name" with yours) |

---

## Customize it

### Change the colors

Open `style.css`. At the very top you will see `:root`. Change these values:

```css
--accent: #7c8cff;
--success: #4ade80;
--danger: #ff6b81;
--bg: #0b0d12;
```

Save the file and refresh the browser.

### Change the title

Open `index.html` and edit:

```html
<title>My To-Do List</title>
<h1>My To-Do List</h1>
```

### Change the storage name

Open `script.js` and edit the first line:

```js
const STORAGE_KEY = "focus-todo-tasks-v1";
```

Only change this if you want to start with a fresh, empty list.

---

## Where are my tasks stored?

Tasks are saved in your browser using `localStorage` under the key `focus-todo-tasks-v1`.

That means:

- Refreshing the page keeps your tasks
- Closing and reopening the same browser keeps your tasks
- Using a different browser or device will not show them
- Clearing browser site data will delete them

This is intentional: it keeps the app fast, private, and dependency-free.

---

## Keyboard shortcuts

| Key | Action |
| --- | --- |
| `/` | Focus the new-task input |
| `Enter` | Add a task, or save an edit |
| `Escape` | Cancel an edit, or dismiss the undo toast |

---

## Troubleshooting

**Tasks disappeared after refresh.**
Make sure you are using the same browser and profile. If you opened the file directly and then through `serve.py`, the address is different, so storage is different too. Pick one method and stick with it.

**The page looks unstyled.**
Make sure `style.css` is in the same folder as `index.html`.

**Nothing happens when I click Add.**
Open the browser console (`F12`) and look for errors. Also make sure `script.js` is in the same folder as `index.html`.

**The local server will not start.**
If `py` does not work, try `python serve.py`. If port `5173` is busy, change `PORT = 5173` in `serve.py` to another number, like `5174`.

---

## Put it on your portfolio

1. Create a GitHub repository.
2. Upload all these files.
3. Add a screenshot of the app to your README.
4. Enable GitHub Pages from `Settings > Pages`.
5. Set the source to the main branch and root folder.
6. Add the live link to your portfolio projects section.

Because this is a static site, it works perfectly on GitHub Pages.

---

## License

MIT. Replace `Your Name` in `LICENSE` with your name before publishing.
