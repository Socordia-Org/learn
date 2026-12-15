## Strings

A string is a `string`, the text type of the runtime. A value is written as a literal or built from other values:

```sc
let name : string = "Socordia";
```

### Members

A string is a value like a number, so its members are reached with a dot. The ones that are used most often:

| Member | Result |
|---|---|
| `Length` | the number of characters |
| `ToUpper()` | the text in upper case |
| `ToLower()` | the text in lower case |
| `Trim()` | the text without leading and trailing spaces |
| `Contains(text)` | whether the text occurs in the string |
| `ToString()` | the string itself |

```sc
func shout(text: string) -> string {
    return text.ToUpper();
}

func isFourCharactersLong(text: string) -> bool {
    return text.Length == 4;
}
```

`Length` is a property, so it is read without parentheses. An array has a `Length` as well, but it counts the elements
instead of the characters.

### Joining text

`+` joins a string with a value of any type. The value on the other side of the `+` is asked for its text:

```sc
func label(count: i32) -> string {
    return "count=" + count;
}
```

`label(42)` returns `"count=42"`. `ToString()` is what the compiler calls for the value, so a type that declares its own
`ToString` decides how it appears in the text — the `ToString` mixin of the standard library builds it from the type
name and the fields:

```sc
public struct Point includes ToString {
    let X: i32;
    let Y: i32;
}

func text(p: Point) -> string {
    return "point: " + p;
}
```

`text(Point::new(1, 2))` returns `"point: Point(1, 2)"`.

A join runs from left to right, and the result is a string again, so its members are reached on the expression:

```sc
func width(value: i32) -> i32 {
    return ("v=" + value).Length;
}
```

`width(7)` returns `3`, because `"v=7"` has three characters.

### Values in text

`value.ToString()` returns the text of a single value, which is the same text `+` would use:

```sc
func textOfSeven() -> string {
    let value = 7;
    return value.ToString();
}
```
