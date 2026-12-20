# Interfaces

An interface describes a contract between different objects. If a class implements an interface the instanciator knows that all members are implemented. You can also inherit from other interfaces to combine many interfaces into one name. Interface names should start with an `I`.

The syntax of an interface:
```ebnf
<interface_list> ::= <name> "," <interface_list> | <name>
<interface_declaration> ::= <modifiers> "interface" <name> (":" <interface_list>)? "{" <declarations> "}"
```

Here a little example:

```sc
public interface IShape {
    func Area() -> i32;
}

public class Square : IShape {
    let Size: i32;
}

implement Square {
    constructor(size: i32) {
        Size = size;
    }

    func Area() -> i32 {
        return Size * Size;
    }
}

func areaOf(shape: IShape) -> i32 {
    return shape.Area();
}
```

A member of an interface is only a signature. The class supplies the method with the same name and the same
parameters, and the runtime maps the two, so `shape.Area()` calls the method of the class the value really has.

Every interface of the runtime works the same way, for example `System.IDisposable`:

```sc
public class File : System.IDisposable {
    let Handle: i32;
}

implement File {
    func Dispose() {
    }
}
```

## Generic interfaces

An interface can declare type parameters and use them in its member signatures:

```scs
public interface IBox<T>
{
    func Get() -> T;
}
```

A class implements it with concrete type arguments or its own (`public class TypedBox<T> : IBox<T>`), and `where`
clauses constrain the parameters like on a class or struct. See
[Generics](../../the-basics/data-1/generics.md#generic-interfaces) for examples.

An interface of the runtime can also have type arguments, such as `System.IEquatable<T>`. A type names the concrete
interface after `:` and supplies a member with the substituted signature:

```scs
public class Point : System.IEquatable<Point> {
    let X: i32;
    let Y: i32;
}

implement Point {
    constructor(x: i32, y: i32) {
        X = x;
        Y = y;
    }

    func Equals(other: Point) -> bool {
        if (X != other.X) { return false; }
        if (Y != other.Y) { return false; }
        return true;
    }
}

func equal(left: System.IEquatable<Point>, right: Point) -> bool {
    return left.Equals(right);
}
```

Type parameters can carry variance modifiers: `interface IProducer<out T>` is covariant and
`interface IConsumer<in T>` is contravariant. A covariant interface may be widened from a derived type argument to a
base type argument (`IProducer<Dog>` to `IProducer<Animal>`), a contravariant interface the other way round. The
modifier is only valid when the parameter is used in matching positions. See
[Generics](../../the-basics/data-1/generics.md#variance) for examples and diagnostics.

A generic type of the runtime can also be widened to one of its generic interfaces; `List<string>` is usable as
`IEnumerable<string>` and, through covariance, as `IEnumerable<obj>`. See
[Generics](../../the-basics/data-1/generics.md) for the full usage syntax and current limits.

## Exercices

1. Can you implement more than one interfaces?
2. What happens if you implement the same interface twice?
3. Can you make an instance of an interface?

{{#quiz ../../../quizzes/interfaces.toml}}