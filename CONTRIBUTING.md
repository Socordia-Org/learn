# Contributing to the documentation

The documentation is built with [mdBook](https://rust-lang.github.io/mdBook/).
Install mdBook 0.5.4 and these plugins:

- [mdbook-quiz](https://github.com/cognitive-engineering-lab/mdbook-quiz) 0.5.0
- [mdbook-mermaid](https://github.com/badboy/mdbook-mermaid) 0.17.1
- [mdbook-pdf](https://github.com/HollowMan6/mdbook-pdf) 0.1.13
- [mdbook-epub](https://github.com/Michael-F-Bryan/mdbook-epub) 0.5.4

The PDF backend also requires Chrome, Chromium or Microsoft Edge. Install
Node.js 22 or later for the TextMate highlighter, then run:

```sh
npm ci
mdbook-mermaid install .
mdbook serve --open
```

The Mermaid installer supplies the JavaScript assets required by HTML and PDF.
After upgrading the plugin, remove the generated `mermaid.min.js` and
`mermaid-init.js` files and run the installer again. Use fenced `mermaid` blocks
for diagrams; EPUB retains their source rather than rendering the diagrams.

Run `mdbook build` to generate HTML in `book/html/`, a PDF in
`book/pdf/output.pdf` and an EPUB in `book/epub/Socordia.epub`. The Pages
workflow copies the PDF and EPUB into the HTML site's `downloads/` directory.
For local download links, copy those two files there as `socordia.pdf` and
`socordia.epub` after building.

Add new chapters to
`src/SUMMARY.md` and use relative links to Markdown files so they work on GitHub
and on GitHub Pages. The build fails if a chapter listed in `SUMMARY.md` is
missing.

The Documentation workflow uses [Lychee](https://github.com/lycheeverse/lychee)
0.24.2 to check local links, anchors and external links in the Markdown sources.
To run the same check locally after installing Lychee, use:

```sh
lychee --no-progress --include-fragments=full \
  --exclude 'downloads/socordia\.(pdf|epub)$' \
  'src/**/*.md' README.md CONTRIBUTING.md
```

The two download links are excluded because their files are generated during
the build and copied into the site afterwards.

Quiz definitions live in `quizzes/` and are referenced relative to their chapter.
Keep each question's `id` unique and stable. The interactive quizzes require
JavaScript; the original exercises remain available as text for PDF and EPUB
readers and for open-ended programming tasks.

The `textmate` preprocessor uses Shiki to highlight fenced code blocks in HTML
and PDF. The preprocessor loads the official Socordia VS Code grammar directly
from GitHub, so builds always use the latest upstream grammar. The `sc` and
`scs` fence labels are aliases. To add a language, place its TextMate JSON
grammar in `grammars/` or configure an HTTP(S) URL in `book.toml`, then add a
`[[preprocessor.textmate.languages]]` entry with a name, path and optional
aliases. Run `npm test` to check the integration. EPUB retains the original code
blocks.

The Documentation workflow builds and deploys every push, from any branch, to
the same GitHub Pages site. It can also be started manually. In the repository
settings, set **Pages > Build and deployment
> Source** to **GitHub Actions**. The configured site URL assumes the default
project URL, `https://socordia-org.github.io/learn/`; update `site-url` in
`book.toml` if the site is hosted elsewhere.

mdBook provides search and theme switching without plugins. The former GitBook
plugins are not loaded by mdBook.
