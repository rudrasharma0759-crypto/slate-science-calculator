# Slate Science Calculator

wBuild a modern, responsive Calculator web application with a clean dark-mode UI.

Core Features:

Standard Mode: Basic arithmetic (+, -, ×, ÷), percentage (%), decimal point, AC (All Clear), and DEL (backspace).

Scientific Toggle: A compact switch at the top to expand/collapse scientific functions (sin, cos, tan, log, ln, √, x², π, e, and parentheses).

Calculation History Drawer: A collapsible side panel or modal showing the last 10 calculations, allowing the user to click any past result to reuse it in the current calculation, plus a "Clear History" button.

Keyboard Support: Full physical keyboard support (0-9, operators, Enter for equals, Backspace for delete, Escape for clear).

UI & UX Details:

Display Screen: Two-line display showing the current expression in smaller muted text on top, and the live/final result in large bold text below.

Color Palette: Deep slate background (#0f172a), elevated calculator card (#1e293b), distinct amber accent buttons for operators (#f59e0b), and an emerald green equals button (#10b981).

Interactions: Subtle hover states, active press scale animations, and clean error handling (displaying "Cannot divide by zero" or "Invalid Expression" without crashing).

Make it mobile-first and centered cleanly on the screen.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/e5ae8810-5bec-4e89-b04e-075177e1c555).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
