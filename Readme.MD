Readme · MD
Copy

# Wordly — Interactive Dictionary SPA
 
A Single Page Application (SPA) built with HTML, CSS, and JavaScript for the Moringa School Software Engineering Summative Lab.
 
---
 
## What is Wordly?
 
Wordly is an interactive dictionary web app that lets users search for any English word and instantly see its definition, pronunciation, synonyms, and example usage — all without the page reloading.
 
---
 
## Features
 
- Search any English word
- View definitions grouped by part of speech
- See example sentences for each definition
- Listen to audio pronunciation
- Click synonyms to search them instantly
- Save and bookmark favourite words (persists on refresh)
- Dark and light mode toggle
- Fully responsive on mobile, tablet, and desktop
 
---
 
## How It Works (The 5 Tasks)
 
### Task 1 — Define the Problem
The app solves one problem: users need a fast, clean way to look up words without leaving the page.  
**API used:** [Free Dictionary API](https://dictionaryapi.dev)  
**Data returned:** word, phonetic text, audio URL, meanings, definitions, synonyms, source URL.
 
### Task 2 — Determine the Design
- Editorial / book-like aesthetic using warm off-white tones
- Font pairing: **Lora** (serif, for headings) + **Outfit** (modern, for body)
- CSS variables for consistent theming across light and dark modes
- Mobile-first responsive layout
 
### Task 3 — Develop the Code
Three files make up the project:
 
| File | Role |
|------|------|
| `index.html` | Structure and layout of the page |
| `style.css` | All visual styling and responsive design |
| `app.js` | All logic — fetch, DOM updates, events, storage |
 
Key JavaScript concepts used:
- `addEventListener` — handles form submit, button clicks
- `fetch` + `async/await` — calls the dictionary API
- DOM manipulation — dynamically builds and injects results
- `localStorage` — saves bookmarked words between sessions
 
### Task 4 — Test and Refine
Error handling covers:
- Word not found (404) → friendly error message shown
- Network failure → fallback error message shown
- Empty input → search blocked before API call is made
- No audio available → audio button hidden automatically
 
### Task 5 — Document and Maintain
- All functions in `app.js` are commented explaining what they do and why
- Code is structured in clear sections with labels
- Variables are named descriptively for readability
 
---
 
## Project Structure
 
```
wordly/
├── index.html    # App structure and layout
├── style.css     # Styling and responsive design
├── app.js        # All JavaScript logic
└── README.md     # Project documentation
```
 
---
 
## How to Run Locally
 
1. Clone the repository:
```bash
git clone https://github.com/KANO-BYTE-bot/wordly.git
```
 
2. Open the project folder in VS Code:
```bash
code wordly/
```
 
3. Right-click `index.html` and select **Open with Live Server**
 
---
 
## API Reference
 
**Base URL:**
```
https://api.dictionaryapi.dev/api/v2/entries/en/{word}
```
 
**Example:**
```
https://api.dictionaryapi.dev/api/v2/entries/en/serendipity
```
 
---
 
## Built With
 
- HTML5
- CSS3
- Vanilla JavaScript
- [Free Dictionary API](https://dictionaryapi.dev)
- Google Fonts — Lora & Outfit
 
---
 
## Author
 
**Cornel Mwangi**  
Moringa School — Software Engineering Full Time  
GitHub: [@KANO-BYTE-bot](https://github.com/KANO-BYTE-bot)
 
---
 
*Summative Lab — Module 2 | Single Page Application (SPA)*