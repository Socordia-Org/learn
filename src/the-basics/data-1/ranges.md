## Ranges

A range has a lower and an upper bound, and it is a value: `1..200` is an array that holds the values between the
bounds.

```sc
for x in 1..200 { }          // 1, 2, 3, … 200 — both bounds included
for x in 1..<200 { }         // 1, 2, 3, … 199 — stops before the upper bound

let inclusive = 1..4;        // i32[] { 1, 2, 3, 4 }
let exclusive = 1..<4;       // i32[] { 1, 2, 3 }
let descending = 4..1;       // i32[] { 4, 3, 2, 1 }
let empty = 2..<2;           // i32[] { } — nothing, because the only value would be the upper bound
```

`..` includes the upper bound, `..<` excludes it. The values follow the order of the bounds: a lower bound above the
upper one counts down. Equal bounds give one value with `..` and none with `..<`. Both bounds are read once and must be
integers.

A range value is a plain array, so `Length` and `values[i]` work as on any other array. A `for` loop over a written
range does **not** build that array: the loop is lowered to a counter (a start value, a step of `1` or `-1` and a
comparison), so `for x in 1..1000000` allocates nothing and needs no LINQ reference in the output.

## Type Aliases

You can use a type by a custom name. This is called a type alias. (Currently type aliases are bound to the whole assembly/program)

The definition:
```ebnf
<type_alias> ::= "using" <identifier> "as" <identifier> ";"
```

Example:

```sc
using int as i32;

func main() -> int {
  return 42;
}
```

As you can see in the sample above the alias type can be used as if it were a normal integer.

{{#quiz ../../../quizzes/ranges.toml}}
