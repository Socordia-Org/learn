# Option and Result

A function that might not produce a value, or that might fail, has two ways to say so. It can return `none`, or it can
throw an exception (see [Exceptions](exceptions.md)). `Option<T>` and `Result<T, E>` are a third way: the function
returns a value that says whether it has a result, and the caller has to look at it. Both types come from the standard
library `Socordia.Base`, which every project references, so they need no import of their own when written with their
full name.

## Option

`Option<T>` holds either a value (`Some`) or nothing (`None`). It is the type to use when a value may be absent and
absence is an ordinary outcome, not an error:

```sc
import Socordia.Base.Values;

func find(id: i32) -> Option<string> {
    if id == 1 {
        return Option<string>::Some("Ada");
    }

    return Option<string>::None();
}
```

Ask the option whether it holds a value with `IsSome()` and `IsNone()`, and read the value with `Unwrap()` or a fallback
with `UnwrapOr`:

```sc
func greeting(id: i32) -> string {
    return "Hello, " + find(id).UnwrapOr("stranger");
}
```

`Unwrap()` on an empty option throws `InvalidOperationException` (`The option has no value.`). Use `UnwrapOr` when a
fallback is possible, and check `IsSome()` first when the empty case needs its own code.

Transform the value without unwrapping it. `Map` applies a function when a value is present and stays empty otherwise,
and `AndThen` does the same for a function that returns an option itself:

```sc
func upperName(id: i32) -> Option<string> {
    return find(id).Map((name: string) => name.ToUpper());
}
```

`OrElse` gives the option a second chance: it returns the option itself when it holds a value, and the other option
otherwise.

## Result

`Result<T, E>` holds either the value of a success (`Ok`) or the error of a failure (`Err`). Use it when a function can
fail and the caller needs to know why:

```sc
import Socordia.Base.Values;

func parse(text: string) -> Result<i32, string> {
    if text == "7" {
        return Result<i32, string>::Ok(7);
    }

    return Result<i32, string>::Err("not a number");
}
```

`IsSuccess()` and `IsFailure()` tell the two cases apart. `Unwrap()` returns the value of a success, `UnwrapErr()` the
error of a failure, and `UnwrapOr` a fallback for a failure:

```sc
func parsed(text: string) -> i32 {
    return parse(text).UnwrapOr(0);
}
```

`Map` changes the value of a success, `MapErr` changes the error of a failure, and `AndThen` continues with a function
that may fail. A failure passes through unchanged, so the first error of a chain is the one the caller gets:

```sc
func doubledNumber(text: string) -> Result<i32, string> {
    return parse(text).Map((value: i32) => value * 2);
}
```

## Using an option or a result as a condition

An `Option<T>` converts implicitly to `bool`: it is `true` when a value is present. A `Result<T, E>` is `true` when it is
a success. So an `if` can test the value directly, without `IsSome()` or `IsSuccess()`:

```sc
let x = Option<i32>::Some(12);
if x {
    println("has value");
}
```

The same holds for a result:

```sc
let ok = Result<i32, string>::Ok(3);
if ok {
    println("success");
}
```

The conversion is only used by `if`. A `while` or `do` condition still needs a real `bool`, so write `IsSome()` or
`IsSuccess()` there. The conversion is implicit, so a bool written in the same place works as before.

## Option, Result, none and exceptions

| Situation | Use |
|---|---|
| A reference may be absent, as in a lookup | `none` for a reference type, or `Option<T>` when the caller must handle the absence |
| A value may be missing, and the reason does not matter | `Option<T>` |
| A call can fail and the caller needs the reason | `Result<T, E>` |
| The program is in a state it cannot recover from | an exception, see [Exceptions](exceptions.md) |

`none` is the absence of a reference and has no type information about the reason. `Option<T>` and `Result<T, E>` are
values the compiler checks, so a caller that forgets the empty case is visible in the code.

## Exercises

1. Write a function that returns an `Option<i32>` for the first element of an array, and `none` for an empty array.
2. Change the function from the first exercise to return a `Result<i32, string>` with the message `empty` on failure.
   Which one is clearer to read at the call site?
