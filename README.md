# JIT-Coder

**JIT-Coder** (Just-In-Time Coder) is an interactive, browser-based coding companion designed to help you learn programming by building exactly what you want. Instead of going through weeks of dry syntax lectures, JIT-Coder generates a tailored 4-to-6 milestone curriculum for any custom project idea and guides you step-by-step through writing and running the code locally on your machine.

---

## 🎨 Bauhaus Visual Redesign
JIT-Coder features a premium **Bauhaus-inspired design system**:
*   **Aesthetics:** Stark primary colors (Red `#D02020`, Blue `#1040C0`, Yellow `#F0C020`), sharp solid black borders (`#121212`), and zero-radius corners.
*   **Unclipped Geometry:** Custom inline SVG corner decorations and canvas art ensuring clean, mathematically perfect outlines.
*   **Optimal Density:** Clean, high-contrast typography (Outfit & Fira Code) with tight grid layouts for a high-performance workspace.

---

## 🚀 Key Features

1.  **Just-In-Time Curriculum:** Generate a custom-tailored step-by-step learning roadmap using OpenRouter API models.
2.  **Environment Awareness:** Choose your workspace platform (VS Code, Replit, Google Colab, or Online Editor). The AI automatically customizes the task descriptions, instructions, and debugging suggestions for your chosen workspace.
3.  **Strict Coding Constraints:**
    *   Milestones are limited to under 10 lines of code.
    *   Bans standard terminal parsing packages like `argparse` for beginners (forcing simple `input()` or `process.argv` instead).
    *   Mandates hardcoded fake-data mock testing before doing real API integrations.
4.  **JIT-Stuck Helper:** Paste your local terminal error messages or buggy code into the sidebar helper to get conversational logic guidance and structural templates without spoiling the solution.
5.  **Preloaded Projects:** Build preloaded sandbox projects (e.g. TODO tracker, Discord Cat Bot, Portfolio site) instantly without requiring an API key.

---

## 🛠️ Tech Stack

*   **Core:** HTML5, CSS3, Vanilla JavaScript
*   **Icons:** [Lucide Icons](https://lucide.dev/) (loaded via CDN)
*   **Visual Effects:** [Canvas Confetti](https://github.com/catdad/canvas-confetti) (loaded via CDN)
*   **AI Integration:** OpenRouter API (defaults to Cohere's fast, free `cohere/north-mini-code:free` model)

---

## 🏁 How to Start

1.  Clone this repository or download the source folder.
2.  Double-click **`index.html`** to open the website in your browser.
3.  *(Optional but Recommended)* Create a free key at [OpenRouter Console](https://openrouter.ai/keys).
4.  Click the **API Settings** button in JIT-Coder and paste your key to unlock custom project generation.
5.  Type in what you want to build and click **Generate**!
