# Loops

Now I will introduce you the concept of loops. A loop can repeat code. There are several kind of loops but we will start with the simplest loop - The `while` loop.

## While Loops

The while loop is a head-controlled loop. That means that the body will only be executed if the condition is true, otherwise the body will be skipped.

Here is the syntactic structure:

The grammar is in the [grammar reference](../reference/grammar.md).

Here is a simple example:

```sc
func main() {
    let mut number = 42;

    while number > 0 { //only execute if number is greater than zero
        print(number); //prints the number

        number = number + 1; //increses number by 1
    }
}
```

## Do-While Loops

The do-while loop is a foot-controlled loop. The body will always be executed and stops if the condition is false.

The structure:

The grammar is in the [grammar reference](../reference/grammar.md).

A simple example that counts up and always runs the body at least once:

```sc
func main() {
    let mut count = 0;
    do {
        count = count + 1;
        print(count);
    } while count < 3;
}
```

Because the condition is checked after the body, the body runs at least once, even when the condition is false from the start.

## For-Loop

A for loop walks a range, which is the way to repeat code a given number of times.

The definition of a for-loop:

The grammar is in the [grammar reference](../reference/grammar.md).

A simple example to repeat code:

```sc
for x in 1..12 {
    print("index: " + x);
}
```

Both bounds belong to the range, so `1..12` runs twelve times — `1` and `12` included. The order of the bounds gives the
direction, so the same range written the other way round counts down:

```sc
for x in 12..1 {
    print("index: " + x);
}
```

`12..1` also runs twelve times, from `12` down to `1`. When both bounds are equal the body runs once.

The bounds are evaluated a single time, before the first iteration, so a call in a bound does not run again per step:

```sc
for x in 1..limit() {
    print(x);
}
```

`continue` skips the rest of the iteration and goes on with the next value of the loop variable, and `break` leaves the
loop — both work the way they do in every other loop.

```sc
for x in 1..12 {
    if (x > 5) { break; }
    if (x == 3) { continue; }
    print(x);
}
```

The body is one statement, so the braces may be left out when it is a single line:

```sc
for x in 3..1 total = total + x;
```

The loop variable lives in the block that encloses the loop. A name that is already taken there is reported, so a loop
never shares a variable with the code around it by accident.

The loop variable is read-only. The body can read it, but assigning to it or changing it with a compound operator is an
error. Copy the value into a `let mut` variable when the body needs to change it:

```sc
for x in 1..3 {
    let mut total = x;
    total = total + 1;   // fine: total is a mutable copy
    // x = x + 1;        // error: Variable 'x' is not mutable
}
```

A range of units (`1<cm>..5<cm>`) is not supported yet; the bounds have to be integers.

## For over a collection

`for` also walks a collection whose type can be enumerated, such as an array, a `List<T>` or an `IEnumerable<T>`:

```sc
func main() {
    let values = [1, 2, 3];
    for value in values {
        print(value);
    }
}
```

The element type can be written explicitly after a colon: `for value: i32 in values`. The collection expression is
evaluated once before the first iteration, and `break` and `continue` work as in a range loop. For an asynchronous
sequence (`IAsyncEnumerable<T>`), use `await for x in stream { ... }` (or the spelling `for await x in stream { ... }`)
inside an `async` function; see [Async/Await](async-await.md).

## Break and Continue

`break` leaves the innermost loop immediately. `continue` skips the rest of the current iteration and starts the next one. Both only work inside a loop.

```sc
func main() {
    let mut number = 0;

    while number < 10 {
        number = number + 1;

        if number == 3 {
            continue; //skip the print for 3
        }

        if number == 7 {
            break; //stop the loop at 7
        }

        print(number);
    }
}
```

## Labeled Loops

When loops are nested, `break` and `continue` act on the innermost loop by default. To choose a different loop, give it a label: a name followed by a colon, placed before the loop keyword. Then `break` or `continue` take that name.

The structure:

The grammar is in the [grammar reference](../reference/grammar.md).

A simple example that leaves both loops when the inner one reaches 2:

```sc
func main() {
    let mut i = 0;

    outer: while i < 5 {
        i = i + 1;

        let mut j = 0;
        while j < 5 {
            j = j + 1;

            if j == 2 {
                continue outer; //next iteration of the outer loop
            }
        }
    }
}
```

A label must name a loop that encloses the jump. Using a label that does not exist is a compile error.


## Typical errors

`break` and `continue` only work inside a loop. Used anywhere else, the compiler reports `Break is only in loops allowed`:

```sc
func main() {
    break; // error: Break is only in loops allowed
}
```

A `while` loop stops when its condition is false. A condition that is always `true` never ends the loop, and the code
after it is unreachable, which the compiler reports with SOC006.

## Exercises

1. Write a program to calculate the factorial of a given number with a while loop.
2. Would it be possible to solve this problem with a for loop?

{{#quiz ../../quizzes/loops.toml}}
