# MarkdownLite – Live Note Previewer with Safe HTML Output

A two-pane Markdown editor written with plain HTML, CSS and JavaScript (no libraries).

## Run
Open `index.html` in a browser.

## Features
- Headings (`#`–`###`), **bold**, *italic*, `inline code`, `- ` lists, links, paragraphs
- Everything typed is escaped first (`& < > "`), so scripts cannot run
- Only `http` / `https` links are clickable (`rel="noopener noreferrer"`, `target="_blank"`)
- Live preview with 250 ms debounce; Copy HTML, Clear, Save (localStorage)
- Side-by-side on desktop, stacked below 768 px; preview scrolls independently

## Analytical answers
**Task 13 – textContent vs innerHTML:** `textContent` treats the value as plain text (tags are shown, never run). `innerHTML` parses the value as HTML. Use `textContent` for any user text or messages; use `innerHTML` only for HTML you built yourself from already-escaped text, as the preview does.

**Task 14 – Why escape first:** If we format first, the HTML tags we create (`<strong>`, `<a>`) would be escaped into visible text, and any user-typed tag mixed into the formatted output could not be told apart from ours. Escaping first means every `<` in the text is user data, and only tags our code adds later are real HTML.

**Task 15 – Where the bold regex fails:**
- `**bold**` split across two lines (we process line by line / paragraph joined by spaces).
- Unmatched `**` or `****` with nothing between (no match, shown as-is).
- Stars inside links or code, e.g. a URL containing `*`, can be broken by the italic rule.
- `2 * 3 * 4` is turned into italic by mistake.
Fixes: require no spaces next to the stars (`\*\*(\S(?:.*?\S)?)\*\*`), or swap code and links for placeholders before running bold/italic and restore them afterwards.