## Structs

### Declaring structs
A struct is something like a wrapper for different values. It is a value type and allocated on the stack (in .NET, this can differ for other backends). A struct can only contain values. 

The syntactic structure of a struct:
The grammar is in the [grammar reference](../../reference/grammar.md).

A struct may carry a primary constructor, and a struct without members ends with a semicolon:

```sc
public struct Size(width: i32, height: i32);

public struct Marker;
```

The parameters become read-only properties, like a [primary constructor](../../extended/oop/constructors.md) of a class.

`includes Constructor` adds a constructor that takes all fields, see
[Constructors](../../extended/oop/constructors.md#constructor-from-the-fields). A struct also always has a
parameterless constructor, so `Point::new()` builds the instance with zeroed fields even when the struct declares a
constructor of its own.

A simple example:
```sc
public struct Point includes Constructor {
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
    let mut N: i32;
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

A field or a property is written the same way: the compiler takes a pointer to the value, so the write reaches the value
instead of a copy of it.

```sc
func reset(p: Point) -> i32 {
    p.X = 0;            // the copy the function received

    return p.X;         // 0
}

func clear() -> i32 {
    let mut point = Point::new(5, 8);

    point.X = 0;

    return point.X;     // 0
}
```

A property runs on the same pointer, so `point.Doubled` and `point.Shifted = 4` work on a local and on a parameter
alike.

## Typical errors

A struct without a constructor that matches the arguments gives `No constructor of 'Point' matches the given arguments`.
With `includes Constructor` pass one value for each field, or use `Point::new()` for the zeroed value.

A parameter is a copy, so a field change in a function does not reach the caller. A field declared with `let` cannot be
changed from outside, and the compiler reports `Field 'X' is not mutable`. Declare the field with `let mut` when it has to
change.

## Exercises

1. Declare a struct `Size` with the fields `Width` and `Height`, and create one with the values `3` and `4`.
2. Write a function that takes a `Size` and returns its area, then call it with the struct from the first exercise.

{{#quiz ../../../quizzes/structs.toml}}
