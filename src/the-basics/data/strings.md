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

### Interpolated strings

A string literal can embed values with `$name` or with `${expression}`. A string without `$` followed by a name or `{` is
a plain string:

```sc
func greet(name: string) -> string {
    return "hello $name";
}

func sum(a: i32, b: i32) -> string {
    return "sum: ${a + b}";
}
```

`greet("Ada")` returns `"hello Ada"`, and `sum(2, 3)` returns `"sum: 5"`. The expression in `${...}` can be any expression,
and quotes or braces inside it do not end the string.

A hole can name a width and a format, as in C#. The width comes after a comma and a negative width pads on the right.
The format comes after a colon:

```sc
func cell(name: string) -> string {
    return "[${name,6}]";
}

func hex(value: i32) -> string {
    return "${value:X}";
}
```

`cell("ab")` returns `"[    ab]"`. `hex(42)` returns `"2A"`. Formats are the ones of the value's type, so `F2` on a
number follows the culture of the machine.

A dollar sign that is not followed by a name or `{` is text. To write a dollar sign before a name, escape it with `\$`:

```sc
func costs() -> string {
    return "costs \$5";
}
```

`costs()` returns `"costs $5"`.

Interpolation builds the text with the handler of the runtime, which formats each value as it is appended. This is the
same as `+` for the result, but without the intermediate strings.

A custom handler is a struct marked with `@System.Runtime.CompilerServices.InterpolatedStringHandler`. It provides a
constructor taking `literalLength` and `holeCount`, plus `AppendLiteral(value: string)` for the literal parts and
`AppendFormatted<T>(value: T)` for the holes. A parameter of that struct type receives the handler that the
interpolated string fills, so its methods run instead of building a `string`:

```sc
@System.Runtime.CompilerServices.InterpolatedStringHandler
public struct Counter
{
    let Appends: i32;
}

implement Counter
{
    constructor(literalLength: i32, holeCount: i32)
    {
    }

    public func AppendLiteral(value: string)
    {
    }

    public func AppendFormatted<T>(value: T)
    {
    }
}

func consume(text: Counter) -> i32 {
    return 0;
}

func example() -> i32 {
    let name: string = "world";
    return consume("hello $name");
}
```

The handler struct carries the emitted `InterpolatedStringHandlerAttribute`; the compiler passes the handler to the
call instead of a formatted string.

### Values in text

`value.ToString()` returns the text of a single value, which is the same text `+` would use:

```sc
func textOfSeven() -> string {
    let value = 7;
    return value.ToString();
}
```

## Typical errors

A string is immutable, so changing a `let` string fails with SOC037. Build a new string instead, or declare it with `let mut`:

```sc
func main() {
    let name: string = "Socordia";
    name = "other"; // error SOC037: 'name' is immutable; declare it with 'let mut' to assign it.
}
```

`Length` is a property and is read without parentheses. `Trim()`, `ToUpper()` and the other methods are called with them.

## Exercises

1. Write a function that returns the text of a name in upper case, with the spaces at both ends removed.
2. Write a function that takes a name and returns `"Hello, " + name`. Call it with your own name.

{{#quiz ../../../quizzes/strings.toml}}
