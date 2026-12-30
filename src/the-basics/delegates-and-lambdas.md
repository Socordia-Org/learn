# Delegates and Lambdas


## Delegate

A delegate declaration is a type safe function pointer. It names a signature, and every function or lambda with that
signature can be stored in a variable of the delegate type:

The grammar is in the [grammar reference](../reference/grammar.md).

```sc
public delegate Transform(value: i32) -> i32;

func double(value: i32) -> i32 {
    return value * 2;
}

func direct() -> i32 {
    let t: Transform = double;
    return t(21);
}
```

`direct()` returns `42`. Calling the variable invokes the function it holds, as calling a function does.

A delegate can also be passed as a parameter. The callee calls it like any other delegate:

```sc
func applyTo(t: Transform, value: i32) -> i32 {
    return t(value);
}

func passed() -> i32 {
    return applyTo(double, 4);
}
```

`passed()` returns `8`.

A delegate without a return type is declared without `->`, as in `public delegate Notify(message: string);`.
Its `Invoke` method returns nothing.

The function assigned to a delegate must have the same parameter types and return type as the delegate. A call through
the variable is checked against the delegate's signature: a wrong number of arguments, or an argument of another type,
is a compile error.

Assigning a function whose signature differs is a compile error that names both signatures, for example
"Function 'text' does not match delegate 'Transform': the delegate takes (i32) -> i32, but 'text' takes (string) -> string".



## Lambdas

A lambda is an anonymous function written `(parameters) => expression`. It is a value of a delegate type, such as
`Func<...>` or `Action<...>`:

```sc
func typed() -> i32 {
    let add: Func<i32, i32, i32> = (a: i32, b: i32) => a + b;
    return add(2, 3);
}
```

`add(2, 3)` returns `5`. Calling a variable of a delegate type invokes the delegate, as calling a function does.

A lambda that has no target type takes its delegate type from its body. The parameters must be written with their types.
A body with a value gives `Func<...>`, and a body without one gives `Action<...>`:

```sc
func inferred() -> i32 {
    let add = (a: i32, b: i32) => a + b;
    return add(2, 3);
}
```

`inferred()` returns `5`, because `add` is a `Func<i32, i32, i32>`.

A lambda shares the local variables of the function it is written in instead of copying their values at creation. It
sees later changes to a captured `mut` variable, and an assignment inside the lambda updates the outer variable:

```sc
func counter() -> i32 {
    let mut count: i32 = 0;
    let bump: Action = () => { count = count + 1; };
    bump();
    return count; // 1
}
```

A block body (`() => { ... }`) needs a delegate target type, such as `Action` above, because its return type cannot be
inferred from a single expression. An expression lambda can infer its delegate type from its typed parameters and body:
`(a: i32, b: i32) => a + b` is a `Func<i32, i32, i32>`. Untyped parameters (`(a, b) => a + b`) take their types from the
target delegate type and need one.

A `static` lambda forbids captures:

```sc
func twice(x: i32) -> i32 {
    let double: Func<i32, i32> = static (v: i32) => v * 2;
    return double(x);
}
```

Reading a captured variable from a `static` lambda is an error: `A static lambda cannot capture the variable 'offset'`.
A lambda created inside a loop keeps the loop variable of its iteration, and a nested lambda can capture and share a
variable of the enclosing lambda.

A call can be made on the value a call returned. The arguments invoke the delegate that the first call gave back:

```sc
public func make_adder() -> Func<i32, i32, i32> {
    return (a: i32, b: i32) => a + b;
}

func returned() -> i32 {
    return make_adder()(2, 3);
}
```

`returned()` returns `5`.

> **Status: stable.** Expression and block lambdas, shared closures, `static` lambdas, untyped parameters with a target type and
> lambdas inside loops and nested lambdas are implemented.

## Exercises

1. Declare a delegate Transform that takes an i32 and returns an i32, and a function 	riple that matches it.
2. Write pplyTo, which takes a Transform and a value, and call it with 	riple and 4. Which value does it return?
