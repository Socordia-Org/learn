# Iterators

An iterator is a function that produces a sequence one value at a time instead of building a whole collection first.
The body writes `yield return` for each value, and the compiler turns the function into a state machine that remembers
where the last call stopped.

> **Status: stable.** Iterators are available for free functions, instance methods, generic functions, generic instance methods,
> and iterators on generic declaring types. They return `IEnumerable<T>`, `IEnumerator<T>`, `IEnumerable` or
> `IEnumerator`, require language version 3, and target framework `net10.0` or later. Lambda iterators are not
> supported yet; see [Limits](#limits). Async iterators return `IAsyncEnumerable<T>` or `IAsyncEnumerator<T>` and are described in
> [Async/Await](async-await.md).

## `yield return`

The syntax of the two yield statements is:

The grammar is in the [grammar reference](../reference/grammar.md).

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

## Instance methods, generics and generic types

An iterator can be an instance method. The generated state machine keeps the receiver, so instance fields and methods
remain available across yields:

```sc
import System.Collections.Generic;

class Counter
{
    let mut Value: i32;
}

implement Counter
{
    constructor(value: i32) {
        self.Value = value;
    }

    func take(count: i32) -> IEnumerable<i32>
    {
        let mut remaining = count;
        while remaining > 0 {
            yield return self.Value;
            self.Value = self.Value + 1;
            remaining = remaining - 1;
        }
    }
}
```

Generic functions and generic methods work as iterators too. The state machine carries the type parameters, including
their constraints:

```sc
func repeat<T>(value: T, count: i32) -> IEnumerable<T>
{
    let mut index = 0;
    while index < count {
        yield return value;
        index = index + 1;
    }
}
```

```sc
func firstMatch<T>(values: T[], wanted: T) -> IEnumerable<T> where T : IComparable<T>
{
    for value in values {
        if value.CompareTo(wanted) == 0 {
            yield return value;
        }
    }
}
```

Iterators declared on a generic class or struct are supported as well, and generic methods inside a generic type can
combine both sets of type parameters:

```sc
class Box<T>
{
    let Value: T;
}

implement Box
{
    constructor(value: T) {
        self.Value = value;
    }

    func values() -> IEnumerable<T>
    {
        yield return self.Value;
    }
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

## `try`, `finally` and `defer`

An iterator may use `yield return` and `yield break` inside a `try` block. A `finally` block runs once when the
sequence ends, whether by completion, `yield break`, an exception or `Dispose`; it does not run at every yield. `defer`
lowers to the same cleanup and follows the same rules. `yield` inside a `catch` or `finally` block itself is rejected.

## Limits

The following cases are currently rejected by the compiler:

- `yield` outside an iterator function, including inside a lambda
- a return type other than `IEnumerable<T>`, `IEnumerator<T>`, `IEnumerable` or `IEnumerator`
- `yield` inside a `catch` or `finally` block
- `out` parameters and byref parameters in an iterator
- `yield return` without a value, or a `return` statement in an iterator

Async iterators (`IAsyncEnumerable<T>` and `IAsyncEnumerator<T>`) use `async func` together with `yield return` and
`yield break`; their syntax, `await for` consumption and `@EnumeratorCancellation` are covered in
[Async/Await](async-await.md). Debug builds emit PDB sequence points at yields, and the editor offers hover
documentation and semantic highlighting for `yield`.

## Exercises

1. Write an iterator `take` that yields the first `max` elements of an array and stops after them, and print its values
   in `main`.
2. Change `take` so it returns `IEnumerator<i32>` instead of `IEnumerable<i32>`. Which code changes in `main`?

{{#quiz ../../quizzes/iterators.toml}}
