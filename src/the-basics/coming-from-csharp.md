# Coming from C#

Socordia compiles to the same runtime as C#, and it uses the .NET libraries directly. A C# developer can read most of
the code, and the differences are mostly in spelling. This page lists them, so the first program does not surprise.

## Declarations

| C# | Socordia |
|---|---|
| `var count = 1;` | `let count = 1;` |
| `int count = 1;` | `let count: i32 = 1;` |
| `string name = "Ada";` | `let name: string = "Ada";` |
| `int count = 1; count = 2;` | `let mut count = 1; count = 2;` |

In Socordia a variable is immutable unless it is declared with `mut`. The compiler reports an assignment to an immutable
variable as `'count' is immutable; declare it with 'let mut' to assign it.`

## Creating objects

Socordia creates an instance with `::new`, the same way it calls a static member of a type:

| C# | Socordia |
|---|---|
| `new Person("Ada")` | `Person::new("Ada")` |
| `new List<int>()` | `List<i32>::new()` |

The constructor is declared in the body of the type, like a method in C#, see [Classes](../extended/oop/classes.md).

Types from the .NET libraries work the same way. Import their namespace with `import`, as the list example shows:

```sc
import System.Collections.Generic;

func main() {
    let items = List<i32>::new();
    items.Add(1);
}
```

## Types and nullability

| C# | Socordia |
|---|---|
| `int` | `i32` |
| `long` | `i64` |
| `byte` | `u8` |
| `string` | `string` |
| `null` | `none` |

The names `int`, `long` and `byte` are not Socordia types, so the Socordia names are required. `none` is the absence of
a reference, see [Option and Result](option-and-result.md) for a value that may be absent.

## Conditionals

`if` and the ternary work as in C#. `switch` does not exist in Socordia. The `match` expression covers its uses and
also checks that every case is handled, see [Conditional](../extended/conditional.md#match) and
[Pattern Matching](pattern-matching.md).

## Errors

Exceptions work as in C# with `throw`, `try`, `catch` and `finally`. A function that can fail can also return
`Result<T, E>`, see [Exceptions](exceptions.md) and [Option and Result](option-and-result.md).

## Destructors

A C# destructor is a finalizer. In Socordia, `destructor` is different: the compiler calls it when the scope of the
variable ends, which is deterministic. A `finalizer` is the one that matches C#. See
[Constructors, Destructors and Finalizers](../extended/oop/constructors.md).

## What is not there yet

Some C# features have no Socordia form yet. The null-conditional operator `?.` and the null-coalescing operator `??` are
not supported: `??` does not parse, and `?.` is rejected by the compiler. `switch` is replaced by `match`. Check the
status of a feature in the chapter that covers it before you rely on it.

## Exercises

1. Write a function that declares a mutable count, assigns it 2 and returns it, as a C# developer would expect.
2. Create an empty List<i32> with ::new and return it. Why does the list need an import?
