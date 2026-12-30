# System Macros

The base library ships a set of macros that are available without declaring them. They are defined in `Socordia.Base/Macros/System.scs`. See [Macros](macros.md) for how macros work in general.

## `todo(message)`

Marks a place in the code that is not finished yet. The call is replaced by the expression `message`.

```sc
func main() {
    #todo("refactor later");
}
```

## `assert(condition, message)`

Throws a `System.Exception` with `message` when `condition` is false.

```sc
func main() {
    #assert(x > 0, "x must be positive");
}
```

## `dbg(expr)`

Returns the value of `expr` unchanged. Use it to wrap an expression while you debug, so the value is still used where it was.

```sc
func main() {
    let v = #dbg(7);
}
```

## `unless(cond) { ... }`

Runs the block when `cond` is false.

```sc
func main() {
    #unless(ready) {
        start();
    }
}
```

## `guard(cond) { ... }`

Runs the block when `cond` is true. The block can `return` early from the function.

## `debug_only { ... }`

Keeps the block only in a debug build. In a release build the block is removed and never compiled.

## `swap(a, b)`

Exchanges the values of two variables. It uses a temporary variable that the expansion gives a fresh name.

```sc
func main() {
    let x = 1;
    let y = 2;
    #swap(x, y);
}
```

## `repeat(n) { ... }`

Runs the block `n` times, using a counter that the expansion names freshly.

## `timeit { ... }`

Runs the block, then prints the elapsed time with `System.Console.WriteLine`. It uses `System.Diagnostics.Stopwatch`.

## `with_lock(obj) { ... }`

Runs the block while it holds the lock on `obj`, using `System.Threading.Monitor`. The lock is released in a `finally` block.

## `defer { ... }`

Runs the block when the enclosing block ends, after the statements that come after the `defer`. Several `defer` blocks in one block run in reverse order. An early `return` skips them.

```sc
func main() {
    #defer { cleanup(); }
    work();
}
```

Here `work()` runs first, then `cleanup()`.

## `use(name = value) { ... }`

Declares `name` with `value`, runs the block, and calls `name.Dispose()` in a `finally` block. The block can use `name`.

```sc
func main() {
    #use(file = open()) {
        read(file);
    }
}
```

`use` is the name of this macro, not `using`, because `using` is a reserved word in Socordia.

## `nameof(x)`

Returns the name of `x` as a string. For a qualified name, only the last part is used.

```sc
func main() {
    let s = #nameof(config.total);  // "total"
}
```

## `static_assert(cond, "msg")`

Checks a condition at compile time. The condition must be the literal `true` or `false`. If it is `false`, the compiler reports `msg` as an error and the build fails. If it is `true`, the call produces no code.

```sc
func main() {
    #static_assert(true, "always holds");
    #static_assert(false, "this stops the build");
}
```

Only literal values are checked. A condition that depends on a variable is an error, because its value is not known at compile time.

## `deprecated("msg")`

Marks the function it appears in as deprecated. Every later call to that function gets a warning that includes `msg`. The call still compiles, so the build does not fail.

```sc
func old() {
    #deprecated("use new instead");
}

func main() {
    old();  // warning: Call to deprecated function 'old': use new instead
}
```

The warning is only reported for calls made in the same compilation.

## `enum_to_string(E)`

Adds a function `E_to_string(value: E): string` next to the enum `E`. The function returns the name of the member that `value` holds. The call must be inside a function body, and `E` must be an enum declared in the same compilation.

```sc
enum Color { Red, Green }

func main() {
    #enum_to_string(Color);
}
```

This generates `Color_to_string(value: Color) -> string`.

## `memoize()`

Caches the results of the function it appears in. A later call with the same argument returns the cached value without running the body again.

```sc
func square(n: i32) -> i32 {
    #memoize();
    return n * n;
}
```

`memoize` supports a function with exactly one parameter and a result. Both types can be primitives such as `i32`,
`string` or `bool`, or complex generic types such as `List<string>` or `Dictionary<string, i32>`; the cache is a
`Dictionary<key, result>` built from them (see [Generics](../the-basics/data/generics.md)). The function must be pure,
meaning its result depends only on its argument, because the cache is not cleared.

```sc
func known(name: string) -> bool {
    #memoize();
    return true;
}
```

This keeps a cache of type `Dictionary<string, bool>`.

## `concatId(a, b)`

Joins two identifiers into a new identifier: `#concatId(a, b)` becomes `ab`. Both arguments must be identifiers.

```sc
func main() {
    let ab = 5;
    let value = #concatId(a, b);  // refers to ab
}
```

## `generateId()`

Produces a fresh identifier for every call, such as `id$1`, `id$2`. The `$` cannot be written in source, so the generated name never clashes with user names.

## `unroll(name, range) { ... }`

Pastes the block once for every value of the range or literal list, replacing `name` with that value in each copy.

```sc
func main() {
    #unroll(it, 1..3) { print("It also has: " + it); }
}
```

This becomes three print statements with `1`, `2` and `3`. Ranges may be inclusive (`1..3`), exclusive (`1..<3`), or descending (`3..1`); a literal list such as `[10, 20]` also works.

## Not yet available

Tuple destructuring (`let (a, b) = tuple`) is not a macro. It belongs in the language itself, in the parser and the code generator, so it is not listed here.

The runtime behaviour of `timeit` and `with_lock` is checked only through the structure of the expansion, not by running the compiled program.

A project built with the Socordia SDK references `Socordia.Base` automatically, so these macros work in it without any setup. When the compiler is called directly, pass the library with `--reference <path to Socordia.Base.dll>`; without that reference a call such as `#todo("x")` is reported as an unknown macro.

## Exercises

1. Write a function placeholder that uses #todo("refactor later") in its body.
2. Remove the #todo call and replace it with a real return value. Which change does the compiler require?
