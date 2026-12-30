# Conditional Flow

What would a program be without any decisions? Really boring. Socordia has the `if` statement for choosing between code paths, and the [`match` expression](../extended/conditional.md#match) for choosing by the value of a subject. But what is a condition and conditional control flow? Let's figure it out.

## Conditions

A condition always evaluates to `true` or `false`. Conditions can be combined with relational operators. Here is a list:

| operator | description                                                                                    |
| -------- | ---------------------------------------------------------------------------------------------- |
| ! not    | The logical not operator inverts the result. `true => false` and `false => true`               |
| && and   | The logical and combines two conditions. It evaluates to true only if both conditions are true |
| \|\| or  | The logical or operator evaluates to true if one of the operands are true                      |

The word forms `and` and `or` are the same operators as `&&` and `||`, so pick whichever reads better.

## Short-Circuit Evaluation

`&&` and `||` evaluate the left side first and skip the right side when the left side already decides the result.
A false left side of an `&&` never evaluates its right side, and a true left side of an `||` never does. That is what
makes a guard work:

```sc
func isBigRatio(value : i32) -> bool {
    // When value is 0 the comparison fails, so the division is never reached.
    return value != 0 && 100 / value > 10;
}
```

The left side of an `&&` therefore has to be the check that makes the right side safe, not the other way around.
Note that `&&` binds tighter than `||`, so `a || b && c` reads `a || (b && c)`. Use parentheses when you mean the
other grouping. The full order is listed under
[operator precedence](../extended/operator-overloading.md#operator-precedence).

## If-Statements

If-statements allow you to branch the flow of control.

Here is the syntactic structure of a full if-statement:

```ebnf
<if_statement> ::= "if" <condition> "{" <trueBody> "}" ("else" "{" <falseBody> "}")?
```

If only one statement is given for the body the curly braces can be left out.

Here is a simple example:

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

Exactly one of the two bodies runs. The `then` body ends where the `else` body begins, so a `then` body that falls through skips the `else` body and continues after the `if`.

## A condition known at compile time

When the condition is already known, only the branch that runs is compiled and the other one is left out entirely, so it does not even have to be valid code:

```sc
func main() {
    if (true) {
        print("always");
    }
    else {
        nothing_to_see_here();
    }
}
```

The same applies to a statement behind a `return`, `throw`, `break` or `continue` in the same block: it never runs, so it is not compiled. That is why a `return` inside an `if` does not disturb the code after the `if`, and why unreachable code does not need to type-check.

## Ternary expression

A conditional expression chooses between two values with `? :` instead of an `if` statement:

```sc
let label = count > 0 ? "positive" : "not positive";
```

The condition is a boolean and the branches produce the expression's type. Nested ternaries are right-associative, so
`x < 0 ? -1 : x == 0 ? 0 : 1` reads `x < 0 ? -1 : (x == 0 ? 0 : 1)`. The `?` of a ternary is recognized when a value and
`:` follow; a standalone postfix `?` such as `hello?` is a different operator.

Throwing an exception leaves the current function; see [Exceptions](exceptions.md).

{{#quiz ../../quizzes/conditional-flow.toml}}
