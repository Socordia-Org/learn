# Variables

## Definition

A variable can hold a value. Variables are by default immutable to prevent from changing the value. If you want to change the value later you can declare the variable as mutable with `mut`.

The syntactic structure of a variable definition:

The grammar is in the [grammar reference](../../reference/grammar.md).

Sample of a variable definition:

```sc
let age = 42;
```

Socordia can automatically deduce the type of the variable but if you want to specify the type, here is how:

```sc
let name: string = "Bob";
```

You can also specify the type by a literal type specifier:

```sc
let pi = 3.1451d;
```

A list of all basic primitive datatypes can be found [here](../primitive-datatypes.md).

## Assignments

You can only assign mutable variables. If you try to change an immutable variable the compiler throws an error.

The syntactic structure of assignments:

The grammar is in the [grammar reference](../../reference/grammar.md).

A simple example:

```sc
let mut day = "Monday";
day = "Tuesday";
```

## Discarding a value

`_ = expression;` evaluates the expression and drops its result:

```sc
_ = compute();
```

The dropped result does not trigger an unused-value warning.

## Typical errors

Assigning to a variable that was declared without `mut` is the most common mistake. The compiler reports it with
diagnostic SOC037:

```sc
func main() {
    let count = 1;
    count = 2; // error SOC037: 'count' is immutable; declare it with 'let mut' to assign it.
}
```

Elements of an array follow the same rule. An array declared as `i32[]` is read-only, even when the variable is `let mut`:

```sc
func main() {
    let primes : i32[] = [2, 3, 5];
    primes[1] = 7; // error: Cannot assign to an element of an immutable array
}
```

An unused variable is not an error, but the compiler warns about it with SOC005. Use `_` to drop a value on purpose.

## Exercises

1. Declare a variable `total` that holds the sum of `2` and `3`, and print it. Why does the program fail if you write
   `total = 5;` afterwards without `mut`?
2. Declare an array of three numbers that you can change, and set its middle element to `9`.

## Scope and cleanup

Every block `{}` opens its own scope, and a variable declared in it is visible only inside that block. When the
block ends — normally or through `return`, `break`, `continue` or `throw` — the compiler calls the destructors of
the variables declared in it, in reverse declaration order. A variable whose type has no destructor is simply
dropped. See [Constructors, Destructors and Finalizers](../../extended/oop/constructors.md#destructor) for details.

### Using declarations

`using let` declares a read-only disposable resource for the rest of its enclosing block. The initializer must produce
a type that implements `System.IDisposable`; the resource is disposed when the block ends, even on `return`, `break`,
`continue` or `throw`. Multiple using declarations are disposed in reverse declaration order.

```sc
func read(path: string) -> string
{
    using let file = open(path);
    return file.ReadToEnd();
}
```

If the initializer evaluates to `none`, no dispose call is made. The binding cannot be reassigned. For block-scoped
disposal of values that need a separate nested block, the `#use(name = value) { ... }` macro remains available.

## Global variables

A `let` declared outside any function is a global variable, available to the whole program:

```sc
let answer: i32 = 42;
```

## Default values

`default` gives the zeroed value of the type expected at that place; `default(Type)` names the type explicitly. A
number becomes `0`, a `bool` becomes `false`, a reference becomes `none`, and a struct has all fields zeroed:

```sc
let count: i32 = default;
let name: string = default;          // none
let empty = default(string);         // none

func zero() -> i32 {
    return default;                  // the return type is i32
}
```

The type of a bare `default` comes from the declared type of the variable, the return type of the function or the
parameter type of the call. `default(string)` and `let name: string = default;` are the same value. For a type that
declares a `default` operator, `default(Type)` uses it; see [Operator Overloading](../../extended/operator-overloading.md).

## Destructuring

A type that includes the `Deconstruct` mixin hands its properties to variables of the caller. Instead of declaring one
variable per property and calling `Deconstruct` yourself, list the names in parentheses:

```sc
public struct Point includes Constructor, Deconstruct
{
    prop X: i32 { get; set; }
    prop Y: i32 { get; set; }
}

func main()
{
    let point = Point::new(3, 4);
    let (x, y) = point;

    println(x); // 3
    println(y); // 4
}
```

The values arrive in the order the properties are declared, and each name takes the type of its property. `Deconstruct`
is built with `$properties`, so a `let` field does not take part. The names are immutable like a plain `let`;
`let mut (x, y) = point;` makes them assignable. Writing a type is not allowed, because the type is the one of the
instance already.
