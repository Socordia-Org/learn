# Functions

## Functions

A piece of code can be combined as a function. A function can expect parameters and can return a value. The simplest function is the `println` function to print a message to the output stream (for example the console).

The syntactic structure of a function:

```ebnf
<parameter> ::= "out"? <name> ":" <typename> ("=" <expression>)?
<params_parameter> ::= "..." (<name> ":" <typename> | <typename>)
<parameter_list> ::= <parameter> ("," <parameter>)* ("," <params_parameter>)? | <params_parameter>
<type_parameter> ::= <name> ("=" <typename>)?
<type_parameters> ::= "<" <type_parameter> ("," <type_parameter>)* ">"
<type_constraint> ::= <name> ":" <typename>
<function_definition> ::= <modifier>* "func" <name> <type_parameters>? "(" <parameter_list>? ")"
                          ("->" <typename>)? ("where" <type_constraint> ("," <type_constraint>)*)?
                          ("{" <body> "}" | "=>" <expression> ";")
```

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

To give a return type, you put `->` before the type. If you don't provide a return type it will be automaticly deduces. If the function has multiple return statements in branches the compiler tries to find the nearest common type except for System.ValueType and System.Object.

```sc
func getMyLovedNumber() -> i32 {
    return 2;
}

let lovedNumber = getMyLovedNumber(); // this will be 2
```

You can also use a shorthand syntax to define a function that directly return its body:

```sc
func awnser() => 42;
```

This sample declares a discriminated union and automaticly deduces the type for the function `deducingTest`. The return type will be deduces to `Expr`.

```sc
type Expr = | Literal()
            | Unary();

func deducingTest() {
    if true {
        return Unary::new();
    }
    
    return Literal::new();
}
```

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
[Generics](data-1/generics.md).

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

A generic function can give its type parameters default type arguments; see [Generics](data-1/generics.md).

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

## Delegate

A delegate declaration is a type safe function pointer. It names a signature, and every function or lambda with that
signature can be stored in a variable of the delegate type:

```ebnf
<delegateDecl> .= <modifiers> "delegate" <signature> ";"
```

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

> **Status:** expression and block lambdas, shared closures, `static` lambdas, untyped parameters with a target type and
> lambdas inside loops and nested lambdas are implemented.

## Expression trees

An expected `Expression<Func<...>>` receives the lambda as a tree of its body instead of a delegate. The tree describes
the computation, and it runs only when the program compiles and calls it. This feature is experimental, so the project
selects `experimental` as its language version:

```sc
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
