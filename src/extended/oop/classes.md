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
    let mut Raw: i32;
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

`box.Doubled` and `box.Value` read through the getter, `box.Value = 5` writes through the setter. In the assembly the accessors are the methods `get_Doubled`, `get_Value` and `set_Value`, so a property can be declared in a class, a struct and an `implement` block — and by a [mixin](../../mixins/using.md), which is how `Aggregates` brings its `IsZero` property.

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
    let mut Value: i32;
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
    let mut Value: i32;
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

## Exercices

1. What is the difference between a class and a struct?
2. Create a class hierarchie for any car brand you know. With the property `color` and one virtual function `GetDescription`.
3. Create some instances of your classes and call the `GetDescription` member function. Does this print what you expect?
4. Rewrite the class hierarchie from the sample above with [Unions](../unions.md)

{{#quiz ../../../quizzes/classes.toml}}
