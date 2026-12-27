# Classes

A class is like a template for objects and classes can inherit from each other to represent a hierarchical structure. Classes can also have an implement block to append functions. These functions are called `member functions`. If a function is not in an implement block it is called `free function`. All Properties/Fields/Methods are inherited from the base class. An `abstract` function has to be implemented by the inherentor but a `virtual` function can be overriden by the inherentor. To use a class it has to be fully implemented, that means that all abstract members have to be defined.

> 💡 You can only inherit from one base class but you can implement as many interfaces as you want. See [Interfaces](interfaces.md).

Member functions can be declared directly in the body of a class or struct, next to its fields and properties. An `implement` block adds members to a type later, for example one from another assembly, and it can also hold members of a type you declared yourself. Both forms produce the same member.

```sc
public class Counter {
    let mut Value: i32;

    func Bump() {
        Value = Value + 1;
    }
}
```

The syntax of a class:

```ebnf
<inheritances> ::= <typename> "," <inheritances> | <typename>
<field> ::= <modifiers> "let" "mut"? <name> (":" <typename> ("=" <expression>)? | "=" <expression>) ";"

<function_body> ::= "{" <statements> "}"

<get_block> ::= "get" (<function_body> | ";")
<set_block> ::= "set" (<function_body> | ";")
<get_and_set_block> ::= <get_block> <set_block>

<property> ::= <modifiers> "prop" <name> ":" <typename> ("=>" <expression> ";" | "{" (<get_block> | <get_and_set_block> | <set_block>) "}")

<class_members> ::= <field> | <property> | <function> | <constructor> | <destructor> | <finalizer>
<!-- The body of a class also accepts <function>, the same as an implement block. -->
<class_body> ::= "{" <class_members>* "}"
<class_declaration> ::= <modifiers> "class" <name> ("(" <parameters> ")")? (":" <inheritances>)? <includes_clause>? (<class_body> | ";")
```

A type without members needs no braces. The semicolon ends it, the same way it ends a declaration without a body
elsewhere:

```sc
public class Person(name: string, age: i32);

public class Marker;
```

The parameters in that declaration are a primary constructor; [Constructors, Destructors and Finalizers](constructors.md)
describes what the compiler generates from them.

A property carries the type of its value and one or two accessors. The getter returns the value, the setter receives it as `value`:

```sc
public class Box {
    let Raw: i32;
}

implement Box {
    constructor(raw: i32) {
        Raw = raw;
    }

    // Only a getter: the value is computed from the field and cannot be written.
    prop Doubled: i32 {
        get {
            return Raw * 2;
        }
    }

    // A getter and a setter: the property follows the field.
    prop Value: i32 {
        get {
            return Raw;
        }
        set {
            Raw = value;
        }
    }
}
```

`box.Doubled` and `box.Value` read through the getter, `box.Value = 5` writes through the setter. In the assembly the accessors are the methods `get_Doubled`, `get_Value` and `set_Value`, so a property can be declared in a class, a struct and an `implement` block — and by a [mixin](../../mixins.md), which is how `Aggregates` brings its `IsZero` property.

Three shorter forms are part of the same declaration:

```sc
implement Box {
    // The body of the getter is the expression.
    prop Answer: i32 => 42;

    // An auto property: the accessors have no body, so the property keeps its value in a field of its own.
    prop Stored: i32 {
        get;
        set;
    }

    // Both kinds can be mixed: this getter computes, this setter stores.
    prop Half: i32 {
        get {
            return Raw / 2;
        }
        set;
    }
}
```

An accessor written with `;` gets a private field named `<Name>k__BackingField`, which the accessor body reads or writes. The field belongs to the property, so an auto property is read and written exactly like one with a written body. `prop Answer: i32 -> 42;` works as well.

Not supported yet: a property row in the metadata. The accessors are emitted, but the property itself is not, because the Cilica API of the compiler has no way to declare one. A program written in Socordia reads the property through its getter, a consumer that asks the assembly for its properties (C#, reflection) sees only `get_X`, `set_X` and the backing field.

## Events

An event notifies subscribers when something happens in its declaring type. A delegate type describes the handler signature; the event has that delegate type. Subscribers attach with `+=` and detach with `-=`, and the declaring type fires the event with `raise`:

```sc
public delegate ChangeHandler(value: i32) -> none;

public class Counter
{
    event Changed: ChangeHandler;
}

implement Counter
{
    func Bump() {
        raise Changed(1);
    }
}

func onChanged(value: i32) {
    println(value);
}

func main() {
    let counter = Counter::new();
    counter.Changed += onChanged;
    counter.Bump(); // 1
    counter.Changed -= onChanged;
    counter.Bump(); // no handler, nothing happens
}
```

`raise` is only allowed inside the declaring type (`'raise' needs the call of an event`), and an event cannot be assigned
directly from outside. The handler must match the delegate type; attaching a function with another signature is an
error, as is declaring an event without a delegate type. Handlers run in subscription order, `-=` removes the matching
handler, and an exception thrown by a handler propagates to the code that raised the event. With no subscribers a
`raise` does nothing.

A `static event` is raised through the type, and subscribers attach to the event on the type as well:

```sc
public delegate StaticHandler(value: i32) -> none;

public class Hub
{
    static event Changed: StaticHandler;
}

func onChanged(value: i32) {
    println(value);
}

func main() {
    Hub::Changed += onChanged;
    Hub::Changed -= onChanged;
}
```

An event is a CLR event with `add_` and `remove_` accessors, so C# code and imported assemblies can subscribe to it and
Socordia can subscribe to events from those assemblies.

## Overriding a member of the base type

`override` replaces a member that a base type already declares instead of adding one of its own. Without it a member
only shares a name with the base one; a call through a reference of the base type reaches the base member:

```sc
public class Hashed {
    let Value: i32;
}

implement Hashed {
    constructor(value: i32) {
        Value = value;
    }

    // `hash.GetHashCode()` uses the fields now, also when the instance is only known as an object.
    override func GetHashCode() -> i32 {
        return Value * 2;
    }
}
```

The compiled method is virtual, but it does not take a slot of its own — that is what the runtime reads as "replace
the member of the base type". Two consequences:

- The name and the signature have to match the base member. `override func GetHashCode() -> i32` replaces
  `System.Object.GetHashCode`; `Equals(other: Hashed)` would declare a new member, because `Object.Equals` takes an
  `object`.
- The base type has to declare the member. When it does not, the runtime gives the method a new slot and nothing is
  replaced — so a misspelled name is silently a new member, not an error.

`override` on a `static` member is ignored, because a static member has no slot to reuse. The `finalizer` is the one
member that is always an override: it is emitted as the runtime's `Finalize`, which the garbage collector calls.

A class instance can be created like a struct with the static `new` function. Here is a little sample of a class hierarchie:

```sc
public abstract class Animal {

}

public class Mammal : Animal {

}

public class Bird : Animal {

}

public class Dog : Mammal {

}

public class Kiwi : Bird {

}

func main() {
    let animal = Dog::new();

    if animal is Dog {
        print("Wuff");
    }
    else {
        print("I don't know how the animal communicate");
    }
}
```

As from the example above you can see that we create an immutable instance of `Dog` and set it to the variable `animal`. We can check if an instance is of a specific type with the `is` operator which returns a boolean.
So, if the instance created is of type `Dog` we print a specific message to the console otherwise we print an error message.

## Sealed classes

A `sealed` class cannot be used as a base class:

```sc
public sealed class Leaf
{
}
```

Inheriting from it is an error (`Class 'Child' cannot inherit from sealed class 'Leaf'`). A non-static class cannot be
both `abstract` and `sealed` (`Class 'Both' cannot be both abstract and sealed`); a `static` class is implicitly both
and is allowed. The base class also has to be visible: a class from another assembly cannot inherit from a non-public
base class. The analyzer reports SOC031 when a class inherits from a sealed class; see [Diagnostics](../../diagnostics.md).

## Accessing the current instance with `self`

Inside an instance member of a class or struct, `self` is the instance the member was called on — the equivalent of
C#'s `this`. Fields and members are already in scope by their bare names, so `self` is mainly useful to reach a field
when a parameter hides its name, or to pass or return the instance itself:

```sc
public class Account {
    let Value: i32;
}

implement Account {
    constructor(value: i32) {
        self.Value = value;
    }

    func Add(Value: i32) -> Account {
        self.Value = self.Value + Value;
        return self;
    }
}
```

`self.Field`, `self.Property` and `self.Method(...)` reach fields, property accessors and methods of the instance
(including inherited ones) just like any receiver. `self` works in instance members of classes and structs; in a
static member it is a compiler error, and `self` cannot be assigned. The lowercase `self` is the instance — the
uppercase `SELF` is the type placeholder of an expandable `implement` block.

## Accessing the base class with `super`

Inside an instance member of a class, `super` reaches the members of the base class. A call through `super` goes
directly to the base implementation and therefore bypasses the override of the current class — the same behavior as
C#'s `base`:

```sc
public class Counter {
    let Value: i32;
}

implement Counter {
    constructor(value: i32) {
        Value = value;
    }

    virtual func Describe() -> string {
        return "base:" + Value;
    }
}

class LoudCounter : Counter {
}

implement LoudCounter {
    override func Describe() -> string {
        return "loud(" + super.Describe() + ")";
    }

    func Bump() -> i32 {
        super.Value = super.Value + 1;
        return super.Value;
    }
}
```

`super.Describe()` calls `Counter.Describe` even though `LoudCounter` overrides it. Fields and properties are reached
the same way: `super.Field` reads a base field, `super.Property` calls the base getter, and `super.Field = value` or
`super.Property = value` writes through the base field or setter. A class without an explicit base class inherits
`System.Object`, so its members are available through `super` as well.

`super` is only available in instance members of a class. Using it in a static member or in a struct is a compiler
error.

## The implement construct
The `implement` block separates data from functionality. Use it to add functions and properties to a type. It can also extend existing types from other assemblies; the functions and properties added this way are called `extension members` (`extension methods` and `extension properties`).

The structure of an implement block:
```ebnf
<typeOrTypeRange> ::= <typename> | <typename> ".." <typeOrTypeRange> | <typename> "," <typeOrTypeTange>
<implement> ::= "implement" <typeOrTypeRange> (<functionBlock> | <includes_clause> (<functionBlock> | ";"))
```

The implement block can also be used to save code. If you use a typerange instead a typename all functions will be expanded to all types of the range. To use the expanded type in the function you can use the `SELF` type.

An `implement` block can also name mixins in an `includes` clause, including for a type of another assembly: `implement System.ValueTuple<T1, T2> includes Deconstruct;`. See [Mixins](../../mixins.md) for what a mixin can add to a type of another assembly and what it cannot.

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
[Enumerations](../../the-basics/data-1/enums.md#members-with-implement).

An extension method is only visible in a document that imports the namespace of the holder, or in the document that
contains the `implement` block itself. A holder from a referenced assembly is reached through its namespace; the holders
of `Socordia.Base.Extensions` are a standard import, so the tuple extensions work without an `import`. If two visible
extensions fit equally well, the call is an error:
`Ambiguous extension method 'Swap': A and B both fit`. The same visibility rule applies to extension members used by
`for x in value` and by destructuring.

### Indexers

An indexer lets an instance be read with `[]`, like an array, and it is declared inside an `implement` block with the name `this`. The index parameters go into the parentheses, and the `get` accessor returns the element.

```ebnf
<indexer> ::= "func" "this" "(" <parameters> ")" "->" <typename> "{" <get_block> "}"
```

```sc
class Box {
    let x: i32;
}

implement Box {
    func this(i: i32) -> i32 {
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
    func this(i: i32) -> i32 {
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

## Exercices

1. What is the difference between a class and a struct?
2. Create a class hierarchie for any car brand you know. With the property `color` and one virtual function `GetDescription`.
3. Create some instances of your classes and call the `GetDescription` member function. Does this print what you expect?
4. Rewrite the class hierarchie from the sample above with [Discrimated Unions](../unions.md)

{{#quiz ../../../quizzes/classes.toml}}
