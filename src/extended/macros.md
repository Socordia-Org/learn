# Macros

Macros let you write a short, named piece of code once and reuse it at many call sites. A macro is expanded at compile time, before validation, so the compiler sees the expanded code and not the macro call.

## Defining a macro

A macro is declared with the `macro` keyword. Its parameters are typed, as in a function, and its body is a single quotation `<[ ... ]>`:

```sc
macro todo(message: string) {
    <[ $message; ]>;
}
```

The quotation holds the code the macro produces. A parameter is used inside it as a placeholder, written with a `$` in front of the name (`$message`).

A parameter may declare a default, then a call can leave it out:

```sc
macro assert(condition: bool, message: string = "assertion failed") {
    <[ if (!$condition) { throw System.Exception::new($message); } ]>;
}
```

`#assert(x == y)` and `#assert(x == y, "x must equal y")` both expand, and only the second one uses its own message. The default is pasted in as the constant it holds, so it has to be a constant of the parameter's type.

## Calling a macro

A call starts with `#` and lists the arguments in parentheses:

```sc
func main() {
    #todo("refactor later");
}
```

The call is replaced by the code from the quotation, with each placeholder filled in with the argument.

## How arguments are used

- An argument can be used more than once in the body. `$x + $x` with the argument `1` produces `1 + 1`. Each use gets its own copy of the argument.
- A macro call inside a quotation is expanded again, one level deeper. A macro that calls itself is allowed, but the expansion depth is limited to 64. Going past this limit is a compile error.
- A call with the wrong number of arguments, or a call to a macro that does not exist, is a compile error. A parameter with a default may be left out; a missing argument without one is reported at the call.
- A macro can take one block as its last argument. The parameter for it has the type `block` (any name, written last), and the block goes after the call instead of inside the parentheses: `#unless(ready) { start(); }`. A block call needs no trailing semicolon. The placeholder is replaced by the block's statements, so the block is pasted into the expansion.
- A block parameter may instead have the type `lambda`. The block then becomes a zero-argument lambda `() => { ... }` at the placeholder, so it runs only when the expansion calls it. `return` inside the block leaves only that lambda, not the surrounding function, and each call gets fresh local bindings.
- A local variable declared in a template with a name starting with `__` gets a new name in every expansion, so it never clashes with the caller's variables.

## Blocks as lambdas

A macro with a `lambda` block parameter hands the block to a library function as a lambda:

```sc
macro retry(n: i32, body: lambda) {
    <[ run($n, $body); ]>;
}

let page = #retry(3) {
    let response = fetch(url);
    return response.Body;
};
```

The call expands to `run(3, () => { let response = fetch(url); return response.Body; })`. The `return` gives its value to `run`, which may call the lambda once per attempt. A `block` parameter, in contrast, pastes the statements into the expansion, so a `return` there returns from the surrounding function.

## Matching on AST nodes

Inside a typed macro, `match_node(node) { ... }` matches an argument by its AST node shape instead of by its runtime value. Patterns use the compiler's node types, such as `CallExpression`, `BinaryOperatorExpression`, `Identifier` and `LiteralNode`, together with their property names.

```sc
@Typed
macro emit(x: expr) {
    match_node($x) {
        CallExpression { Callee: Identifier { Name: "print" }, Arguments: (arg,) } => <[ print($arg); ]>,
        _ => <[ print(0); ]>
    }
}
```

A binding such as `arg` captures the matched child node, and `$arg` pastes its source into the quotation. The discard pattern `_` matches every node. Node patterns support constants, name and type patterns, property patterns, positional and tuple patterns, ranges, and nested patterns. Arms can have a `when` guard. If no arm matches, the macro selects no template and the compiler reports an error at the call.

## Expansion order

Expansion runs after parsing and before lowering and validation. Calls are expanded from the inside out: a call used as an argument is expanded before the call that uses it.

Macros can be used in any file of the same compilation. A macro defined in one file is visible in all the others.

## Limitations

- `defer` moves its statements to the end of the block that contains it. If the block returns or breaks earlier, the deferred code is skipped.
- A variable that a template declares must start with `__` to get the per-expansion name. Other template locals keep their names.

## Exercises

1. Write a macro `double` that takes an `i32` and expands to the sum of the value with itself. Use it once in `main`.
2. Remove the `;` at the end of the macro body. What error does the compiler report?

{{#quiz ../../quizzes/macros.toml}}
