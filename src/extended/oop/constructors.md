# Constructors, Destructors and Finalizers

A type declares its lifecycle members in its body, next to its fields and methods. An `implement` block works as well and
is useful to add them later, for example to a type of another file:

```ebnf
<constructor> ::= <modifiers> "constructor" "(" <parameters> ")" <function_body>
<destructor>  ::= <modifiers> "destructor" <function_body>
<finalizer>   ::= <modifiers> "finalizer" <function_body>
```

A constructor can also be written as part of the type declaration itself, the way C# does it:

```ebnf
<primary_parameter> ::= "mut"? <name> ":" <typename>
<primary_constructor> ::= "(" (<primary_parameter> ("," <primary_parameter>)*)? ")"
```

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

Fields whose names begin with `__` are internal state. A generated field constructor does not take them as parameters
and leaves them to the type's own initialization.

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

{{#quiz ../../../quizzes/constructors.toml}}
