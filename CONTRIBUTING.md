# Contributing to the documentation

The documentation is built with [mdBook](https://rust-lang.github.io/mdBook/).
Install mdBook 0.5.4, then run:

```sh
mdbook serve --open
```

Run `mdbook build` to generate the site in `book/`. Add new chapters to
`src/SUMMARY.md` and use relative links to Markdown files so they work on GitHub
and on GitHub Pages. The build fails if a chapter listed in `SUMMARY.md` is
missing.

The Documentation workflow builds and deploys every push, from any branch, to
the same GitHub Pages site. It can also be started manually. In the repository
settings, set **Pages > Build and deployment
> Source** to **GitHub Actions**. The configured site URL assumes the default
project URL, `https://socordia-org.github.io/learn/`; update `site-url` in
`book.toml` if the site is hosted elsewhere.

mdBook provides search and theme switching without plugins. Socordia code fences
(`sc` and `scs`) do not have a built-in syntax highlighter. The former GitBook
plugins are not loaded by mdBook.
