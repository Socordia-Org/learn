# Using a mixin


A type lists its mixins in an `includes` clause, after its base class and interfaces (`:`):

```sc
public class Point includes Equality, Hashing {
    let X: i32;
    let Y: i32;
}
```

After `includes` — and right after the name of a class, struct, interface, enum or union declaration — the editor
suggests mixins from open files and referenced libraries, filtered by the kind of target type.

The class now has the equality and inequality operators and a hash function, all generated from the two fields. Inheritance stays untouched: `Point` gets no base class from a mixin.

A mixin can take arguments, which are written like call arguments:

```sc
public class Point includes Tolerance(3) {
    let X: i32;
    let Y: i32;
}
```

Arguments are read at compile time, so they decide what the mixin generates, not what it does at run time.

A type that is already declared can be extended the same way, using the `implement` block:

```sc
implement Point includes Equality;
```

The `implement` block can also include a mixin on a type of another assembly:

```sc
implement System.ValueTuple<T1, T2> includes Deconstruct;
```

The mixin is expanded into the foreign type like into a local one, and the generated members become extension
members of that type. A type that is not declared in the compilation is described from the metadata of its assembly:
its public instance fields and properties are available to `$fields` and `$properties`, with generic type arguments
substituted into their types. The public fields of `System.ValueTuple` count as properties as well, so the standard
`Deconstruct` mixin sees `Item1` and `Item2` and gives the tuple `Deconstruct(out __Item1: T1, out __Item2: T2)`.

The resolved type must match the `for` clause of the mixin: class, struct, union, enum and interface are checked
against the runtime type it resolves to (`System.ValueTuple` is a struct, `System.DayOfWeek` an enum). Generic mixins
and generic targets work, as the example shows. A mixin without a `for` clause fits every kind, foreign types
included.

An `implement` block on a type of another assembly can add functions and properties; a property needs its type and at
least one accessor with a body because the foreign type has no field to store a value. A mixin that adds a field, an
interface or an attribute still needs a declaration in the same compilation:

- `Mixin 'Freezable' adds the field '__frozen', which needs the declaration of 'System.ValueTuple'.`
- `Mixin 'Marker' adds interfaces or attributes, which need the declaration of 'System.ValueTuple'.` — a mixin that only implements an interface or carries an attribute has nothing to copy into a foreign type.

The kind check uses the same message as for a local type: `Mixin 'Equality' cannot be used on struct 'System.ValueTuple', it fits class and struct.`

An enum is a mixin target as well. It can name mixins in its own declaration or receive them through `implement`:

```sc
public enum Day {
    Monday,
    Saturday,
    Sunday
}

public mixin Weekend for enum {
    implement SELF {
        func IsWeekend() -> bool {
            return self == Day::Saturday || self == Day::Sunday;
        }
    }
}

implement Day includes Weekend;

let weekend = Day::Sunday.IsWeekend();
```

The functions and properties a mixin generates for an enum become extension members, like members written in an
`implement` block for an enum: the enum type itself receives no methods. A declared enum can use `enum Day includes
Weekend { … }` as well as `implement Day includes Weekend;`. An attribute in the mixin is attached to the enum; an
enum cannot store fields or implement interfaces, so a mixin that adds a field or an interface is an error:

- `Mixin 'Identified' adds the field 'Id' to enum 'Color', which an enum cannot have.`
- `Mixin 'Disposable' adds interfaces to enum 'Color', which an enum cannot implement.`

A mixin for an enum should list `enum` in its `for` clause; a mixin without a `for` clause fits enums too. On a foreign
enum the runtime kind is checked against the `for` clause, so `for enum` accepts `System.DayOfWeek` and `for class` is
rejected.


## Exercises

1. Create a class `MixinPoint` with the fields `X` and `Y` and include the mixins `Equality` and `Hashing`. Compare two
   points with the same coordinates.
