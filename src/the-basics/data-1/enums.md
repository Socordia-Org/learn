# Enumerations

An enumeration can give a specific range of numbers a name.

The structure of an enumeration:

```ebnf
<enum_value> ::= <number>
<enum_member> ::= <name> ("=" <enum_value>)?
<enum_declaration> ::= <modifiers> "enum" <name> "{" (<enum_member> ("," <enum_member>)* ","?)? "}"
```

A simple example:

```sc
public enum ConsoleColor {
    Red = 0,
    Green = 1,
    Blue = 2
}
```

If you leave out the value the compiler assigns the value automatically based on the index.

## Members and equality

An enum member is written with the enum's name, two colons and the member name. The value can be stored, passed as an
argument and returned like any other value of the enum's type:

```sc
func paint(color: ConsoleColor) -> string {
    if color == ConsoleColor::Green {
        return "green";
    }
    return "other";
}

func main() {
    let chosen = ConsoleColor::Red;
    println(paint(chosen));
}
```

Two values of the same enum compare with `==` and `!=` by their underlying numeric value.

Exercises

1. Declare an enum for representing the gender of a person and write a `Person` class with a gender field.
2. What can enums be used for?
3. Which values can hold an enum?

{{#quiz ../../../quizzes/enums.toml}}
