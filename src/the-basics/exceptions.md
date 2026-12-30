# Exceptions

Exceptions report errors without threading an error value through every return type. Code throws an exception, and a
matching `catch` block handles it. A `finally` block runs whether or not an exception was caught.

> **Status: stable.** `try`, `catch` and `finally`, multiple typed `catch` clauses, catch filters
> (`catch (...) when (...)`), and `throw` of exception values are implemented. Exception classes derive from
> `System.Exception`. A bare `throw;` rethrow is not implemented yet, and `throw` only accepts an exception type,
> not a string or number.

## Throwing

`throw` takes an exception value and leaves the current function until a `catch` clause handles it:

```sc
import System;

func check(age: i32) -> none
{
    if age < 0 {
        throw ArgumentException::new("age must not be negative");
    }
}
```

The value has to derive from `System.Exception`. Constructing an exception with `Type::new(message)` gives it a message,
which a handler can read through `Message`. Throwing a plain string or number (`throw "text"`) is a compile error.

## Catching

A `try` block is followed by one or more `catch` clauses, a `finally` block, or both. A catch clause names the exception
variable and its type:

```sc
import System;

func parse(age: i32) -> i32
{
    try {
        check(age);
        return age;
    } catch (e: ArgumentException) {
        println(e.Message);
        return -1;
    } catch (e: Exception) {
        println("other failure");
        return -2;
    } finally {
        println("done");
    }
}
```

Catch clauses are checked in the order they are written, and the first matching clause wins. A plain clause matches
when its type fits; a filtered clause matches when the type fits and its filter returns `true`. Put more specific
exception types before `Exception` so they are not shadowed. The caught variable has the type of its clause, so
members such as `e.Message` are available through it.

## Filtering with `when`

A `catch` clause can carry a `when (...)` filter. The filter is a `bool` expression and the caught variable is
available inside it:

```sc
import System;

func load(retry: bool) -> none
{
    try {
        fetch();
    } catch (e: IOException) when (e.Message == "retry" && retry) {
        println("retrying");
    } catch (e: IOException) {
        println("giving up: " + e.Message);
    }
}
```

When the exception type fits, the filter is evaluated once. If it returns `false`, the runtime keeps searching the
remaining clauses with the original exception. The same happens if the filter itself throws an exception: that
weird filter exception is swallowed and the search continues. Filters run while the runtime searches for a handler,
before the stack unwinds and before inner `finally` blocks run. Without a matching type and a `true` filter the
exception propagates.

A `try` may have only `finally` and no `catch`:

```sc
try {
    cleanup();
} finally {
    println("always runs");
}
```

## Finally and leaving early

`finally` runs on every path out of the `try`: after the block finishes normally, after a `catch` handles the
exception, when a `return` leaves a function from inside `try` or `catch`, when a `break` or `continue` leaves a loop
from inside it, and when an uncaught exception propagates out of the function. Nested `try` blocks run their `finally`
blocks as each block is left.

## Limits

- `catch` needs a typed exception variable: `catch (e: Exception)` works, an untyped `catch` is not supported yet.
- `throw;` without an expression (rethrow) is not parsed yet; write `throw e;` to throw a caught exception again.
- Only values deriving from `System.Exception` can be thrown; string and numeric throws are rejected.

{{#quiz ../../quizzes/exceptions.toml}}
