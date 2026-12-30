## Tuples

A tuple is like an anonymous struct. It can hold values but it doesn't have a name. Tuples can be used to map or return multiple values. A tuple can hold up to 8 values. 

Here is a simple example:

```sc
let myTuple : (i32, bool) = (42, true);
```

```sc
func doSomething() -> (i32, string) {
    return (1, "Some Error Occured");
}
```

A tuple expression needs two or more values: `(42)` is a parenthesised value, not a tuple. Each element is read by its
position with `Item1` up to `Item8`:

```sc
func pair() -> (i32, bool) {
    return (42, true);
}

func number() -> i32 {
    let t = pair();
    return t.Item1;
}
```

`number()` returns `42`. A tuple is a `ValueTuple` of the .NET runtime, so C# code can use the same values.

## Named elements

An element can have a name, written `name: value` in a tuple expression and `name: Type` in a tuple type. A named
element is read by that name, and positional access stays available:

```sc
let point: (x: i32, y: i32) = (x: 1, y: 2);
let sum = point.x + point.y;
let first = point.Item1;
```

- Names must be unique within a tuple. A repeated name is an error.
- A tuple expression with names must match the names of the declared tuple type. A tuple expression without names takes
  the names of its declared type: `let p: (x: i32, y: i32) = (1, 2);` is valid, and `let p: (x: i32, y: i32) = (a: 1, b: 2);` is an error.
- Names take part in compatibility. `(x: i32, y: i32)` and `(i32, i32)` are different types for a conversion.
- The names are kept in the metadata of the return value, as `TupleElementNamesAttribute`, so another assembly reads them
  back.
- A named element can be read on a local variable, a parameter, a field of a type, or the result of a call to a function.
  Names of parameters and fields of another assembly are not read yet.

The element names do not change the runtime value. Such a tuple is still a `ValueTuple`.

## `sizeof`

`sizeof(Type)` gives the size of an unmanaged type in bytes as an `i32`:

```sc
sizeof(i32);         // 4
sizeof((i32, i64));  // 16, including padding
```

A tuple is laid out like the matching `ValueTuple`, including padding between fields. `sizeof` only accepts unmanaged
types; a managed type such as `string` is an error: `sizeof needs an unmanaged type, but 'string' is managed`.

## Typical errors

A tuple element is read by its position, `Item1` up to `Item8`. A position that does not exist fails with
`Type 'ValueTuple`2' has no member 'Item3'`, because the tuple above has two elements.

A tuple expression needs two or more values. `(42)` is a number in parentheses, not a tuple.

## Exercises

1. Write a function that returns a tuple of a name and an age, and read both elements back in `main`.
2. Write a tuple with the named elements `x` and `y`, and read `y` by its name.

{{#quiz ../../../quizzes/tuples.toml}}
