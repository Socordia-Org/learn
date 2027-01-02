# Operator Overloading

Operator Overloading gives you the ability to write prettier code. Instead of writing functions you write operators.

> 💡 Overloaded operators should not have side-effects.

## Overloadable Operators

### Unary

| Kind       | Operators | Names          |
|------------|-----------|----------------|
| Arithmetic | - %       | neg percentage |
| Bitwise    | ~         | bitwise_not    |
| Logical    | !         | logical_not    |
| Memory     | * &       | deref addrof   |
| Other      | ?         | unpacking      |
| Other      | default   | default        |

`default` takes no operand. It is declared without parameters and gives the value `default(T)` returns for its type:

```sc
public struct Money includes Constructor
{
    let Value: i32;

    operator func default() -> Money
    {
        return Money::new(7);
    }
}

func probe() -> i32 {
    let m: Money = default(Money);
    return m.Value;
}
```

`probe()` returns `7`. Without the declaration, `default(Money)` is the zeroed value, which is `0` here.

### Binary

| Kind                | Operators          | Names                                                        |
|---------------------|--------------------|--------------------------------------------------------------|
| Arithmetic          | + - * / %          | add sub mul div mod                                          |
| Compound assignment | += -= *= /=        | add_assign sub_assign mul_assign div_assign                  |
| Bitwise and shift   | ^ & \| << >>       | exclusive_or bitwise_and bitwise_or left_shift right_shift   |
| Logical             | && \|\|            | bitwise_and bitwise_or                                       |
| Power               | **                 | power                                                        |
| Comparisons         | == != < <= > >=    | equality inequality less_than greater_than less_equal greater_equal |
| Tolerance           | ~==                | approx_equality                                              |

## Shifts, power and bitwise operators

`<<` and `>>` shift integers (`i32`, `u32`, `i64` and `BigInteger`, including the literal suffixes such as `1l` or
`1ul`). A right shift of a signed type keeps the sign, and a right shift of an unsigned type fills with zeros. Shifts
bind looser than `+` and tighter than comparisons: `1 + 1 << 2` is `(1 + 1) << 2`, and `1 << 2 > 3` is `(1 << 2) > 3`.

`**` raises a number to a power for `i32`, `i64` and `f64`; `^`, `&` and `|` are bitwise exclusive or, and/or, and
`~` is bitwise not. A type can overload shifts, power and bitwise not by declaring `operator func left_shift(...)`,
`operator func right_shift(...)`, `operator func power(...)` and `operator func bitwise_not(...)`:

```sc
public struct Bits includes Constructor
{
    let Value: i32;

    operator func left_shift(lhs: Bits, count: i32) -> Bits
    {
        return Bits::new(lhs.Value << count);
    }

    operator func right_shift(lhs: Bits, count: i32) -> Bits
    {
        return Bits::new(lhs.Value >> count);
    }
}
```

A compound assignment such as `p += q` calls the overloaded `add_assign` of the type when it declares one; `-=`, `*=`
and `/=` use `sub_assign`, `mul_assign` and `div_assign`.

Conversions are declared with `implicit` and `explicit`, as described in [Casting](../the-basics/data/casting.md#custom-conversions).

## Comparing floating-point values with `~==`

Floating-point values rarely compare equal after arithmetic, so `0.1 + 0.2 == 0.3` is `false`. The `~==` operator
compares within a tolerance and is declared as `approx_equality`. It is built in for `f64`, `f32` and `decimal`, and
the base library imports it into every program, so no `import` is needed:

```sc
func main() {
    let sum = 0.1 + 0.2;
    print(sum ~== 0.3);                                  // true

    let big = 1000000000000.0 + 1.0;
    print(big ~== 1000000000000.0);                      // true, the tolerance is relative

    print(10.00m ~== 10.00000001m);                      // true
    print(10.00m ~== 10.01m);                            // false, a cent is outside the tolerance
}
```

The tolerance is relative for `f64` (one part per billion of the left operand) and `f32` (one part per ten thousand),
and absolute for `decimal` (one ten-millionth). `NaN` is never equal to anything, and infinities are equal only to the
same infinity. `-0.0` and `0.0` are equal.

`Approx<T>` gives control over the tolerance. `Approx.Rel` and `Approx.Abs` build a value with an epsilon, and two
values compare with `~==` using the tolerance of the left operand:

```sc
let close = Approx<f64>::Abs(1.0, 0.001) ~== Approx<f64>::Abs(1.0005, 0.001);    // true
```

`ToleranceUlps` compares by the number of representable values between the operands instead of a distance. `Epsilon` is
then the number of units in the last place that still count as equal, so `1.0` and its next larger double are equal with
an epsilon of `1.0` and not with `0.0`:

```sc
let close = Approx<f64>::new(1.0, 1.0, Approx<f64>::ToleranceUlps) ~== Approx<f64>::new(1.0000000000000002, 1.0, Approx<f64>::ToleranceUlps);  // true
```

An exact `==` on `f64`, `f32` or `decimal` is reported as warning SOC044, and the editor offers a quick fix that
replaces the `==` with `~==`. There is no `!~==`, so `!=` is not offered the quick fix; write `!(a ~== b)` instead.

### Conversions

A type declares `implicit` and `explicit` conversions with `operator func implicit(...)` and
`operator func explicit(...)`. An `implicit` conversion runs wherever a value of the source type is stored in a place
of the target type, so `let w: Wrap = 2.5;` calls the operator. An `explicit` conversion runs only with `as`, and an
implicit one runs with `as` too.

`Approx<f64>` and `Approx<decimal>` convert explicitly in both directions: `x as Approx<f64>` wraps a number with the
default tolerance, and `a as f64` reads the number back. The tolerance is lost on the way back, so the conversion is
never implicit, and `let a: Approx<f64> = 1.0;` is a type mismatch.

```sc
let a = 1.0 as Approx<f64>;
let back = a as f64;   // 1.0
```

### Dictionaries and sets

`Approx` is a tolerance comparison, and it is not an equivalence: two values can each be within the tolerance of a third
and still differ. A lookup by hash then misses entries that compare equal. Warning SOC045 reports an `Approx` written as
the key of `Dictionary` or `HashSet`. The rule sees the key type in the text, so a comparer passed to the constructor is
not checked.

## Operator call syntax

An operator of a declared type is called with the symbol it is declared under: `myPoint + other` calls `op_Addition`,
`-p` calls `op_UnaryNegation`. Both operands stand in the declaration — like C#, an operator is a static function and
takes what it is applied to.

`==` and `!=` are two declarations. A type that overloads `==` has to declare `equality`; without `inequality`, `a != b`
is a compiler error rather than the negation of `==`.

You can also overload the `implicit` operator to make your type implicit castable. The argument is the value to cast from and the return value is the result.

Overloaded operators are functions with the `operator` modifier and the name has to be one of the list above.
They are written in an `implement` block, because an operator belongs to the type it is defined for. The
compiler emits them under the runtime's CIL name (for example `add` becomes `op_Addition`).

Here is a simple example of a `Point` struct.

```sc
public struct Point includes Constructor {
    let X : i32;
    let Y : i32;
}

implement Point {
    operator func add(lhs : Point, rhs : Point) -> Point {
        return Point::new(lhs.X + rhs.X, lhs.Y + rhs.Y);
    }

    operator func neg(p : Point) -> Point {
        return Point::new(-p.X, -p.Y);
    }
}
```

```sc
func main() {
    let p = Point::new(42, 5);
    let negP = -(p + p);

    print(p);
    print(negP);
}
```

## Pipeline

`value |> f(args)` passes `value` as the first argument of `f`. A chain of calls then reads in the order its steps run,
instead of from the inside out.

```sc
func trim(s : string) -> string {
    return s;
}

func parse(s : string, scale : i32) -> i32 {
    return s.Length * scale;
}

func main() {
    let input = "  abc  ";

    // The same as parse(trim(input), 10)
    let result = input |> trim() |> parse(10);
    print(result);
}
```

The pipe is rewritten to a plain call before the code is checked, so `input |> trim() |> parse(10)` is the call
`parse(trim(input), 10)`. If the value on the left does not fit the first parameter, the error is the one of that call.
The right side has to be a function call.

The formatter lays a pipeline out with each step on a line of its own, and the steps after the first sit one level
deeper. To keep the chain on one line, set `socordia_pipe_style = inline` in `.editorconfig`. A pipe inside the
arguments of a call stays on that line.

```sc
let result = input
    |> trim()
    |> parse(10);
```

## Operator Precedence

An operator binds tighter the higher it appears in this table. Operators in the same row are on one level, so
`a + b + c` groups to the left.

| level | operators                        | description                          |
| ----- | -------------------------------- | ------------------------------------ |
| 1     | `= += -= *= /= <->`              | assignment, shortcuts, swap          |
| 2     | `\|>`                            | pipe                                 |
| 3     | `\|\| or`                        | logical or, short-circuiting         |
| 4     | `&& and`                         | logical and, short-circuiting        |
| 5     | `& \|`                           | bitwise and, bitwise or              |
| 6     | `== !=`                          | equality, inequality                 |
| 7     | `< <= > >=`                      | comparisons                          |
| 8     | `as`                             | casting                              |
| 9     | `..` `..<`                       | range, exclusive range               |
| 10    | `<< >>`                          | shifts                               |
| 11    | `+ -`                            | addition, subtraction                |
| 12    | `* / %`                          | multiplication, division, percentage  |
| 13    | `** ^`                           | exponent, exclusive or               |
| 20    | `.` `::`                         | member access, member of a type      |

The conditional expression `c ? a : b` sits at level 1 with assignment and is looser than every binary operator.
Unary operators bind tighter than every binary one, so `-a * b` is `(-a) * b`. From the tightest unary operator to
the loosest: `$` (19), `&` and `^` (18), `!` and `-` (17), then the literal suffixes such as `u` or `i` (16).

Because `&&` binds tighter than `||`, `a || b && c` is `a || (b && c)`. And because a comparison binds tighter than
both, `a < b && c < d` is `(a < b) && (c < d)` and needs no parentheses of its own.

`.` and `::` share the highest level (20) and are left-associative, so `System.IO.BinaryWriter::new(...)` reads as
`((System.IO).BinaryWriter)::new(...)`, a qualified type and its static member. `Type::new(...).Member()` reads as
`(Type::new(...)).Member()`: a member is called on the new instance, not a type joined with a member of a call result.

## Exercises

1. Write a structure called `Vector2` and implement all necessary operators that can be applied to a Vector
2. Which operators cannot be overloaded?
3. Why you don't want to overload the memory operators on a `Vector2` struct?
4. What should operators definitly not do and why?

{{#quiz ../../quizzes/operator-overloading.toml}}
