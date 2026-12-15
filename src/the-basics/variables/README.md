# Variables

## Definition

A variable can hold a value. Variables are by default immutable to prevent from changing the value. If you want to change the value later you can declare the variable as mutable with `mut`.

The syntatic structure of a variable definition:

```ebnf
<name> ::= [a-zA-Z_][a-zA-Z0-9_]*
<expression> ::= <literal> | ...
<variable_declaration> ::= "let" "mut"? <name> (":" <typename>)? = <expression> ";"
<destructuring_declaration> ::= "let" "mut"? "(" <name> ("," <name>)+ ")" "=" <expression> ";"
```

Sample of a variable definition:

```sc
let age = 42;
```

Back can automaticly deduce the type of the variable but if you want to specify the type, here is how:

```sc
let name: string = "Bob";
```

You can also specify the type by a literal type specifier:

```sc
let pi = 3.1451d;
```

A list of all basic primitive datatypes can be found [here](../../primitive-datatypes.md).

## Assignments

You can only assign mutable variables. If you try to change an immutable variable the compiler throws an error.

The syntactic structure of assignments:

```ebnf
<assignment> ::= <name> "=" <expression> ";"
```

A simple example:

```sc
let mut day = "Monday";
day = "Tuesday";
```

## Destructuring

A type that includes the `Deconstruct` mixin hands its fields to variables of the caller. Instead of declaring one
variable per field and calling `Deconstruct` yourself, list the names in parentheses:

```sc
public struct Point includes Deconstruct
{
    let X: i32;
    let Y: i32;
}

func main()
{
    let point = Point::new(3, 4);
    let (x, y) = point;

    println(x); // 3
    println(y); // 4
}
```

The values arrive in the order the fields are declared, and each name takes the type of its field. The names are
immutable like a plain `let`; `let mut (x, y) = point;` makes them assignable. Writing a type is not allowed, because
the type is the one of the instance already.
