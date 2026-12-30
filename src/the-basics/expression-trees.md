# Expression trees

> **Status: experimental.** The compiler reports expression trees as experimental and needs the language version
> `experimental`. The details can change before the feature is stable. See the [proposals](https://github.com/Socordia-Org/Proposals)
> for what is planned.

An expected `Expression<Func<...>>` receives the lambda as a tree of its body instead of a delegate. The tree describes
the computation, and it runs only when the program compiles and calls it. This feature is experimental, so the project
selects `experimental` as its language version:

```sc
import System;
import System.Linq.Expressions;

func addsTwo() -> i32 {
    let tree: Expression<Func<i32, i32>> = (n: i32) => n + 2;
    let run = tree.Compile();
    return run(5);
}
```

`addsTwo()` returns `7`. Building the tree does not evaluate the body.

A variable of the enclosing function is read through its box, so the tree sees its current value when it runs:

```sc
func readsCurrent() -> i32 {
    let mut offset: i32 = 10;
    let tree: Expression<Func<i32, i32>> = (n: i32) => n + offset;
    offset = 20;
    let run = tree.Compile();
    return run(5);
}
```

`readsCurrent()` returns `25`.

The short form `Expression<T>` takes an ordinary expression of type `T` as the body of a parameterless lambda:

```sc
func shortForm() -> i32 {
    let tree: Expression<i32> = 2 + 3;
    let run = tree.Compile();
    return run();
}
```

`shortForm()` returns `5`.

The short form also works as a parameter type and as a return type, and a .NET method with an `Expression<Func<T>>` parameter accepts it too. The argument is not evaluated at the call; the
function receives its tree:

```sc
func describe(tree: Expression<i32>) -> string {
    return tree.Body.ToString();
}

func example() -> string {
    let input: i32 = 1;
    return describe(input + 2);
}
```

An overload that takes the value itself wins over one that takes a tree, so with `pick(value: i32)` and
`pick(value: Expression<i32>)` the call `pick(1 + 1)` calls the first one. `pick(() => 1 + 1)` selects the tree.

The tree supports the same code as an ordinary lambda for the following constructs:

- Parameters, captured variables, literals and `none`.
- Arithmetic, comparison, bit and logical operators, conversions with `as`, and `condition ? a : b`.
- Field and property access, indexing and array literals.
- Calls of functions, static and instance methods and delegates, and object creation with `Type::new(...)`.
- Nested lambdas. A parameter of type `Expression<...>` receives a nested lambda as a quoted tree.
- Block lambdas with variables, assignments, `if`, `while`, `do`, `for`, `break`, `continue`, `return` and `throw`.

```sc
func sumBelow(limit: i32) -> i32 {
    let tree: Expression<Func<i32, i32>> = (n: i32) => {
        let mut total: i32 = 0;
        for x in 0..<n {
            total += x;
        }
        return total;
    };
    let run = tree.Compile();
    return run(limit);
}
```

`sumBelow(5)` returns `10`.

`await`, `try`, `match`, `raise`, generic method calls and extension method calls cannot be used in an expression tree
and are reported at their position.

Lambdas as trees are experimental: without `experimental`, the compiler reports `expression trees is experimental; select LangVersion 'experimental' to use it`. The short form `Expression<T>` needs no language version.
