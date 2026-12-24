# Student Score · C# Arrays and Loops

Two complete, original teaching lessons in one place.

| Lesson | Use it when… |
| --- | --- |
| [for](https://dpine8302.github.io/Array-Sum-Average/) | You need the array index or control over iteration order. |
| [foreach](https://dpine8302.github.io/Array-Sum-Average/foreach.html) | You only need each element's value. |

Both lessons retain their original C# source, Thai walkthrough and interactive terminal. Enter a student count and their integer scores from 0 to 100, then compare sum, mean, minimum and maximum. The browser uses a JavaScript simulation of the C# program; it does not compile C#. The browser demo caps student count at 1,000. Export PDF downloads the entire selected source code in a paginated, selectable-text PDF; browser Print/Save to PDF is available when the PDF dependency cannot load.

The two variants share `score-core.js` (validation and explicit indexed/value iteration), `lesson.js` (console and PDF interactions), and `lesson.css` (layout). Their C# samples and explanations are independent. No account or server-side processing is needed; optional syntax highlighting and PDF generation use the existing CDN dependencies.

## Run locally

`python3 -m http.server 8000`, then visit `http://localhost:8000/`.

## Tests

Node 18 or newer: `node --test tests/*.test.cjs`. Tests cover both calculations, boundary behavior and static entry routes.

The previous [standalone foreach lesson](https://dpine8302.github.io/foreach/) remains available.
