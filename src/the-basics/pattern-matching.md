# Pattern Matching

A pattern describes the shape a value can have. `match` tries the patterns of its arms in order and runs the first arm
whose pattern fits the value. The `is` operator asks whether a value fits one pattern, and can bind the matching part
to a name. Both work on the values of the language: numbers, strings, `bool`, enums, tuples, structs, classes and the
cases of a union.

This page shows the patterns. The conditional statement and the guards of an arm are described in
[Conditional](../extended/conditional.md).

## Constants and ranges

A constant pattern matches one value, and a range pattern matches every value between its bounds. `_` matches anything
and is usually the last arm:

```sc
public func describe(value: i32) -> i32 {
    let r = match value {
        0 => 10,
        1..10 => 20,
        10.. => 30,
        _ => 40,
    };
    return r;
}
```

A string constant works the same way: `"a" => 1` matches the text `a`.

## Tuples

A tuple pattern names each part of a tuple. Names bind the parts, and a constant checks a part:

```sc
public func sum(p: (i32, i32)) -> i32 {
    let r = match p {
        (0, 0) => 10,
        (0, y) => 20,
        (x, 0) => 30,
        (x, y) => x + y,
    };
    return r;
}
```

`sum((2, 3))` returns `5`, because no arm before the last one fits.

## Properties

A property pattern names fields of a struct or class and matches their values. Like a tuple, it can bind a field to a name:

```sc
public struct Point {
    let X: i32;
    let Y: i32;
}

public func score(p: Point) -> i32 {
    let r = match p {
        { X: 0, Y: value } => value,
        { X: x, Y: y } => x + y,
    };
    return r;
}
```

A property pattern can also name the type, as in `Point { X: 0, Y: value }`, so it only matches that type.

## Enums

An enum pattern names one member. A `match` over an enum has to cover every member, or a `_` arm, as described in
[Conditional](../extended/conditional.md#exhaustiveness):

```sc
public enum Color { Red, Green, Blue }

public func paint(c: Color) -> i32 {
    let r = match c {
        Color::Red => 1,
        Color::Green => 2,
        Color::Blue => 3,
    };
    return r;
}
```

## Unions

A pattern for a union names the case it expects. With `case` in a `match` statement, each case binds the value of its
type, and the compiler checks that every case of the union is covered:

```sc
public class Circle { let radius: i32; }
public class Square { let side: i32; }
public union Shape(Circle, Square);

public func area(s: Shape) -> i32 {
    match (s) {
        case Circle c:
            return c.radius;
        case Square q:
            return q.side;
    }
}
```

A `match` over a union without the `Square` case is an error that names the missing variant: `missing variants: Square`.

## Testing with `is`

The union `Shape` from the previous section is used here. `is` checks one pattern and gives a `bool`. It can also bind the value, and the binding is visible inside the `if`:

```sc
public func measure(s: Shape) -> i32 {
    if (s is Circle c) {
        return c.radius;
    }

    return -1;
}
```

Without a binding, `s is Circle` only tests the type. The binding is not visible after the `if`, and not in its `else`
branch.

## `none`

`none` is a pattern too. It matches an absent reference, and `_` matches the others. Here `C` is a class:

```sc
public class C {
    let X: i32;
}

public func check(c: C) -> i32 {
    let r = match c {
        none => 1,
        _ => 2,
    };
    return r;
}
```

For an option or a result, use the methods described in [Option and Result](option-and-result.md) instead.

## Exercises

1. Write a `match` that returns a text for the values `0`, `1`, `2` to `9`, and any other number.
2. Write a function that takes a `(i32, i32)` tuple and returns `true` only when both parts are equal, using a tuple
   pattern with the same name twice is not allowed. Which pattern works instead?
