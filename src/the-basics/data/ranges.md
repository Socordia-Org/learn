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
The grammar is in the [grammar reference](../../reference/grammar.md).

Example:

```sc
using int as i32;

func main() -> int {
  return 42;
}
```

As you can see in the sample above the alias type can be used as if it were a normal integer.

## Typical errors

A range is an array, not a single number. Assigning it to an `i32` gives `Type mismatch: declared 'i32' but value is
'ImmutableArray`1'`. Loop over the range with `for`, or read one element of it with an index:

```sc
func main() {
    let r = 1..4;
    let x: i32 = r; // error: Type mismatch
}
```

The bounds of a range have to be integers. A range of decimals such as `1.0..4.0` is rejected with `A range needs integer
bounds`.

## Exercises

1. Write a `for` loop that prints the numbers from `10` down to `1`.
2. Write a function that returns the sum of the numbers from `1` to `100`.

{{#quiz ../../../quizzes/ranges.toml}}
