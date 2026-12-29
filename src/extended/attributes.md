# Attributes

An attribute attaches metadata to a declaration. It is the Socordia name for what .NET calls an attribute.
Attributes are written with `@`, either bare or with arguments, and several of them can be stacked on the same
declaration:

```sc
@Marked("first")
@AttributeUsage(AttributeTargets::Class)
class Early
{
}
```

A parameter can carry an attribute as well, as in
[`@CallerArgumentExpression`](../the-basics/functions.md#caller-information) or the cancellation attribute of an
[async iterator](../the-basics/async-await.md).

## Declaring an attribute class

An attribute name resolves to an attribute class: `@Marked("first")` uses the class `MarkedAttribute`, which derives
from `System.Attribute` and takes the attribute's arguments through its constructor:

```sc
import System;

@Marked("first")
class Early
{
}

@AttributeUsage(AttributeTargets::Class)
class MarkedAttribute : Attribute
{
    let Message: string;

    func new(message: string) {
        self.Message = message;
    }
}
```

The attribute class may be declared after the attribute that uses it in the same compilation; it is resolved once the
compilation knows all its declarations. An attribute with arguments passes them to the constructor in order, and the
values are written to the metadata of the declaration carrying the attribute. A bare attribute such as `@ModuleInitializer` needs
no constructor arguments. An enum constant such as `AttributeTargets::Class` is written as its raw value.

`@AttributeUsage` on an attribute class sets the targets where that attribute may be applied, such as
`AttributeTargets::Class`.

## Attributes in the language

Several compiler features are controlled by built-in attributes:

| Attribute | Purpose |
| --- | --- |
| `@ModuleInitializer` | Marks a function that runs when the assembly loads; see [Module Initializers](module-initializers.md). |
| `@CallerArgumentExpression`, `@CallerArgumentName` | Fill a parameter with the caller's argument text or name; see [Functions](../the-basics/functions.md#caller-information). |
| `@SuppressMessage` | Hides one diagnostic inside the declaration carrying the attribute; see [Diagnostics](../diagnostics.md#suppressing-a-diagnostic). |
| `@ConstantExpected` | Requires the argument of a parameter to be a compile-time constant. A literal, a module constant or an enum member is accepted; a run-time value is an error at the argument. |
| `@AttributeUsage` | Restricts the targets of an attribute class. |

A parameter marked `@ConstantExpected` takes a value that the compiler knows before the program runs, such as a radix:

```sc
func format(value: i32, @ConstantExpected radix: i32) -> i32 {
    return value + radix;
}

func main() {
    let a = format(255, 16);     // allowed: a literal
}
```

A type used as an attribute has to resolve to an attribute class that derives from `System.Attribute`.

{{#quiz ../../quizzes/attributes.toml}}
