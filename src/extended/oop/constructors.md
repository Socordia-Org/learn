# Constructors, Destructors and Finalizers

A type declares its lifecycle members in its body, next to its fields and methods. An `implement` block works as well and
is useful to add them later, for example to a type of another file.

The grammar is in the [grammar reference](../../reference/grammar.md).

A constructor can also be written as part of the type declaration itself, see
[Primary constructor](#primary-constructor).

The three members below are deliberately different things.

## Constructor

The constructor initializes a new instance. It is compiled to the runtime's `.ctor`, so `Type::new(...)` and the
runtime find it without any extra registration.

```sc
public class Resource {
    let Name: string;

    public constructor(name: string) {
        Name = name;
    }
}

func main() {
    let resource = Resource::new("file");
}
```

A constructor has no return type and is named after nothing — `constructor` is the whole name. Its parameters are
the arguments of `Type::new`.

```sc
func main() {
    let resource = Resource::new("file");
}
```

`Resource::new(...)` resolves to the matching `.ctor`, so construction needs no registration of its own.

`new(...)` without a type takes the type from the place the value goes. A variable, parameter or return value of a
known type calls that type's constructor with the same arguments:

```sc
func main() {
    let resource: Resource = new("file");
}
```

Without arguments, a value type gets its default value, as `T::new()` does.

A class or struct without a written constructor has a parameterless one, so `Type::new()` works. A struct keeps it even
when it declares a constructor of its own.

## Constructor from the fields

The compiler does not write a constructor that takes the fields. The mixin `Constructor` does:

```sc
public class Account includes Constructor {
    let Owner: string;
    let mut Balance: i32;
}

func open() -> i32 {
    let account = Account::new("Ada", 100);
    return account.Balance;
}
```

The parameters are the fields and the properties with a setter, in declaration order. Static fields are left out, and
so are fields whose names begin with `__`: they are internal state of the type. A derived class takes the parameters of
the base class first and passes them on:

```sc
public class Vehicle includes Constructor {
    let Color: string;
}

public class Truck : Vehicle includes Constructor {
    let Load: i32;
}

func build() -> Truck {
    return Truck::new("red", 12);
}
```

Two arguments of the mixin change what it writes:

| Argument | Values | Meaning |
|---|---|---|
| `use` | `all` (default), `fields`, `properties` | which members become parameters |
| `access` | `public` (default), `internal`, `protected`, `private` | the modifier of the constructor |

```sc
public class Settings includes Constructor(use: properties, access: internal) {
    let mut Revision: i32;
    prop Name: string { get; set; }
}
```

Here `new` takes only `Name`. A `private` constructor is written to the assembly as `internal`, and the parameterless
`new()` stays public.

`Record` and `Builder` include `Constructor` themselves. `Iterator` brings a constructor of its own and cannot be
combined with it.

## Primary constructor

When the constructor only stores its arguments, it can be written behind the type's name, the way C# does it:

```sc
public class Resource(name: string);

public struct Size(width: i32, height: i32);
```

The compiler generates what you would otherwise write by hand: a read-only property per parameter, a private field
`<name>k__BackingField` that holds its value, and a `.ctor` that stores the arguments in parameter order. The type
needs no body at all then — a semicolon ends it. `Resource::new("file")` builds the instance, and `resource.name`
reads the value.

A parameter marked `mut` generates a writable property instead:

```sc
public class Counter(mut count: i32);

func bump(c: Counter) {
    c.count = c.count + 1;
}
```

> 💡 In a primary constructor, a parameter that has the same name as a field of the type is an error: the generated
> constructor cannot assign the field past the parameter. A declared constructor can reach the field with `self.`,
> as in `constructor(Value: i32) { self.Value = Value; }`.

A type may have either a primary constructor or a declared one; chaining a declared constructor to the primary one
(`: this(...)`) does not exist yet.

## Destructor

The destructor releases what the instance holds. It is **not** a finalizer: the compiler calls it when the scope
that declares the instance ends, and it never runs on its own.

```sc
public class Resource {
    let Name: string;

    destructor {
        // release the handle here
    }
}
```

Every block `{}` opens a scope. When a scope ends, the compiler calls the destructors of the variables declared in
it, in reverse declaration order. This also happens on an early exit from the block, such as `return`, `break`,
`continue` or `throw`. A reference value is checked for `none` before its destructor is called.

```sc
public class Resource {
    let Name: string;

    constructor(name: string) {
        Name = name;
    }

    destructor {
        println(Name);
    }
}

func main() {
    if true {
        let first = Resource::new("first");
        let second = Resource::new("second");
    } // prints "second", then "first"
}
```

The destructor is compiler-only: it is emitted as a compiler-generated method named `<dtor>`, which is not a valid
Socordia or C# identifier. Source code cannot call it; only the cleanup code the compiler generates for a scope
does. It does not override `Finalize`, the garbage collector never calls it, and C# consumers cannot call it either.

## Finalizer

A finalizer runs when the garbage collector collects the instance. It is its own member kind, and it is compiled to
the runtime's `Finalize` override (protected and virtual), so the collector calls exactly this one.

```sc
public class Resource {
    let Name: string;

    finalizer {
        // last chance to release unmanaged state
    }
}
```

> 💡 A finalizer only exists for unmanaged state. Deterministic cleanup belongs in the destructor.

## Which one do I need?

| Member | Compiled to | Called by |
|---|---|---|
| `constructor` | `.ctor` | `Type::new(...)` |
| `destructor` | compiler-generated `<dtor>` | scope cleanup generated by the compiler |
| `finalizer` | `Finalize` override | the garbage collector |

## Exercises

1. Write a class `Account` with a mutable `Balance` field and a constructor that takes the starting balance.
2. Add a destructor to `Account` that prints `closed`. Create an account inside a block `{ }`, and check when the message
   appears.

{{#quiz ../../../quizzes/constructors.toml}}
