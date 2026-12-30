## Nominal Types

A nominal type wraps one value in a type of its own. It has the same representation as the number it wraps, but the
compiler treats it as a different type, so a `CustomerId` cannot be mixed up with a plain `i64`:

```sc
nominal type CustomerId = i64;
nominal type Meters = f64;

func main() {
    let customer = CustomerId::new(42);
    let raw: i64 = customer.Value; // 42
}
```

`X::new(value)` creates the wrapper and `.Value` reads the wrapped number back. The `Value` is read-only.

The base type must be a number (`i8` to `u64`, `f32`, `f64`), `decimal`, `Half` or `Guid`. Other types, such as `string`,
are a compile error:

```sc
nominal type Label = string; // error: A nominal type can only wrap a number, decimal, Half or Guid, not 'string'
```

{{#quiz ../../../quizzes/nominal-types.toml}}
