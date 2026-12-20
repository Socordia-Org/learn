# Constructors, Destructors and Finalizers

A type declares its lifecycle members in an `implement` block, next to its other members:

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
}

implement Resource {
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

The destructor releases what the instance holds. It is **not** a finalizer: it is an ordinary method named `dtor`
that the program calls, so it runs at a point you control and never on its own.

```sc
implement Resource {
    destructor {
        // release the handle here
    }
}
```

Because it is a normal method, it does not override `Finalize` and the garbage collector never calls it.

## Finalizer

A finalizer runs when the garbage collector collects the instance. It is its own member kind, and it is compiled to
the runtime's `Finalize` override (protected and virtual), so the collector calls exactly this one.

```sc
implement Resource {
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
| `destructor` | `dtor` | your code |
| `finalizer` | `Finalize` override | the garbage collector |
