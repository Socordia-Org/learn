# Casting

A value is often stored where a type other than its own is expected: a variable has a declared type, a parameter has
one, a field has one. Socordia converts a number to a wider type on its own. Every other conversion is an error, because
it would lose information or is not implemented yet.

## Implicit widening

A narrower number fits a wider one without losing anything, so the compiler widens it without being asked:

| from | to |
| --- | --- |
| `i8` | `i16`, `i32`, `i64`, `f32`, `f64` |
| `i16` | `i32`, `i64`, `f32`, `f64` |
| `i32` | `i64`, `f32`, `f64` |
| `i64` | `f32`, `f64` |
| `u8` | `f32`, `f64` |
| `u16` | `f32`, `f64` |
| `u32` | `f32`, `f64` |
| `u64` | `f32`, `f64` |
| `f32` | `f64` |

An unsigned integer reaches only the floats today, because the runtime backend cannot zero extend it into a wider
integer (see the known limitations below).

The value keeps its value and takes the type of the place it is stored in:

```scs
func widenInDeclaration() -> i64
{
    let value: i64 = 3;
    return value;
}
```

`3` is an `i32`, so it is widened to the `i64` the variable was declared with. The reverse direction is not implicit:
`let small: i32 = value;` reports `Type mismatch: declared 'i32' but value is 'Int64'`, because an `i64` does not fit an
`i32` without losing information.

## Where a value is widened

The conversion happens at every place a value is stored, and at every operator that takes two numbers:

```scs
public class Counter includes Constructor
{
    let mut Count: i64;
}

func twice(value: i64) -> i64
{
    return value + value;
}

func examples()
{
    let declared: i64 = 3;                  // the declared type
    let mut assigned: i64 = 0;
    assigned = 7;                           // the assignment
    let called = twice(3);                  // the parameter of the call
    let counter = Counter::new(2);          // the parameter of the constructor
    counter.Count = 5;                      // the field
    let values = i64[1];
    values[0] = 9;                          // the element of an array
}

func returned() -> i64
{
    return 3;                               // the return type
}
```

A property written through its setter is widened the same way, so a setter of an `i64` property accepts `s.Size = 5;`.

## Widening inside an operator

Two numbers of different types are widened to a common type before the operator runs, so `i64 + i32` adds two `i64` and
the result keeps the wider type:

```scs
func mixedArithmetic() -> i64
{
    let base: i64 = 10;
    return base + 1;
}
```

The common type is the narrowest one both operands fit, which is the type C# picks as well:

| left | right | result |
| --- | --- | --- |
| `i32` | `i64` | `i64` |
| `i32` | `f32` | `f32` |
| `i32` | `f64` | `f64` |
| `i64` | `f64` | `f64` |
| `f32` | `f64` | `f64` |

Two integers never promote to a float, because that would lose precision without a word. A pair that has no common
integer type — `u8` with `i16`, `u32` with `i32`, `u64` with `i64` — is reported instead:

```text
Cannot apply '+' to 'Byte' and 'Int16': they have no common type
```

A promotion that is not needed keeps the type of the value as it is: two `i32` are added as two `i32`, and the sum is
an `i32` again.

A comparison takes the same promotion, so a variable of any numeric type compares with a narrower literal:

```scs
func mixedComparison() -> bool
{
    let base: i64 = 5;
    return base > 1;
}
```

## Boxing into `obj`

A value type reaches `obj` through a box, which the compiler emits as well. The value keeps its runtime type, so a
member call through `obj` reaches the override of the type that was boxed:

```scs
func describe(value: obj) -> string
{
    return value.ToString();
}

func boxIntoParameter() -> string
{
    return describe(42);        // "42"
}
```

An `obj` variable holds a boxed value the same way:

```scs
func boxIntoObject() -> string
{
    let boxed: obj = 42;
    return boxed.ToString();    // "42"
}
```

A reference value also assigns to `obj` without a conversion: a `string`, an interface value, a class instance or an
array. Its runtime type is kept, so `let item: obj = "a"; item.ToString();` returns `"a"`:

```scs
func referenceIntoObject() -> string
{
    let item: obj = "a";
    return item.ToString();     // "a"
}
```

`value as obj` works too; a value type is boxed on the way.

## A derived reference fits its base

A reference of a derived type is stored where the base type is expected without any conversion, because it already is
that base type. Reading a `System.IO.MemoryStream` where a `System.IO.Stream` parameter is expected works that way.

## `as`

`as` asks the runtime for a type, and what happens when the value does not have it depends on the sort of type:

| target | behaviour |
|---|---|
| a class or an interface | the reference itself, or `none` when the runtime type does not fit |
| a value type | the box is unpacked; a box of another type throws `InvalidCastException`, because a value type has no `none` |
| `obj` | a value type is boxed on the way |

```scs
public struct Point
{
    let X: i32;
}

public class Box
{
    let Size: i32;
}

func unbox(value: obj) -> i32
{
    let point = value as Point;     // the box is unpacked

    return point.X;
}

func downcast(value: obj) -> Box
{
    return value as Box;            // or none when it is another type
}

func boxed(value: Point) -> obj
{
    return value as obj;            // boxed
}
```

`none as Box` stays `none`, and `none as Point` is an error, because a value type has no `none` to hold.

## What is not converted

- **Narrowing numbers.** `i64` into an `i32`, `f64` into an `i32`, `i32` into a `u32`. The compiler reports a
  `Type mismatch` instead of guessing, and writing the conversion is not possible yet.
- **An unsigned integer into a wider integer.** `u8`, `u16` and `u32` reach only the floats, so `let wide: i64 = small;`
  with `small: u32` reports a `Type mismatch` for now.
- **`char`.** It is not one of the numeric types, so it is not converted anywhere.
- **A number and a unit.** A `f64` does not become a unit of measure type on its own; a unit literal such as `12<km/h>`
  or a conversion rule between two units is needed instead.

## Custom conversions

A type declares its own conversions with `operator func implicit` and `operator func explicit`. An `implicit` conversion
runs wherever a value of the source type is stored in a place of the target type, so `let w: Wrap = 2.5;` calls it. An
`explicit` conversion runs only with `as`, so the same assignment is a type mismatch:

```scs
public struct Wrap includes Constructor
{
    let V: f64;
}

implement Wrap
{
    operator func implicit(v: f64) -> Wrap
    {
        return Wrap::new(v);
    }
}

func wrapped() -> f64
{
    let w: Wrap = 2.5; // the implicit operator runs
    return w.V;
}
```

The conversion operators are described in [Operator Overloading](../../extended/operator-overloading.md#conversions).

## Known limitations

- **Zero extension of an unsigned integer.** The runtime backend cannot widen a `u8`, `u16` or `u32` into a wider
  integer, so those conversions are refused while compiling instead of being emitted. Signed integers, `u64` and the
  floats convert as listed above.
- **No explicit narrowing.** There is no cast that turns a wide number into a narrow one, so a value that does not fit
  is an error with no way around it yet.

{{#quiz ../../../quizzes/casting.toml}}

## Exercises

1. Write a function that declares a variable i64 with the value 3 and returns it. Explain why the i32 literal is accepted.
2. Assign an i64 variable to an i32 declaration. Which error does the compiler report and why?
