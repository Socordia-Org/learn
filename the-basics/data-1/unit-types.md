## Unit Of Measure Types

A unit of measure type can gives a literal a typed unit. So you can use it to ensure that you are working with the right number unit. 

To define a simple unit type:

```ebnf
<unit_def> ::= "unit" <name> "of" <primitiveType> ";"
```

A simple example for a definition and usage of an unit type:
```sc
unit seconds of f32;
unit minutes of f32;

func main() {
    let duration = 12<seconds>;
    
    print("The duration is: " + duration); // prints the duration with the unit measurement type
    print(toMinutes(duration)); // convert the duration to minutes and print with the unit type 
}

func toMinutes(value: unit seconds): unit minutes => value / 60;
```

You can automaticly convert a unit to another unit by providing conversion rules:

```sc
unit seconds of f32;
unit minutes of f32;

rules for seconds {
    to minutes(x: unit seconds): unit minutes { return x / 60; }
    from minutes(x: unit minutes): unit seconds { return x * 60; }
}
```

Each rule is a function. Its parameter is the source unit and its return type is the target unit. `to` and `from` only describe the direction. The `from` rule is optional: without it, there is no conversion back.

> **Status:** This syntax is a draft and not implemented yet.

### Composite units

Units can be combined with `/` (division) and `*` (multiplication). A composite unit is written in a type and in a literal in the same way:

```sc
let speed : unit km/h = 12<km/h>;
let work : unit kg*m = 3<kg*m>;
```

The compiler gives each composite unit a name built from its parts: `/` becomes `_Per_` and `*` becomes `_Times_`. So `km/h` is named `Km_Per_H` and `kg*m` is named `Kg_Times_M`. You don't need to write these names yourself.

A composite unit is a unit of its own. It is not automatically equal to its parts, so `km/h` needs conversion rules to become `km` or `h`.

> **Status:** Parsing and naming of composite units work. Using a composite unit in a literal does not compile yet, because the code generation for unit literals is still missing.
### Squared and cubed units

A unit name may carry the superscripts `²` and `³`, so an area and a volume read the way they are written:

```sc
unit m of f64;
unit m² of f64;

func doubled(area: unit m2): unit m² { return area + area; }
```

The superscript is only a convenience for reading. `m²` and `m2` are the **same** unit: the name is stored with the
digits, so one declaration serves both spellings, and declaring both is a duplicate. The superscript has to follow a
letter — a name does not start with `²`.

The type that carries a unit gets an ASCII name anyway, so other languages can name it: `m²` is the type `M2`.

A superscript belongs to a unit name. An ordinary declaration — a variable, a function, a field, a parameter — may not
carry one; `let x² = 1;` is an error.