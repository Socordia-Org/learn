# Loops

Now I will introduce you the concept of loops. A loop can repeat code. There are several kind of loops but we will start with the simplest loop - The `while` loop.

## While Loops

The while loop is a head-controlled loop. That means that the body will only be executed if the condition is true, otherwise the body will be skipped.

Here is the syntactic structure:

```ebnf
<while_loop> ::= "while" <condition> "{" <body> "}"
```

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

The struture:

```ebnf
<do-while> ::= "do" <statements> "while" <condition> ";"
```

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

A for loop can be used to iterate over arrays/iterators. To repeat code for a given number of iterations you can use ranges.

The definition of a for-loop:

```ebnf
<for_loop> ::= "for" <name> "in" <iterable> "{" <body> "}"
```

A simple example to repeat code:

```sc
for x in 1..12 {
    print("index: " + x);
}
```

You can also use ranges to reverse the direction of the loop:

```sc
for x in 12..1 {
    print("index: " + x);
}
```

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

```ebnf
<label> ::= <name> ":"
<labeled_loop> ::= <label> "while" <condition> "{" <body> "}"
<jump> ::= ("break" | "continue") [<name>] ";"
```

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

> Note: `for` loops are not compiled yet, so the `for` syntax above is not available until array support is added.
## Exercices

1. Write a program to calculate the factorial of a given number with a while loop.
2. Would it be possible to solve this problem with a for loop?
