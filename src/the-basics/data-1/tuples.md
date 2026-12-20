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

## `sizeof`

`sizeof(Type)` gives the size of an unmanaged type in bytes as an `i32`:

```sc
sizeof(i32);         // 4
sizeof((i32, i64));  // 16, including padding
```

A tuple is laid out like the matching `ValueTuple`, including padding between fields. `sizeof` only accepts unmanaged
types; a managed type such as `string` is an error: `sizeof needs an unmanaged type, but 'string' is managed`.