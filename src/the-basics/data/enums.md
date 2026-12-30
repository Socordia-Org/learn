# Enumerations

An enumeration can give a specific range of numbers a name.

The structure of an enumeration:

The grammar is in the [grammar reference](../../reference/grammar.md).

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
`set { ... }`). See [The implement construct](../../extended/oop/implement.md) for extension
members on other types.

A mixin can also add extension members to an enum, either with `enum Color includes SomeMixin` or with
`implement Color includes SomeMixin`. See [Mixins](../../mixins/using.md) for the mixin syntax, target
kinds and restrictions on enum targets.

Exercises

1. Declare an enum for representing the gender of a person and write a `Person` class with a gender field.
2. What can enums be used for?
3. Which values can hold an enum?

{{#quiz ../../../quizzes/enums.toml}}

## String enumerations

An enumeration with `string` as its base type gives each member a text value. The CLR has no enum with text values, so
the compiler turns the enum into a class: every member is a fixed instance that carries its text in `Value`.

```sc
enum Color : string {
    Red = "red",
    Green = "green"
}

func isRed(color: Color) -> bool {
    return color == Color::Red;
}

func main() {
    let same = isRed(Color::Red);
    let text = Color::Green.Value;
}
```

`==` and `!=` compare the text, so two members with the same text are equal. `Color::Green.Value` is `"green"`.

Every member needs a text value. The compiler reports these cases:

- `String enum member 'Red' needs a text value.` for a member written without `= "…"`.
- `String enum value 'same' is used by more than one member.` when two members share a text.
- `String enum 'Color' cannot include mixins.` for an `includes` clause on a string enum.

Pattern matching, `switch`, serialization and parsing from text are not part of string enums yet.

## Bitfields

A `bitfield` is an enumeration of flags. Each member is a literal value, usually one bit, and two members combine with
`|` into a value of the bitfield's own type:

```sc
bitfield Flags {
    Read = 1,
    Write = 2,
    Execute = 4
}

func combined() -> i32 {
    let flags = Flags::Read | Flags::Write;
    return flags; // 3
}
```

`&` and `^` work on two values of the same bitfield in the same way. A plain `enum` does not take `|`: combining two of
its values is a compile error (`No operator '|'`). Use `bitfield` when the values are meant to be combined.

## Typical errors

A member that the enum does not declare fails with `Purple not found`. Check the spelling against the declaration:

```sc
public enum Color { Red, Green, Blue }

func main() {
    let c: Color = Color::Purple; // error: Purple not found
}
```

An enum is not a number. Arithmetic on an enum value fails with `No operator '+' for 'Color' and 'Int32'`. Compare the
values with `==` instead.

## Exercises

1. Declare an enum `Size` with the members `Small`, `Medium` and `Large`, and write a function that returns `true` for `Large`.
2. Declare an enum for the days of the week and print the value `Monday`.
