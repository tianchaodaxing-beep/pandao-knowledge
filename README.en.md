# Local document search

[Simplified Chinese](README.md) · English

Search local text documents and view original text, file names and line numbers.

Runs locally in your browser. No account or paid API is required. Demo data is fictional.

[Open online](https://tianchaodaxing-beep.github.io/pandao-knowledge/?lang=en) · [Download](https://github.com/tianchaodaxing-beep/pandao-knowledge/releases/latest) · [All projects](https://github.com/tianchaodaxing-beep/pandao-open-tools)


## What's new in 1.1.0

- Improves recall for Korean particles and English word forms: `반품 신청` now matches “반품은 … 신청합니다”, and `return ship` matches “Returns … shipping”.
- Adds one-click copy of the passage and of a cited quote (file name plus line range) on every result card.
- Adds an inline quick-paste note builder and per-file filtering of search results.
- Adds three multilingual presets with one-step undo, the bright porcelain flagship interface, and an auto-hiding “Demo data” badge.

## Getting started

Download and extract the ZIP, then open `index.html`. On Windows you can double-click `Start-tool.cmd`. Keep the entire extracted folder together. Click **English** in the header; use the same button to return to Chinese. Language selection preserves current inputs. Use `?lang=en` for a direct English page.

1. Import TXT, Markdown, CSV or JSON text files; multiple files are supported.
2. Enter keywords or a question to find relevant original passages.
3. Export results or a document bundle that you can restore later.

## Files and data

Spreadsheet import supports `.xlsx`, `.xls`, `.csv` and `.tsv`. Only the first worksheet is read. A spreadsheet is limited to 20,000 rows and 10 MB. Text-file support varies by tool.

Spreadsheet templates and export headers follow the selected language. Chinese and English template headers can both be imported. User-entered content and numeric results are retained as entered. Data is processed on your device and is not uploaded by the tool. External feedback links open GitHub. Export any data you need before closing: inputs are not saved automatically.

## Supported scope

This is text search, without generated answers, PDF or Word reading, or OCR. Documents stay in page memory. Export a bundle before closing the page if you need to retain them.

## Development and licensing

Run `npm test` with Node.js 20 or later. Using the page requires no Node.js installation or runtime dependency.

Version 1.0.5 fixes year-end date handling.

Starting with version 1.0.5, the tool is free for personal and non-commercial use. Commercial use requires a separate written license. Contact [tianchaodaxing@gmail.com](mailto:tianchaodaxing@gmail.com).

Version 1.0.4 and earlier releases retain their original MIT license.

See the [license](LICENSE). SheetJS Community Edition 0.20.3 uses Apache-2.0. See [third-party notices](THIRD_PARTY_NOTICES.md).

## Feedback

Use the [issue tracker](https://github.com/tianchaodaxing-beep/pandao-knowledge/issues) to describe your use case and expected result. Use fictional examples in public reports; do not post customer data or credentials.

## Contact

Project enquiries and collaboration: [tianchaodaxing@gmail.com](mailto:tianchaodaxing@gmail.com)
