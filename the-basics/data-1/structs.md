## Structs

### Declaring structs
A struct is something like a wrapper for different values. It is a value type and allocated on the stack (in .NET, this can differ for other backends). A struct can only contain values. 

The syntactic structure of a struct:
```ebnf
<struct_value> ::= "let" <name> ":" <typename> ";"
<struct_declaration> ::= <modifier>? "struct" <name> "{" <struct_value>* "}"
```

An automatic constructor will be generated for the struct to initialize all fields. A struct also always has a
parameterless constructor, so `Point::new()` builds the instance with zeroed fields even when the struct declares a
constructor of its own.

A simple example:
```sc
public struct Point {
    let X : i32;
    let Y : i32;
}
```

### Working with structs

To create an instance of a struct you have to call the constructor. 

```sc
let p = Point::new(5, 8);
let empty = Point::new();
```

The first line creates a new instance of the struct `Point` and calls the constructor to initialize the field `X` with
5 and the field `Y` with 8. The second one uses the parameterless constructor, which leaves every field at zero.

To index an instance of a struct by one of its fields, use the `.`-operator.

```sc
print(p.X);
print(p.Y);
```

### A struct is a value type

The value lives where it is stored, not behind a reference. Two consequences follow, and both are the difference to a
class:

- `default(Point)` and `let p: Point = default;` give the zeroed value, never `none`.
- A member that writes a field changes the value it was called on. A parameter is a copy, so a call on a parameter
  changes only that copy.

```sc
public struct Counter {
    let N: i32;
}

implement Counter {
    constructor(n: i32) {
        N = n;
    }

    func Bump() {
        N = N + 1;
    }
}

func count() -> i32 {
    let mut counter = Counter::new(41);

    counter.Bump();

    return counter.N; // 42
}
```
