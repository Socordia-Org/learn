# Primitive DataTypes

> 💡 Literals are case insensitive

| Example       | DataType | Description                                 | Literal     |
|---------------|----------|---------------------------------------------|-------------|
|               | obj      | Any Value                                   |             |
| true          | bool     | A boolean value: true or false              |             |
| 'c'           | char     | A single character                          |             |
| "hello world" | string   | A list of characters combined as one string |             |
| 255ub         | u8       | unsigned 8-bit (byte) integer               | `ub`        |
| 1024us        | u16      | unsigned 16-bit (short) integer             | `us`        |
| 10241024u     | u32      | unsigned 32-bit integer                     | `u` or `ui` |
| 10002222ul    | u64      | unsigned 64-bit (long) integer              | `ul`        |
| 127b          | i8       | signed 8-bit integer (-128 to 127)          | `b`         |
| -1024s        | i16      | signed 16-bit (short) integer               | `s`         |
| 10241024      | i32      | signed 32-bit integer                       |             |
| -10002222L    | i64      | signed 64-bit (long) integer                | `l`         |
| 1.23h         | f16      | A floating point number, half precision     | `h`         |
| 3.14f         | f32      | A floating point number                     | `f`         |
| 2.77d         | f64      | A floating point number, double precision   | `d`         |

## Typical errors

A literal without a suffix is an `i32`, even when the variable it is assigned to is larger. A larger number needs a
suffix, and the compiler says so:

```sc
func main() {
    let big: i32 = 3000000000; // error: '3000000000' does not fit an i32; add a suffix such as 'l' for a larger type
}
```

A suffixed literal has to fit its type. `200b` is an `i8`, which ends at `127`, so the compiler reports `The number does not fit 'SByte'`.

A floating point value is not converted to an integer. Assigning a `f64` to an `i32` gives `Type mismatch: declared 'i32' but
value is 'Double'`. Use a suffix of the matching type, or the `i32` literal, for the variable.

## Exercises

1. Declare a variable of type `i64` with the value `3000000000`, and print it. Why does the literal need the `l` suffix
   even though the variable is an `i64`?
2. Declare a `u8` with the largest value it can hold, `255`, and print it.

{{#quiz ../../quizzes/primitive-datatypes.toml}}
