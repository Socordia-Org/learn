# Constructors, Destructors and Finalizers

A type declares its lifecycle members in an `implement` block, next to its other members:

```ebnf
<constructor> ::= <modifiers> "constructor" "(" <parameters> ")" <function_body>
<destructor>  ::= <modifiers> "destructor" <function_body>
<finalizer>   ::= <modifiers> "finalizer" <function_body>
```

The three are deliberately different things.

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
