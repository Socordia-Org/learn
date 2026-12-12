# Macros

Macros let you write a short, named piece of code once and reuse it at many call sites. A macro is expanded at compile time, before validation, so the compiler sees the expanded code and not the macro call.

## Defining a macro

A macro is declared with the `macro` keyword. Its parameters are typed, as in a function, and its body is a single quotation `<[ ... ]>`:

```
macro todo(message: string) {
    <[ $message; ]>;
}
```

The quotation holds the code the macro produces. A parameter is used inside it as a placeholder, written with a `$` in front of the name (`$message`).

## Calling a macro

A call starts with `@` and lists the arguments in parentheses:

```
func main() {
    @todo("refactor later");
}
```

The call is replaced by the code from the quotation, with each placeholder filled in with the argument.

## How arguments are used

- An argument can be used more than once in the body. `$x + $x` with the argument `1` produces `1 + 1`. Each use gets its own copy of the argument.
- A macro call inside a quotation is expanded again, one level deeper. A macro that calls itself is allowed, but the expansion depth is limited to 64. Going past this limit is a compile error.
- A call with the wrong number of arguments, or a call to a macro that does not exist, is a compile error.
- A macro can take one block as its last argument. The parameter for it is named `body` and has the type `block`. Write the block after the call instead of inside the parentheses: `@unless(ready) { start(); }`. A block call needs no trailing semicolon.
- A local variable declared in a template with a name starting with `__` gets a new name in every expansion, so it never clashes with the caller's variables.

## Expansion order

Expansion runs after parsing and before lowering and validation. Calls are expanded from the inside out: a call used as an argument is expanded before the call that uses it.

Macros can be used in any file of the same compilation. A macro defined in one file is visible in all the others.

## Limitations

- `defer` moves its statements to the end of the block that contains it. If the block returns or breaks earlier, the deferred code is skipped.
- A variable that a template declares must start with `__` to get the per-expansion name. Other template locals keep their names.
