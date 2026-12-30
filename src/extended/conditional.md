# Conditional

This page covers the two ways to choose between code paths: the `if` statement and the `match` expression. The
ternary `? :` gives a value in a single line.

## If-Statements

```ebnf
<if_statement> ::= "if" <condition> "{" <trueBody> "}" ("else" "{" <falseBody> "}")?
```

```sc
func main() {
    let isHappy = true;

    if isHappy {
        print("You are happy.");
    }
    else {
        print("You are not happy");
    }
}
```

Exactly one of the two bodies runs.

## Ternary expression

A conditional expression chooses between two values with `? :`:

```sc
func label(count: i32) -> string {
    return count > 0 ? "positive" : "not positive";
}
```

Nested ternaries are right-associative, so `x < 0 ? -1 : x == 0 ? 0 : 1` reads `x < 0 ? -1 : (x == 0 ? 0 : 1)`.

## Match

`match` chooses a branch by the value of its subject. Each arm has a pattern and a value. The `_` arm matches everything
that no other arm matched:

```sc
public func describe(value: i32) -> string {
    let text = match value {
        0 => "zero",
        1..10 => "small",
        _ => "other",
    };
    return text;
}
```

A pattern can be a constant, a range (`1..10`), a tuple, a property pattern, or a type pattern for a union.

`match` can also be a statement. Its arms are written with `case`, and `default` is the fallback:

```sc
public func classify(value: i32) -> i32 {
    match (value) {
        case 0:
            return 10;
        case 1..10:
            return 20;
        default:
            return 30;
    }
}
```

### Guards

An arm can carry a `when` condition. The arm only matches when the pattern fits and the condition is `true`. If the
condition is `false`, the next arm is tried:

```sc
public func guard(v: i32) -> i32 {
    let r = match v {
        _ when v > 10 => 1,
        _ => 2,
    };
    return r;
}
```

### Exhaustiveness

A `match` that has to produce a value must cover every case. For `bool` that means `true` and `false`, for an enum every
member, and for a union every variant. Without a `default` or `_` arm the compiler reports the missing values:

```sc
public enum Color { Red, Green, Blue }

public func paint(c: Color) -> i32 {
    let r = match c {
        Color::Red => 1,
        Color::Green => 2,
        Color::Blue => 3,
    };
    return r;
}
```

If `Blue` is left out, the compiler reports `missing values: Blue`.

## Exercises

1. Why would you use a `match` instead of an `if` statement with several `else` branches?

{{#quiz ../../quizzes/conditional.toml}}