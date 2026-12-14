# Data

In this section you will learn how data can be structured and handled as different types.

## The number types

`u8`, `u16`, `u32`, `u64`, `i8`, `i16`, `i32`, `i64`, `f32` and `f64` are the integer and floating point types of the
runtime. `decimal` is the exact decimal type: it is a primitive of the language like `i32`, written without a
namespace, and it carries the arithmetic of `System.Decimal`.

```scs
func price() -> decimal
{
    return 1.5m;
}

func total(price: decimal) -> decimal
{
    return price + 2.25m;
}
```

A literal of a type is written with its suffix: `1024us` is a `u16`, `1.5f` a `f32`, `1.5m` a `decimal`. The suffix
names the type and is checked against its range, so `300ub` is an error instead of a wrapped number. A number that does
not fit its suffix is reported; a suffix never changes the value silently.

`decimal` is the type to use for money and any other value whose digits must stay exact: `0.1m + 0.2m` is `0.3m`,
which the floating point types cannot promise.
