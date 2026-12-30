# Async/Await

An `async` function returns a task that completes later, and `await` waits for a task without blocking the thread. The
same syntax drives asynchronous sequences: an async iterator yields values one at a time, and `await for` (also written
`for await`) walks such a sequence.

> **Status: stable.** `async`/`await` for `Task`, `Task<T>`, `ValueTask` and `ValueTask<T>` is implemented. It requires target
> framework `net11.0` or later; a project targeting `net10.0` gets an error saying async/await needs `net11.0` or later.
> Async iterators (`IAsyncEnumerable<T>` / `IAsyncEnumerator<T>` with `yield return`) and `await for` are implemented
> as well. `await` outside an `async` function is an error (SOC028), and an `async` function that never awaits reports
> warning SOC024. Use language version `latest`, `experimental` or a numeric version that includes the feature; an
> invalid setting is reported as `Unsupported language version '...'. Use latest, experimental, or a number such as 1.`

## Async functions

Put `async` before `func`. The return type names the task the caller receives; `->` and `:` are both accepted before
that type.

```sc
import System.Threading.Tasks;

async func compute(value: i32) -> Task<i32>
{
    await Task::Delay(1);
    return value + 1;
}

async func caller() -> Task<i32>
{
    let result = await compute(41);
    return result; // 42
}
```

An async function must return one of these four types:

| Return type | Value the caller awaits | How the function returns |
| --- | --- | --- |
| `Task` | no value | `return;` |
| `ValueTask` | no value | `return;` |
| `Task<T>` | `T` | `return value;` |
| `ValueTask<T>` | `T` | `return value;` |

Returning a value from a `Task`/`ValueTask` function, or returning nothing from a `Task<T>`/`ValueTask<T>` function, is
a compile error. So is any other return type: `An async function must return Task, Task<T>, ValueTask or ValueTask<T>`.
`async` is only allowed on a function with a body.

`await` takes a task and yields its result: numeric tasks give their `T`, while `Task` and `ValueTask` give no value.
Awaiting a value that is not a task is an error, as is using `await` in a function that is not `async`
(`'await' can only be used inside an async function`).

## `await for`

`await for` consumes an asynchronous sequence in order. It requires an async function and an async source such as
`IAsyncEnumerable<T>`:

```sc
import System.Collections.Generic;
import System.Threading;
import System.Threading.Tasks;

async func total(stream: IAsyncEnumerable<i32>) -> Task<i32>
{
    let mut sum = 0;
    await for x in stream {
        sum = sum + x;
    }
    return sum;
}
```

`for await x in stream { ... }` is the other spelling of the same loop. The body runs once per element, in sequence.
`break`, `continue` and `return` leave the loop early, and an exception from the sequence leaves it as well. A token
passed through `WithCancellation` reaches the producer:

```sc
async func sumCancelable(stream: IAsyncEnumerable<i32>, token: CancellationToken) -> Task<i32>
{
    let mut sum = 0;
    await for x in stream.WithCancellation(token) {
        sum = sum + x;
    }
    return sum;
}
```

The source has to be asynchronous and the loop has to be in an `async` function; both are checked by the compiler.
`await for` is also described with the other loops in [Loops](control_flow_loops.md).

## Async iterators

An async iterator is an `async func` that produces values with `yield return`. Its return type is
`IAsyncEnumerable<T>` or `IAsyncEnumerator<T>`:

```sc
import System.Collections.Generic;
import System.Threading.Tasks;

async func numbers() -> IAsyncEnumerable<i32>
{
    yield return 1;
    await Task::Delay(1);
    yield return 2;
    yield break;
}
```

The body starts lazily when enumeration begins, continues after each `yield return`, and each new enumeration starts
from the beginning. `await` can be used between yields, and nested loops work as in synchronous iterators. `yield break`
ends the sequence. An exception thrown by the body propagates to the consumer; values yielded before it are delivered.
An async iterator may yield inside a `try` block. Its `finally` blocks run once when the sequence ends, breaks, throws,
or is disposed with `DisposeAsync`; `await` inside `finally` is rejected. As in synchronous iterators, `yield` inside a
`catch` or `finally` block itself is rejected.
Instance async iterators keep the receiver and its fields, and generic async iterators carry their type parameters and
constraints. An async iterator can consume another async sequence with `await for`:

```sc
async func totalOf(stream: IAsyncEnumerable<i32>) -> IAsyncEnumerable<i32>
{
    let mut sum = 0;
    await for x in stream {
        sum = sum + x;
    }
    yield return sum;
}
```

An `async func` returning an async sequence type must yield at least once. Returning a synchronous sequence type, using
`yield` without `async`, or returning an element type that does not match the declared sequence element are compile
errors.

### Cancellation

A parameter carrying `@EnumeratorCancellation` receives the token passed through `WithCancellation`. The
attribute is only allowed on a parameter of type `CancellationToken`:

```sc
async func tokenState(@EnumeratorCancellation token: CancellationToken) -> IAsyncEnumerable<i32>
{
    if token.IsCancellationRequested {
        yield return 1;
    } else {
        yield return 0;
    }
}
```

When the consumer calls `stream.WithCancellation(token)`, that token flows into the parameter carrying the attribute. An explicit
argument is kept when the consumer passes no token; a non-default token from `WithCancellation` replaces it.

### Limits

The compiler rejects an async iterator with an unsupported return type, a missing `yield`, an `out` parameter,
`yield` inside a `catch` or `finally` block, or `await` inside `finally`. See [Iterators](iterators.md) for the
synchronous iterator syntax and its limits.

## Exercises

1. Write an `async` function `compute` that waits one millisecond and returns its argument plus one. Call it with `await`
   from another `async` function.
2. Call `compute` without `await` and store the result in a variable that is never read. Does the compiler accept it, and
   which warning does it give?

{{#quiz ../../quizzes/async-await.toml}}
