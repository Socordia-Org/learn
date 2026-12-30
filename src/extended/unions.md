# Unions

A union holds a value of one of several types, so a function can accept a closed set of types without the caller
casting. Socordia uses the same declaration form as C#.

> 💡 A union of existing types can also be written inline without a declaration, as a
> [Disjunction Type](disjunction-types.md) like `string | i32`.


The grammar is in the [grammar reference](../reference/grammar.md).

```sc
class Circle {
    let radius: i32;
}

class Square {
    let side: i32;
}

union Shape(Circle, Square);
```

`Shape` does not declare cases of its own: `Circle` and `Square` stay the types they are, and the union only says that
a value of either type fits into it. That is the difference to a class hierarchy — nothing is derived, nothing is
generated below `Circle` or `Square`.

## What the compiler emits

Following the .NET union pattern, a union declaration becomes a struct that stores its content as a single object
reference:

```csharp
[Union] public struct Shape
{
    public Shape(Circle value) => Value = value;
    public Shape(Square value) => Value = value;

    public object? Value { get; }
}
```

Concretely that means:

- one public constructor per case type, so a value is built with `Shape::new(circle)`,
- a `Value` getter that reaches the content, typed `object`,
- `ToString` and `GetHashCode`, which pass the call on to the content,
- the `System.Runtime.CompilerServices.UnionAttribute` that marks the type as a union.

A value type among the case types is boxed when it enters the union, because the content is stored as a reference.

> 💡 `Value` is emitted as its getter `get_Value`; Socordia does not write property metadata yet, so a C# consumer sees
> a method, not a property. See [implemented.md](https://github.com/Socordia-Org/Socordia/blob/main/docs/implemented.md).

> 💡 A zero-initialized union has no content, and `ToString`/`GetHashCode` pass the call to that missing content. Give a
> union a value through one of its constructors before reading it.

## Unions of memory

A memory union declares its fields in braces and lets them overlap in memory:

```sc
public union Color {
    let value: u32 = 0;
    let mut R: u8 = 0;
}
```

The number after `=` is the field's offset (`FieldOffset`), not an initializer. Both fields above sit at offset `0`;
without `= n` a field also defaults to offset `0`. The compiler emits a value type with explicit layout
(`LayoutKind.Explicit`), so writing `R` changes the low byte of `value`. Different offsets place fields apart in the
same struct:

```sc
public union Sprite {
    let Full: i32 = 0;
    let mut Left: u16 = 0;
    let mut Right: u16 = 2;
}
```

A memory union is constructible like a struct: `Color::new()` creates the zero-initialized value, and the generated
field constructor takes one value per field. It is a plain explicit-layout struct — unlike the type union above it gets
no `[Union]` attribute or `Value` accessor.

## Exercises

1. Declare two classes `CircleU` and `SquareU`, and a union `ShapeUnion` of both. Create a `ShapeUnion` from a `CircleU` and
   return it from a function. (The names carry a `U` so they do not clash with the classes of the inheritance exercises.)
2. Add a third class `TriangleU` to the union. What changes in the declaration?

{{#quiz ../../quizzes/unions.toml}}
