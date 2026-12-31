# The implement construct

The `implement` block separates data from functionality. Use it to add functions and properties to a type. It can also extend existing types from other assemblies; the functions and properties added this way are called `extension members` (`extension methods` and `extension properties`).

The structure of an implement block:
The grammar is in the [grammar reference](../../reference/grammar.md).

The implement block can also be used to save code. If you use a typerange instead a typename all functions will be expanded to all types of the range. To use the expanded type in the function you can use the `SELF` type.

An `implement` block can also name mixins in an `includes` clause, including for a type of another assembly: `implement System.ValueTuple<T1, T2> includes Deconstruct;`. See [Mixins](../../mixins/using.md) for what a mixin can add to a type of another assembly and what it cannot.

An example of an expandable implement block:
```sc
implement u8..u64, string {
    public static func printValue(src: SELF) {
        print(src);
    }
}
```

### Extension methods

An `implement` block for a type declared in another assembly adds extension members instead of members on the type.
Each function becomes a static method of the current assembly whose first parameter is the receiver, so the receiver
comes before the function's own parameters. Calling it as a method on a value reaches it when the type has no member
of that name:

```sc
implement System.String {
    func Shout() -> string {
        return self.ToUpper();
    }

    func Around(mark: string) -> string {
        return mark + self + mark;
    }
}

func main() {
    let text = "hi";
    println(text.Shout());          // HI
    println(text.Around("-"));      // -hi-
    println(string::Shout(text));   // HI, called through the type
}
```

The same works for primitives and .NET generic types, such as `implement i32 { func Doubled() -> i32 { return self * 2; } }`.
Unbound type names in the type after `implement` become type parameters of the extension: an
`implement System.ValueTuple<A, B>` with `func Swap() -> (B, A) { return (self.Item2, self.Item1); }` gives a
`pair.Swap()` method.

A property in an `implement` block for a foreign type becomes an extension property. It has no backing field on the
foreign type, so it needs its type and at least one accessor with a body. Reading `value.Name` calls its getter and
assigning `value.Name = ...` calls its setter:

```sc
implement System.String {
    prop Shouted: string {
        get { return self.ToUpper(); }
    }
}

func main() {
    let text = "hi";
    println(text.Shouted); // HI
}
```

A block for a foreign type cannot add fields, only functions and properties. The members of an `implement` block for
an enum are extension members too, even when the enum is declared in the same assembly; see
[Enumerations](../../the-basics/data/enums.md#members-with-implement).

An extension method is only visible in a document that imports the namespace of the holder, or in the document that
contains the `implement` block itself. A holder from a referenced assembly is reached through its namespace; the holders
of `Socordia.Base.Extensions` are a standard import, so the tuple extensions work without an `import`. If two visible
extensions fit equally well, the call is an error:
`Ambiguous extension method 'Swap': A and B both fit`. The same visibility rule applies to extension members used by
`for x in value` and by destructuring.

### Indexers

An indexer lets an instance be read with `[]`, like an array, and it is declared inside an `implement` block with the name `self`. The index parameters go into the parentheses, and the `get` accessor returns the element.

The grammar is in the [grammar reference](../../reference/grammar.md).

```sc
class Box {
    let x: i32;
}

implement Box {
    func self(i: i32) -> i32 {
        get { return i + 1; }
    }
}

func read(b: Box) -> i32 {
    return b[4];
}
```

> 💡 An indexer is compiled to the method `get_Item`, the same name C# uses.

An indexer can also be written. The `set` accessor receives the assigned value as `value`:

```sc
implement Box {
    func self(i: i32) -> i32 {
        get { return i + 1; }
        set { let unused: i32 = value; }
    }
}

func write(b: Box, v: i32) {
    b[4] = v;
}
```

The `set` accessor is compiled to the method `set_Item`, the name C# uses for writing an indexer.


## Nested types

A class, struct or enum can be declared inside another class or struct. It is then nested in it and is named from
outside with the outer type's name:

```sc
class Outer {
    class Inner {
        let mut X: i32;

        constructor(x: i32) {
            self.X = x;
        }
    }
}

func make() -> i32 {
    let inner = Outer.Inner::new(7);
    return inner.X;
}
```

A mixin can generate a nested class too, with `$type`. The name is written with the mixin's placeholders, so `SELF` is
the type that includes the mixin. `$type SELFBox { … }` in the mixin `Mirror` gives `Person` the nested class
`Person.PersonBox`:

```sc
mixin Mirror for class {
    $type SELFBox {
        let mut Z: i32;
    }
}

class Person includes Mirror {
    let mut Name: string;
}
```

## Exercises

1. Declare a struct `Point` with the field `X`, and add a method `Double` in an `implement` block that returns `X * 2`.
2. Call `Double` on a point with the value `4` and print the result.
