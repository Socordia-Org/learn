# The Compiler

A compiler transforms your source code into an executable that can be run by your computer. Normally it takes many steps to convert source code to a program.

First, the compiler loads the source code file and group semantic information together like numbers, identifiers and symbols. Then the parser comes in an check if the language grammar is valid and build an abstract syntax tree to represent the source code in memory.

The macro expander takes the tree and run all macros to generate an expanded tree that will be taken to the transformer to build a complete typed intermediate tree. Last, the code generator of the selected target builds an executable.

The steps above are a simplification: the compiler runs many smaller stages, one after another, and each stage can report errors. For you as a programmer, the first stage that matters is the parser, which reads the text and reports what it cannot read.

## Reading an error

A parser error names the place in the file and the token that was not expected. A missing closing parenthesis gives:

```sc
func main() {
    println("Hello"
} // error: Expected ')' but got '}'
```

A missing closing brace gives `Expected '}' but got 'EOF'`, which means the compiler reached the end of the file while a block was still open.

Read the line and column of the first error. The CLI also prints the filename, source line and a caret underline so the exact span is visible even when stderr is redirected. Later errors often come from the first one, so fix that one and build again.

Text diagnostics are plain text by default and are safe to redirect or pipe. Set `NO_COLOR` when embedding compiler output in another tool. Use `--error-format json` when a tool needs the machine-readable diagnostic document; JSON output is unchanged by the source snippet formatting.

## Exercises

1. Write a program that prints `Hello` and then your name, and compile it. Remove the closing `}` on purpose and read the error.
2. Write a program with two `println` calls and remove the `;` after the second one. The error is reported on the line
   of the closing `}`, not on the line of the missing `;`. Check which line the compiler names.

