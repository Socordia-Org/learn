## Unit Of Measure Types

A unit of measure type can gives a literal a typed unit. So you can use it to ensure that you are working with the right number unit. 

To define a simple unit type:

The grammar is in the [grammar reference](../../reference/grammar.md).

A simple example for a definition and usage of an unit type:
```sc
unit seconds of f32;
unit minutes of f32;

func main() {
    let duration = 12<seconds>;
    
    print("The duration is: " + duration); // prints the duration with the unit measurement type
    print(toMinutes(duration)); // convert the duration to minutes and print with the unit type 
}

func toMinutes(value: unit seconds) -> unit minutes {
    return value / 60;
}
```

### Unit groups

A `unit_group` names a family of units. The first unit of the list is its base unit, and `unit` followed by the group
name stands for that unit:

```sc
unit_group mass of f64 { kg; g; lb; oz; } prefixed

unit kg of f64;
unit g of f64;
unit lb of f64;
unit oz of f64;

func weigh() -> unit mass { let two: unit mass = 2<kg>; return two; }
```

The group name is not a type of its own: a `unit mass` value is a `kg` value, so it converts like any other unit. A group
whose list is followed by `prefixed` also allows a prefix on its members (see [Prefix units](#prefix-units)). The group name works in every
module that imports the one that declares the group, so `unit mass` is usable in a program that only references the library.

Units are always written after `unit`. A plain name in a type position only names a .NET type, so `A` or `B`, which are
units of the standard library, stay free for a type parameter such as `ValueTuple<A, B>`.

You can automatically convert a unit to another unit by providing conversion rules:

```sc
unit seconds of f32;
unit minutes of f32;

rules for seconds {
    to minutes(x: unit seconds): unit minutes { return x / 60; }
    from minutes(x: unit minutes): unit seconds { return x * 60; }
}
```

Each rule is a function. Its parameter is the source unit and its return type is the target unit. `to` and `from` only describe the direction. The `from` rule is optional: without it, there is no conversion back.

`to` converts from the unit of the rule to the other one, and `from` converts back. Without a `from` rule, there is no conversion back.

### Composite units

Units can be combined with `/` (division) and `*` (multiplication). A composite unit is written in a type and in a literal in the same way:

```sc
let speed : unit km/h = 12<km/h>;
let work : unit kg*m = 3<kg*m>;
```

The compiler gives each composite unit a name built from its parts: `/` becomes `_Per_` and `*` becomes `_Times_`. So `km/h` is named `Km_Per_H` and `kg*m` is named `Kg_Times_M`. You don't need to write these names yourself. The one exception is a product of one unit with itself: it adds the power and is named like the superscript form, so `m*m` is `m²` (`M2`).

A composite unit is a unit of its own. It is not automatically equal to its parts, so `km/h` needs conversion rules to become `km` or `h`.

Multiplying two units builds their composite unit, so a product made from variables is the same type as the written form. Units of the same name add their powers, which is the unit the superscript names:

```sc
unit m of f64;
unit s of f64;

func area(a: unit m, b: unit m) -> unit m² {
    return a * b; // unit m², named M2
}

func speed(d: unit m, t: unit s) -> unit m*s {
    return d * t; // unit m*s, named M_Times_S
}
```

`m * m` is `m²` (`M2`), `m² * m` is `m³` (`M3`), and the written forms `unit m*m`, `unit m²` and `12<m*m>` all name that one type. Different units are not converted first: `m * cm` is `M_Times_Cm`, not a metre. A product only has conversion rules if the unit is declared, so in a program that references the standard library `cm * cm` is the declared `cm²` and converts to `m²`, while `1<m*cm> + 1<cm²>` stays an error.

Dividing two units is not implemented yet: `a / b` still reports that there is no operator for the two units. The written form `unit km/h` and the literal `12<km/h>` work, because they name a composite unit of their own.

### Squared and cubed units

A unit name may carry the superscripts `²` and `³`, so an area and a volume read the way they are written:

```sc
unit m of f64;
unit m² of f64;

func doubled(area: unit m2) -> unit m² { return area + area; }
```

The superscript is only a convenience for reading. `m²` and `m2` are the **same** unit: the name is stored with the
digits, so one declaration serves both spellings, and declaring both is a duplicate. The superscript has to follow a
letter — a name does not start with `²`.

The type that carries a unit gets an ASCII name anyway, so other languages can name it: `m²` is the type `M2`.

A superscript belongs to a unit name. An ordinary declaration — a variable, a function, a field, a parameter — may not
carry one; `let x² = 1;` is an error.
### Prefix units

A unit name may carry a decimal prefix. `kW`, `cm`, `mg` and `GHz` need no declaration of their own:

```sc
unit_group power of f64 { W; } prefixed

unit W of f64;

func toWatts() -> unit W {
    let kilowatts: unit kW = 2<kW>;
    let watts: unit W = kilowatts;
    return watts; // 2000 W
}
```

The compiler splits the name into the prefix and the rest unit, and builds the type and both conversion rules from
the factor of the prefix. The type is named with the prefix written out: `kW` is `KiloWatt`, `cm` is `CentiMetre` and
`mW` is `MilliWatt`. That is what keeps `mW` (MilliWatt) and `MW` (MegaWatt) apart.

The prefixes are `k` (10³), `M` (10⁶), `G` (10⁹), `T` (10¹²), `m` (10⁻³), `c` (10⁻²), `d` (10⁻¹) and `n` (10⁻⁹). There
is no `µ` and no binary prefix; `KiB` and `MiB` are written out in the standard library.

Two rules keep the split safe:

- **Only inside a family.** The rest of the name has to be a member of a `unit_group` with `prefixed`. A name such as
  `min` therefore stays the unit of time, and not Milli + `in`.
- **A declaration wins.** If the unit is declared, the declared type is used and no unit is built. Two families that
  would build the same type (`kW` and `kwatt` both read as `KiloWatt`) are a compiler error, not a silent choice.

A prefixed unit converts against the unit the prefix is put on, so it reaches the base unit of the family through that
unit's own rules. `kWh` is `k` + `Wh`, and `Wh` is 3600 J, so `1<kWh>` is 3 600 000 J.

In the standard library the families of `Socordia.Base.Units` are already `prefixed`, so `2<kW>`, `12<cm>` or
`500<mg>` work in any program that references it, without an `import`.

> **Limit:** a prefix on a squared or cubed unit scales the whole unit, not its side. `cm²` is declared in the library
> as 10⁻⁴ m²; a name the library does not declare, such as `nm³`, would read as 10⁻⁹ m³.

### Pixel

`px` is declared as a unit of its own (`12<px>` works), but it has no rule to a length: how large a pixel is
depends on the device, and the library will not assume a density. A program that converts between pixels and
centimetres writes the rule with its own density:

```sc
rules for px {
    to cm(x: unit px): unit cm { return x / 960 * 2.54; } // 960 px per inch
}
```

{{#quiz ../../../quizzes/unit-types.toml}}

## Exercises

1. Declare the units seconds and minutes of 32 and a function that converts 12<seconds> into minutes.
2. Call the conversion with a plain 32 value instead of a seconds value. What does the compiler report?
