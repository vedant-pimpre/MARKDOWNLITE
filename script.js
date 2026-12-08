// ---------- Grab the page elements ----------
const input = document.getElementById("input");
const preview = document.getElementById("preview");
const statusEl = document.getElementById("status");

const STORAGE_KEY = "markdownlite-text";

// ---------- Q7: escape HTML ----------
// Turns dangerous characters into harmless text codes.
// "&" MUST be first, otherwise we would escape the "&" we just added.
function escapeHtml(text) {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

// ---------- Q8 + Q10: inline formatting ----------
// Works on text that is ALREADY escaped.
function formatInline(text) {
  // `code`
  text = text.replace(/`([^`]+)`/g, "<code>$1</code>");

  // [text](url)  -> only http / https allowed (Q10)
  text = text.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, function (match, label, url) {
    if (/^https?:\/\//i.test(url)) {
      return '<a href="' + url + '" target="_blank" rel="noopener noreferrer">' + label + "</a>";
    }
    return match; // javascript: etc. -> stays as plain text
  });

  // **bold** (before italic, because ** contains *)
  text = text.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");

  // *italic*
  text = text.replace(/\*(.+?)\*/g, "<em>$1</em>");

  return text;
}

// ---------- Q9: line-by-line converter ----------
function markdownToHtml(rawText) {
  // IMPORTANT: escape the whole input FIRST, before any rule runs.
  const safeText = escapeHtml(rawText);
  const lines = safeText.split("\n");

  let html = "";
  let paragraph = [];   // lines waiting to become one <p>
  let inList = false;   // are we currently inside a <ul>?

  function closeParagraph() {
    if (paragraph.length > 0) {
      html += "<p>" + formatInline(paragraph.join(" ")) + "</p>";
      paragraph = [];
    }
  }
  function closeList() {
    if (inList) {
      html += "</ul>";
      inList = false;
    }
  }

  for (const line of lines) {
    const heading = line.match(/^(#{1,3}) (.+)$/);
    const listItem = line.match(/^- (.+)$/);

    if (line.trim() === "") {
      // blank line ends paragraph and list
      closeParagraph();
      closeList();
    } else if (heading) {
      closeParagraph();
      closeList();
      const level = heading[1].length; // number of # symbols
      html += "<h" + level + ">" + formatInline(heading[2]) + "</h" + level + ">";
    } else if (listItem) {
      closeParagraph();
      if (!inList) {
        html += "<ul>";
        inList = true;
      }
      html += "<li>" + formatInline(listItem[1]) + "</li>";
    } else {
      closeList();
      paragraph.push(line);
    }
  }

  closeParagraph();
  closeList();
  return html;
}

// ---------- Live preview with debounce ----------
let timer = null;

function updatePreview() {
  // Safe: markdownToHtml escaped everything the user typed.
  preview.innerHTML = markdownToHtml(input.value);
}

input.addEventListener("input", function () {
  clearTimeout(timer);            // cancel the previous waiting update
  timer = setTimeout(updatePreview, 250); // run 250ms after typing stops
});

// ---------- Status message helper ----------
// textContent is used here: the message is plain text, never HTML.
function showStatus(message) {
  statusEl.textContent = message;
  setTimeout(function () { statusEl.textContent = ""; }, 2000);
}

// ---------- Q12: buttons ----------
document.getElementById("saveBtn").addEventListener("click", function () {
  try {
    localStorage.setItem(STORAGE_KEY, input.value);
    showStatus("Saved!");
  } catch (e) {
    showStatus("Could not save.");
  }
});

document.getElementById("clearBtn").addEventListener("click", function () {
  input.value = "";
  updatePreview();
  showStatus("Cleared.");
});

document.getElementById("copyBtn").addEventListener("click", function () {
  const html = markdownToHtml(input.value);
  navigator.clipboard.writeText(html).then(
    function () { showStatus("HTML copied!"); },
    function () { showStatus("Copy failed."); }
  );
});

// ---------- Sample text (Q8: ten+ lines to test) ----------
const SAMPLE = `# MarkdownLite Demo
## Second level heading
### Third level heading

This is **bold**, this is *italic*, and this is \`inline code\`.
Bold inside italic works: *a **mix** here*.

- First item
- Second item with **bold**
- Third item with a [safe link](https://example.com)

A bad link: [click me](javascript:alert(1)) stays plain text.`;

// ---------- Q11: five attack strings ----------
const ATTACKS = `# Attack strings (all shown as text)

<img src=x onerror=alert(1)>

<script>alert("hacked")</script>

[evil link](javascript:alert(1))

<a href="javascript:alert(1)">click</a>

"><svg onload=alert(1)>`;

document.getElementById("sampleBtn").addEventListener("click", function () {
  input.value = SAMPLE;
  updatePreview();
});

document.getElementById("attackBtn").addEventListener("click", function () {
  input.value = ATTACKS;
  updatePreview();
});

// ---------- Restore saved text on load ----------
try {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved !== null) {
    input.value = saved;
  }
} catch (e) {
  // localStorage unavailable: just start empty
}
updatePreview();