# Day Board

A responsive to-do board in plain JavaScript. Add, edit, complete, delete and filter tasks, with tasks saved in this browser after a refresh.

**Built for:** Workora Web Development, Task 4 (Interactive Task Board in JavaScript)

**See it live:** ADD YOUR LIVE GITHUB PAGES ADDRESS HERE

## Features

- Add tasks with Enter or the Add button, with clear validation for empty or overlong text.
- Mark tasks complete, edit task text, or delete tasks.
- Filter the board by All, Active and Done; the selected filter is kept in the URL hash.
- Save tasks in localStorage as JSON so they remain after a page refresh.
- Safely display user-entered text with `textContent`, never `innerHTML`.
- Use the board with a keyboard, including Enter to save edits and Escape to cancel.
- Responsive layout for desktop and mobile screens.

## Running locally

You need Node.js 20 or newer. No npm packages are required.

1. Open this folder in a terminal.
2. Run `node serve.mjs`.
3. Visit `http://localhost:8080`.
4. Run `node check.mjs` to run the supplied checks.

## How I checked it

- Ran `node check.mjs` and checked all supplied automated tests.
- Manually tested adding, editing, completing, deleting and filtering tasks.
- Refreshed the page to confirm localStorage persistence.
- Checked that empty and overlong task names show a helpful validation message.

## What this project taught me

I learned how to create and update page elements with the DOM, handle form and list events, and use event delegation so one listener can manage many tasks. I also learned how to save and validate JSON data in localStorage, and why user-entered text should be added with `textContent` rather than `innerHTML`.
