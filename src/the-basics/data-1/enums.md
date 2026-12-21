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

## Members with `implement`

An enum cannot hold methods in the runtime. Functions and properties written in an `implement` block for an enum
therefore become extension members of the enum, both for an enum declared in the same compilation and for an enum of
a referenced assembly:

```sc
public enum Color {
    Red,
    Green,
    Blue
}

implement Color {
    func Next() -> Color {
        if self == Color::Red {
            return Color::Green;
        }
        if self == Color::Green {
            return Color::Blue;
        }
        return Color::Red;
    }

    prop IsRed: bool {
        get { return self == Color::Red; }
    }
}

implement System.DayOfWeek {
    func IsWeekend() -> bool {
        return self == DayOfWeek::Saturday || self == DayOfWeek::Sunday;
    }
}

func redAfterTwoSteps() -> bool {
    return Color::Green.Next().Next().IsRed;
}

func sundayIsWeekend() -> bool {
    return DayOfWeek::Sunday.IsWeekend();
}
```

The functions and properties are called on a value of the enum as if they were members of the enum type:
`Color::Green.Next()` and `Color::Green.IsRed`. Inside them `self` is the enum value they were called on. The compiler
emits them as extension methods and properties of a generated holder class (for example `ColorExtensions` for
`Color`); the enum type itself does not receive methods.

Only functions and properties can be added to an enum or another type from a referenced assembly. A property has no
backing field on the foreign type, so it needs its type and at least one accessor with a body (`get { ... }` or
`set { ... }`). See [The implement construct](../../extended/oop/classes.md#the-implement-construct) for extension
members on other types.

A mixin can also add extension members to an enum, either with `enum Color includes SomeMixin` or with
`implement Color includes SomeMixin`. See [Mixins](../../mixins.md#using-a-mixin) for the mixin syntax, target
kinds and restrictions on enum targets.

Exercises

1. Declare an enum for representing the gender of a person and write a `Person` class with a gender field.
2. What can enums be used for?
3. Which values can hold an enum?

{{#quiz ../../../quizzes/enums.toml}}
