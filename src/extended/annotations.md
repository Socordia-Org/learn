# Annotations

An annotation attaches metadata to a declaration. It is the Socordia name for what other languages call an attribute.
Annotations are written with `@`, either bare or with arguments, and several of them can be stacked on the same
declaration:

```sc
@Marked("first")
@AttributeUsage(AttributeTargets::Class)
class Early
{
}
```

A parameter can carry an annotation as well, as in
[`@CallerArgumentExpression`](../the-basics/functions.md#caller-information) or the cancellation annotation of an
[async iterator](../the-basics/async-await.md).

## Declaring an attribute class

An annotation name resolves to an attribute class: `@Marked("first")` uses the class `MarkedAttribute`, which derives
from `System.Attribute` and takes the annotation's arguments through its constructor:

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

The attribute class may be declared after the annotation that uses it in the same compilation; it is resolved once the
compilation knows all its declarations. An annotation with arguments passes them to the constructor in order, and the
values are written to the metadata of the annotated declaration. A bare annotation such as `@ModuleInitializer` needs
no constructor arguments. An enum constant such as `AttributeTargets::Class` is written as its raw value.

`@AttributeUsage` on an attribute class sets the targets where that attribute may be applied, such as
`AttributeTargets::Class`.

## Annotations in the language

Several compiler features are controlled by built-in annotations:

| Annotation | Purpose |
| --- | --- |
| `@ModuleInitializer` | Marks a function that runs when the assembly loads; see [Module Initializers](module-initializers.md). |
| `@CallerArgumentExpression`, `@CallerArgumentName` | Fill a parameter with the caller's argument text or name; see [Functions](../the-basics/functions.md#caller-information). |
| `@SuppressMessage` | Hides one diagnostic inside the annotated declaration; see [Diagnostics](../diagnostics.md#suppressing-a-diagnostic). |
| `@AttributeUsage` | Restricts the targets of an attribute class. |

A type used as an annotation has to resolve to an attribute class that derives from `System.Attribute`.
