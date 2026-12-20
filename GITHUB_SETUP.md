# Put this project on GitHub

You do not need to install Git for this. Use the GitHub website.

---

## Before you start

Open `LICENSE` and replace:

```text
Copyright (c) 2026 Your Name
```

with your real name.

---

## Step 1: Create the repository

1. Go to: https://github.com/new
2. Log in if asked.
3. Fill in:
   - **Repository name:** `focus-todo-list`
   - **Description:** `A polished weekly-ranked to-do list built with HTML, CSS, and JavaScript`
   - Select **Public**
4. Do **not** check “Add a README file” — this project already has one.
5. Click **Create repository**.

---

## Step 2: Upload the files

On the next page:

1. Click the link that says **uploading an existing file**.
2. Open this folder on your computer:

   ```text
   C:\Users\SAIRAM M\Documents\Default Project
   ```

3. Select all the project files and the `assets` folder.
4. Drag them into the GitHub upload box.
   - Drag the **folder contents**, not the ZIP.
   - If you only have the ZIP, extract it first.
5. Wait until every file appears in the list.
6. At the bottom, type a commit message:

   ```text
   Initial to-do app with weekly ranking
   ```

7. Click **Commit changes**.

Your files are now on GitHub.

---

## Step 3: Make it a live website (GitHub Pages)

1. In your repository, click **Settings**.
2. In the left menu, click **Pages**.
3. Under **Build and deployment**:
   - **Source:** `Deploy from a branch`
   - **Branch:** `main`
   - **Folder:** `/ (root)`
4. Click **Save**.
5. Wait 1–2 minutes and refresh the page.
6. At the top, you will see a link like:

   ```text
   https://YOUR_USERNAME.github.io/focus-todo-list/
   ```

That is your live portfolio project link.

---

## Step 4: Add it to your portfolio

Use this description:

> A responsive, dependency-free to-do list with weekly ranking, unlockable rewards, and local storage persistence. Built with vanilla HTML, CSS, and JavaScript.

Add a screenshot of the app and link the live GitHub Pages URL.

---

## If you later install Git

You can use these commands from this folder:

```bash
git init
git add .
git commit -m "Initial to-do app with weekly ranking"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/focus-todo-list.git
git push -u origin main
```

Replace `YOUR_USERNAME` with your GitHub username.
