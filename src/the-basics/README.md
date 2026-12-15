# The Basics

In this section you will learn the absolute basic knowledge needed to write simple applications with Socordia.

To write something out to the console:

```sc
func main() {
    print("Hello World");
}
```

A program has to have an entry point method called `main`. A library needs no `main`: set `<OutputType>Library</OutputType>` in the project or pass `--library` (or `--output-type Library`) to the compiler.

## Imports

An `import` brings the names of a namespace into the document, so a type or a function of a referenced library can
be used without writing its namespace:

```sc
import System.Text;

func main() {
    let builder = StringBuilder::new();
}
```

A star imports the namespaces below the path as well, so `System.Text.*` also reaches
`System.Text.RegularExpressions` and every other namespace that starts with `System.Text.`. The namespace itself comes
in either way; the star is what adds the ones below it.

While the path is typed, the editor suggests the next segment of the known namespaces and, behind a path, the star.
