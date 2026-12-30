# Functions

## Functions

A piece of code can be combined as a function. A function can expect parameters and can return a value. The simplest function is the `println` function to print a message to the output stream (for example the console).

The syntactic structure of a function:

The grammar is in the [grammar reference](../reference/grammar.md).

A quick example:

```sc
func printHello() {
    println("Hello!");
}
```

When you want to pass arguments to a function, do it like this:

```sc
func greet(name: string) {
    println("Morning, " + name + "!");
}

greet("Bob");
```

To give a return type, you put `->` before the type. A function without a return type returns nothing, so a `return` with a value needs a declared type.

```sc
func getMyLovedNumber() -> i32 {
    return 2;
}

let lovedNumber = getMyLovedNumber(); // this will be 2
```

You can also use a shorthand syntax to define a function that directly returns its body. The `:` gives the return type:

```sc
func answer(): i32 -> 42;
```

A union declares a type that holds one of several classes. Here the return type `Expr` is the union, and each branch returns one of its classes:

```sc
class Literal {}
class Unary {}

union Expr(Literal, Unary);

func create(nested: bool) -> Expr {
    if nested {
        return Unary::new();
    }

    return Literal::new();
}
```

The union is explained in [Unions](../extended/unions.md).

For default values, just define them in the head of the function like so:

```sc
func greet(name: string = "Oh no it's nameless :c") -> none {
    println("Morning, " + name + "!"); 
}

greet(); // this will be "Morning, Oh no it's nameless :c!"
```

The default is stored on the declaration and the call site takes it from there, so a library can provide it to a
program that references it.

A function can declare its own type parameters after its name and constrain them after the return type:

```sc
private static func myCoolFunction<T>(smth: T) -> T where T: GameObject {
    // code...
}
```

A generic function is called with explicit type arguments (`identity<i32>(7)`) or with the arguments inferred from the
call's arguments (`identity(8)`). A method in an `implement` or class/struct body can be generic the same way, and
generic methods of .NET types such as `System.HashCode::Combine<i32, i32>(1, 2)` or `System.Array::Empty<i32>()` can be
called (explicitly or with inferred type arguments where possible).

Generic **types** of the runtime such as `List<string>` can be used in a function's parameters, return type and body; see
[Generics](data/generics.md).

In a positional call, a default can only be left out at the end of the argument list: the arguments are assigned in
order, so `greet("Peter")` fills `name` and lets the default of `thisIsUseless` apply. Named arguments can also skip an
optional parameter in the middle; see [Named arguments](#named-arguments).

```sc
func greet(name: string, thisIsUseless: bool = false) -> string {
    return "Morning, " + name;
}

greet("Peter"); // the bool keeps its default
```

### Named arguments

A call can name an argument with `name: value` instead of relying on its position:

```sc
func greet(name: string, greeting: string = "Morning", thisIsUseless: bool = false) -> string {
    return greeting + ", " + name;
}

greet(name: "Peter"); // "Morning, Peter"
greet(greeting: "Evening", name: "Peter"); // "Evening, Peter"
```

Named arguments bind to the parameter of that name. Named arguments may be written in any order, while positional
arguments have to come before all named arguments. A named argument can omit an optional parameter anywhere in the
list: in the example above `greet(name: "Peter")` leaves both optional parameters with their defaults. The same works
for a required parameter after an optional one:

```sc
func scale(value: i32 = 1, factor: i32) -> i32 {
    return value * factor;
}

scale(factor: 3);    // value uses 1, factor is 3
scale(2, factor: 3); // value is 2, factor is 3
```

Arguments are still evaluated exactly once and in the order they are written, even when named arguments reorder them.
Overloads are chosen using the names and types; a generic call can infer its type arguments from named arguments
(`identity(value: 9)`), and a named `params` argument passes the whole array (`spread(values: [4, 5], prefix: 1)`).
Named arguments work for free functions, constructors, instance and static methods, delegate calls and imported .NET
members, including their optional parameters.

The compiler reports unknown names (`No parameter named '...'`), a parameter given twice
(`Parameter '...' is already given`), a missing required parameter (`Missing required argument '...'`), a positional
argument after a named one (`A positional argument cannot follow a named argument`) and too many arguments
(`Too many arguments for this function`). A method whose metadata does not provide parameter names reports
`The function does not provide parameter names`. The written value is also what `@CallerArgumentExpression` receives,
without the `name:` part.

### Caller information

`@CallerArgumentExpression("parameter")` fills a string parameter with the source text of the argument the caller wrote
for that parameter, and `@CallerArgumentName("parameter")` fills it with the identifier the caller passed:

```sc
import System.Runtime.CompilerServices;

func describe(value: i32, @CallerArgumentExpression("value") expression: string = "") -> string
{
    return expression;
}

func report(value: i32, @CallerArgumentName("value") name: string = "") -> string
{
    return name;
}

func main()
{
    let invoice_total = 3;
    println(describe(1 + 2));       // 1 + 2
    println(report(invoice_total)); // invoice_total
}
```

The parameter carrying the attribute has to be a `string` with a default, and the attribute takes a string literal naming a
parameter of the same signature. An explicit argument overrides the filled value. `@CallerArgumentExpression` gives the
text of a comparison, sum or named argument value; `@CallerArgumentName` gives an identifier name and leaves the default
in place for an expression such as `first + second`. Caller information also works on instance and static methods, and
a call may omit the trailing parameter carrying the attribute.

A generic function can give its type parameters default type arguments; see [Generics](data/generics.md).

Optional parameters do not have to come after mandatory ones, but a positional call has to supply every argument
before the one it wants; named arguments can skip optional parameters (see [Named arguments](#named-arguments)).

A function can also be overloaded. That means an other function that has the same same but different parameter types.

Here is a simple example:

```sc
func printNumber(num: i32) {
    print(num);
}

func printNumber(num: f32) {
    print(num);
}

```

A function that produces a sequence lazily with `yield return` is an iterator; see [Iterators](iterators.md).

{{#quiz ../../quizzes/functions.toml}}

## Params parameter

A parameter written with three dots collects the arguments a call passes beyond the fixed ones. It is declared as an
array of its element type, so the body reads it like any other array:

```sc
func first(...values: i32) -> i32 {
    return values[0];
}

func withPrefix(prefix: i32, ...values: i32) -> i32 {
    return prefix + values[0];
}

func main() {
    let a = first(7, 8, 9);         // 7
    let b = withPrefix(100, 5);     // 105
    let c = first();                // an empty array; reading it would fail
}
```

Only the last parameter of a signature may be a params parameter. The name is optional — `func ignore(...i32)` is the
same parameter without a name, and the body cannot read it then.

## Parameter destructuring

A parameter can name the parts of a tuple instead of one value. The names in parentheses are bound in order from the
argument before the body runs, the same as `let (x, y) = pair;` does in a body:

```sc
func difference((x, y): (i32, i32)) -> i32 {
    return x - y;
}

func main() {
    let d = difference((10, 4)); // 6
}
```

The number of names must match the number of elements. A mismatch is a compile error at the parameter. Destructuring
is the same for a tuple value in a `let` statement: `let (x, y) = pair;` works for a tuple variable as well as for a
tuple literal.

## Out parameter

An `out` parameter lets a function write into a variable of its caller. The function assigns to the parameter, and the
caller passes the variable without writing `out` at the call:

```sc
func setFive(out value: i32) {
    value = 5;
}

func main() {
    let number: i32 = 0;
    setFive(number);
    println(number); // 5
}
```

An `out` argument has to be a variable, not an arbitrary expression. Out parameters work on free functions, members and
interface members. Iterator and async-iterator functions cannot have one; see [Iterators](iterators.md#limits).

## Typical errors

A call has to pass every argument the function declares. The compiler reports a missing argument with SOC041:

```sc
func add(a: i32, b: i32) -> i32 {
    return a + b;
}

func main() {
    let s = add(1); // error SOC041: 'add' takes 2 argument(s) but 1 were given.
}
```

The argument has to match the parameter type. A `string` passed to an `i32` parameter gives
`No matching overload of 'double' for the given argument types`.

A function without a return type returns nothing. Assigning its result to a variable with a type gives
`Type mismatch: declared 'string' but value is 'Void'`. Declare a return type if the function should return a value.

An unknown function name gives `Function missing not found`. Check the spelling and the imports.

## Exercises

1. Write a function `area` that takes a width and a height and returns their product.
2. Write a function `greet` that takes a name with a default of `"guest"` and prints it. Call it once without an argument.
