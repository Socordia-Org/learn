# Iterators

An iterator is a function that produces a sequence one value at a time instead of building a whole collection first.
The body writes `yield return` for each value, and the compiler turns the function into a state machine that remembers
where the last call stopped.

> **Status:** iterators are available for free functions returning `IEnumerable<T>`, `IEnumerator<T>`, `IEnumerable` or
> `IEnumerator`. They require language version 3 and target framework `net10.0` or later. Instance methods, generic
> functions, lambdas and async iterators are not supported yet; see [Limits](#limits).

## `yield return`

The syntax of the two yield statements is:

```ebnf
<yield_statement> ::= "yield" ("return" <expression> | "break") ";"
```

A simple sequence:

```sc
import System.Collections.Generic;

func numbers() -> IEnumerable<i32>
{
    yield return 1;
    yield return 2;
    yield return 3;
}
```

The return type names what the caller gets. `IEnumerable<T>` can be walked with `for ... in`, just like an array:

```sc
func main()
{
    for number in numbers() {
        println(number); // prints 1, 2, 3
    }
}
```

The body does not run when the function is called. It runs when the sequence is enumerated, and it continues after each
`yield return` on the next step. That means values are produced lazily: work before a yield only happens once someone
asks for the first value.

Every new enumeration starts at the beginning. Calling `numbers()` twice gives two independent sequences that each
yield `1`, `2`, `3`. Local variables and parameters keep their values across yields for that enumeration.

## Enumerators and non-generic collections

Returning `IEnumerator<T>` gives a single enumerator that can be advanced by hand with `MoveNext` and `Current`:

```sc
import System.Collections.Generic;

func countdown(start: i32) -> IEnumerator<i32>
{
    let mut current = start;
    while current > 0 {
        yield return current;
        current = current - 1;
    }
}
```

The non-generic `IEnumerable` and `IEnumerator` return types work as well, with values boxed to `System.Object`. Import
`System.Collections` when using those interfaces:

```sc
import System.Collections;

func labels() -> IEnumerable
{
    yield return "a";
    yield return "b";
}
```

## `yield break`

`yield break` ends the sequence early. The remaining statements in the iterator do not run, and the next `MoveNext`
returns `false`:

```sc
func take(values: i32[], max: i32) -> IEnumerable<i32>
{
    let mut count = 0;
    for value in values {
        if count >= max {
            yield break;
        }

        yield return value;
        count = count + 1;
    }
}
```

`return` cannot be used in an iterator. Use `yield break` to stop an iterator and `yield return` to produce a value.

## Exceptions

An exception thrown by the iterator body propagates to the code that is enumerating it. Values yielded before the
exception are still delivered; the step that reaches the `throw` fails.

## Limits

The following cases are currently rejected by the compiler:

- `yield` outside an iterator function, including inside a lambda
- a return type other than `IEnumerable<T>`, `IEnumerator<T>`, `IEnumerable` or `IEnumerator`
- `yield` in `try` blocks (and `try`/`finally` or `defer` across a yield)
- `yield` in an `async` function, an instance method or a generic function
- instance methods, `out` parameters and byref parameters in an iterator
- `yield return` without a value, or a `return` statement in an iterator

Async iterators (`IAsyncEnumerable<T>`), PDB sequence points at yields and special editor hover/semantic handling for
`yield` are planned, see the roadmap.
