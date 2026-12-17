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