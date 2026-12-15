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

public class Square implements IShape {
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
public class File implements System.IDisposable {
    let Handle: i32;
}

implement File {
    func Dispose() {
    }
}
```

## Exercices

1. Can you implement more than one interfaces?
2. What happens if you implement the same interface twice?
3. Can you make an instance of an interface?

{{#quiz ../../../quizzes/interfaces.toml}}