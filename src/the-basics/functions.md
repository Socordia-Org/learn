# Functions

## Functions

A piece of code can be combined as a function. A function can expect parameters and can return a value. The simplest function is the `println` function to print a message to the output stream (for example the console).

The syntactic structure of a function:

```ebnf
<parameter> ::= <name> ":" <typename> ("=" <expression>)?
<params_parameter> ::= "..." (<name> ":" <typename> | <typename>)
<parameter_list> ::= <parameter> ("," <parameter>)* ("," <params_parameter>)? | <params_parameter>
<type_parameters> ::= "<" <name> ("," <name>)* ">"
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

A default can only be left out at the end of the argument list: the arguments are assigned in order, so
`greet("Peter")` fills `name` and lets the default of `thisIsUseless` apply:

```sc
func greet(name: string, thisIsUseless: bool = false) -> string {
    return "Morning, " + name;
}

greet("Peter"); // the bool keeps its default
```

Named arguments (`greet(name = "Peter")`) are not part of the language yet.

Optional arguments have to be after mandatory arguments.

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

A lambda reads the local variables of the function it is written in. The value is copied when the lambda is created, so a
later change of the variable is not seen by the lambda:

```sc
func captured() -> i32 {
    let offset: i32 = 10;
    let add = (x: i32) => x + offset;
    return add(5);
}
```

`captured()` returns `15`.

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

Not yet supported: a block body (`() { ... }`), assigning to a variable of the enclosing function from inside a lambda,
and seeing a later change of a captured variable. A `static` prefix that forbids captures is planned, see the lambda
proposal.
