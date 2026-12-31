# Generics

A generic type is a type with one or more type arguments, such as `List<string>`. Socordia can use generic types
wherever a type name is expected, and generic classes and structs can be declared in Socordia itself. The type
arguments are resolved at compile time and the members of the type are used with those arguments substituted.

> **Status: stable.** Generic types can be used (`List<string>`, `Dictionary<string, i32>`, …), generic classes, structs and
> interfaces (`class Box<T>`, `interface IBox<T>`) can be declared, and their type parameters can carry `where`
> constraints. Interface type parameters can be declared covariant or contravariant (`out T`, `in T`). Generic
> functions and methods (including methods of .NET types such as `System.HashCode` and `System.Array`) and generic
> mixins (`mixin Foo<T>`, `includes Foo<i32>`) are implemented. Generic unions are not implemented yet; enums are
> intentionally not generic (see [Limits](#limits)). Nullable reference types and `notnull` checking are planned (see
> ROADMAP).

## Instantiating a generic type

Import the namespace of the generic type, or write its fully qualified name. A constructor call names the type with its
type arguments before `::`:

```scs
import System.Collections.Generic;

func names() -> List<string>
{
    let names: List<string> = List<string>::new();
    names.Add("Ada");
    names.Add("Grace");
    return names;
}
```

The fully qualified name works without an import:

```scs
func qualified() -> System.Collections.Generic.List<string>
{
    let list = System.Collections.Generic.List<string>::new();
    list.Add("qualified");
    return list;
}
```

A collection expression `[...]` creates a generic collection from the target type, without writing `::new()` or
calling `Add` yourself:

```scs
import System.Collections.Generic;

func literals() -> i32
{
    let numbers: List<i32> = [1, 2, 3];
    let index: Dictionary<string, i32> = [("one", 1), ("two", 2)];
    return numbers.Count + index.Count;
}
```

See [Arrays](../variables/arrays.md#collection-expressions) for the full rules, including `Add` overloads and spread.

The type arguments are resolved like any other type name, so nested generics work as well:

```scs
import System.Collections.Generic;

func nested() -> i32
{
    let index: Dictionary<string, List<i32>> = Dictionary<string, List<i32>>::new();
    let numbers: List<i32> = List<i32>::new();
    numbers.Add(5);
    index["five"] = numbers;
    let found: List<i32> = index["five"];
    return found[0]; // 5
}
```

## Type argument inference

The type arguments can be left out when the target type already names them. The target type comes from a variable's
declaration, a function's return type or an assignment to a variable, field or property:

```scs
import System.Collections.Generic;

func inferred() -> i32
{
    let numbers: List<i32> = List::new();
    numbers.Add(1);
    numbers.Add(2);
    return numbers.Count; // 2
}

func createList() -> List<string>
{
    return List::new();
}

func reassign() -> i32
{
    let mut numbers: List<i32> = List<i32>::new();
    numbers = List::new();
    return numbers.Count;
}
```

For a generic type declared in Socordia, the arguments can also be inferred from the constructor arguments
(`Box::new("text")` infers `Box<string>`, see [Declaring generic classes and structs](#declaring-generic-classes-and-structs)).
If neither the target type nor the constructor arguments determine the arguments, they have to be written out:
`let list = List::new();` is an error because a `List` constructor takes no argument that could name `T`.

## Members

Methods, properties, indexers and fields of a generic type work like those of any other type. The members see the type
arguments that were supplied:

```scs
import System.Collections.Generic;

func members() -> i32
{
    let numbers: List<i32> = List<i32>::new();
    numbers.Add(10);
    numbers.Add(32);

    let count: i32 = numbers.Count;
    return numbers[0] + numbers[1] + count; // 43
}

func dictionary() -> i32
{
    let map: Dictionary<string, i32> = Dictionary<string, i32>::new();
    map["x"] = 42;
    return map["x"];
}

func pair() -> i32
{
    let entry: KeyValuePair<string, i32> = KeyValuePair<string, i32>::new("k", 7);
    return entry.Value;
}
```

## Generic types in signatures and expressions

A generic type can be used as the type of a variable, a parameter, a return value or a field of a declared type. It can
also be the element type of an array, the argument of `default`, `typeof` and a cast, and it works with `none`-returning
runtime values:

```scs
import System.Collections.Generic;

public class Bag
{
    let Items: List<string>;
}

func countItems(items: List<string>) -> i32
{
    return items.Count;
}

func empty() -> List<string>
{
    return default(List<string>);
}

func typeOfList() -> System.Type
{
    return typeof(List<string>);
}

func unpack(value: obj) -> List<string>
{
    return value as List<string>;
}

func arrayOfLists() -> i32
{
    let lists: List<string>[] = List<string>[2];
    lists[0] = List<string>::new();
    lists[0].Add("array");
    return lists[0].Count; // 1
}
```

## Declaring generic classes and structs

A class or struct declares its type parameters in angle brackets after its name. The parameters are type names inside
the declaration and its members:

```scs
public class Box<T> includes Constructor
{
    let Value: T;
}

implement Box
{
    func Get() -> T
    {
        return Value;
    }
}

func box() -> string
{
    let box = Box::new("text");
    return box.Get(); // text
}
```

A struct declares type parameters the same way:

```scs
public struct Pair<T, U> includes Constructor
{
    let First: T;
    let Second: U;
}

implement Pair
{
    func GetSecond() -> U
    {
        return Second;
    }
}

func pair() -> i32
{
    let pair = Pair::new("k", 7);
    return pair.GetSecond(); // 7
}
```

The constructor can be written by hand, or `includes Constructor` adds one that takes the fields; see
[Constructors](../../extended/oop/constructors.md#constructor-from-the-fields). A primary constructor can follow the type parameters:
`class Holder<T>(value: T)` creates the property `value` and a matching constructor. The examples above use the
inferred argument form; `Box<string>::new("text")` and `Pair<string, i32>::new("k", 7)` work as well.

## Default type arguments

A type parameter can declare a default type argument after `=`. Uses that leave the argument out receive the default;
a later default may name an earlier type parameter:

```scs
public class Cache<K, V = string> includes Constructor
{
    let Key: K;
    let Value: V;
}

public class SamePair<T, U = T> includes Constructor
{
    let First: T;
    let Second: U;
}

func main()
{
    let cache = Cache<i32>::new(1, "one"); // Cache<i32, string>
    let pair = SamePair<i32>::new(1, 2);   // SamePair<i32, i32>
}
```

Functions and methods can declare defaults too, and a call may write some type arguments and leave the rest to
inference or defaults:

```scs
func pick<T, U = string>(first: T) -> string
{
    return "default";
}

func main()
{
    let chosen = pick<i32>(3); // U is string
}
```

A default type argument is available across assembly references and is emitted as `TypeParameterDefaultAttribute`. When
an argument is missing and has no default, the compiler reports `'U' has no default`; when an argument cannot be inferred
because there is no target to infer it from, it reports `... cannot be inferred here; write them explicitly`.

## Generic constraints

A generic class, struct or interface constrains its type parameters with `where` clauses after the type header. The
syntax is the C# syntax: each clause names one type parameter, lists its constraints separated by commas, and several
clauses follow one another.

```scs
public interface IMarker
{
    func Mark() -> i32;
}

public class Tagged : IMarker
{
}

implement Tagged
{
    func Mark() -> i32
    {
        return 5;
    }
}

public class ReferenceBox<T> where T : class
{
    let Value: T;
}

public class ValueBox<T> where T : struct
{
    let Value: T;
}

public class NewBox<T> where T : new()
{
    let Value: T;
}

public class TaggedBox<T> where T : IMarker
{
    let Value: T;
}

public class PairConstraint<T, U> where T : U
{
    let Value: T;
}

public class Registry<T, U> where T : class, IMarker, new() where U : struct
{
    let Value: T;
    let Key: U;
}
```

The supported constraints are:

| Constraint | Meaning |
| --- | --- |
| `class` | the type argument is a reference type |
| `struct` | the type argument is a non-nullable value type (it also satisfies `new()`) |
| `new()` | the type argument has a public parameterless constructor; it must be last in its clause |
| `unmanaged` | the type argument is a non-nullable value type whose fields are all unmanaged; it also satisfies `new()` |
| `notnull` | emitted as nullable metadata; nullable reference types are not checked yet |
| `default` | leaves the type parameter unconstrained (emitted without constraint metadata) |
| a class or interface | the type argument is assignable to that type |
| another type parameter | the type argument is assignable to the argument of that type parameter |

An instantiation is only accepted when every type argument satisfies its constraints. The check runs for written
arguments (`ValueBox<i32>`), inferred arguments (`ReferenceBox::new("text")`, `ValueBox::new(7)`) and nested generic
uses. A type parameter of an enclosing generic type satisfies a constraint when its own constraints imply it, so
`class Outer<T> where T : IMarker { let Box: TaggedBox<T>; }` is allowed.

`class` cannot be combined with `struct` or `unmanaged`; `struct` and `unmanaged` cannot be combined with each other or
with `new()`, and `new()` has to be written last. The compiler emits the same metadata as the C# compiler: `class` as
`ReferenceTypeConstraint`, `struct` as `NotNullableValueTypeConstraint | DefaultConstructorConstraint` plus the
`System.ValueType` constraint, `new()` as `DefaultConstructorConstraint`, `unmanaged` like `struct` plus the
`IsUnmanagedAttribute`, `notnull` as `NullableAttribute`, and class/interface/type-parameter constraints as generic
parameter constraints. `default` is emitted without any constraint metadata.

## Generic interfaces

A generic interface declares its type parameters after its name, like a generic class or struct, and its members use
them in their signatures. A class implements it with concrete arguments or with its own type parameters:

```scs
public interface IBox<T>
{
    func Get() -> T;
}

public class StringBox : IBox<string>
{
}

implement StringBox
{
    func Get() -> string
    {
        return "boxed";
    }
}

public class TypedBox<T> : IBox<T>
{
    let Value: T;
}

implement TypedBox
{
    func Get() -> T
    {
        return Value;
    }
}
```

A generic interface can constrain its type parameters with `where` clauses
(`public interface IBox<T> where T : class`), as described under
[Generic constraints](#generic-constraints). A call through `IBox<i32>` dispatches to the method of the implementing
type.

A generic type can be widened to an interface whose type arguments match. For example, `List<string>` is usable as
`IEnumerable<string>`:

```scs
import System.Collections.Generic;

func toInterface() -> IEnumerable<string>
{
    let list: List<string> = List<string>::new();
    list.Add("via-interface");

    let items: IEnumerable<string> = list;
    return items;
}
```

A type can also implement a generic interface of the runtime. Name the concrete interface after `:`
and provide a member with the substituted signature:

```scs
public class Point : System.IEquatable<Point>
{
    let X: i32;
    let Y: i32;
}

implement Point
{
    constructor(x: i32, y: i32)
    {
        X = x;
        Y = y;
    }

    func Equals(other: Point) -> bool
    {
        if (X != other.X) { return false; }
        if (Y != other.Y) { return false; }
        return true;
    }
}

func equal(left: System.IEquatable<Point>, right: Point) -> bool
{
    return left.Equals(right);
}
```

A call through `System.IEquatable<Point>` dispatches to the implementing `Point.Equals`. See
[Interfaces](../../extended/oop/interfaces.md) for the interface syntax.

## Variance

The type parameters of a generic interface can be marked covariant with `out` or contravariant with `in`. This is
declaration-site variance: the modifier states how the interface may be converted when its type argument changes.

- `out T` (covariant) allows an interface over a more specific reference type to be used as the same interface over a
  more general one, for example `IProducer<Dog>` as `IProducer<Animal>`. The parameter may only appear in output
  positions, such as return types and base interfaces.
- `in T` (contravariant) allows the opposite conversion, for example `IConsumer<Animal>` as `IConsumer<Dog>`. The
  parameter may only appear in input positions, such as method parameters.

```scs
public class Animal
{
}

public class Dog : Animal
{
}

public interface IProducer<out T>
{
    func Produce() -> T;
}

public interface IConsumer<in T>
{
    func Consume(value: T) -> string;
}

public class DogProducer : IProducer<Dog>
{
}

implement DogProducer
{
    func Produce() -> Dog
    {
        return Dog::new();
    }
}

public class AnimalConsumer : IConsumer<Animal>
{
    let Label: string;
}

implement AnimalConsumer
{
    constructor(label: string)
    {
        Label = label;
    }

    func Consume(value: Animal) -> string
    {
        return Label;
    }
}

func animals() -> Animal
{
    let dogs: IProducer<Dog> = DogProducer::new();
    let producers: IProducer<Animal> = dogs;
    return producers.Produce();
}

func feedDog() -> string
{
    let general: IConsumer<Animal> = AnimalConsumer::new("consumed");
    let specific: IConsumer<Dog> = general;
    return specific.Consume(Dog::new());
}
```

Variance also applies to imported runtime interfaces that declare it, so a `List<string>` is assignable to
`IEnumerable<obj>` because `IEnumerable<out T>` is covariant:

```scs
import System.Collections.Generic;

func asObjects() -> IEnumerable<obj>
{
    let strings: List<string> = List<string>::new();
    strings.Add("value");
    let objects: IEnumerable<obj> = strings;
    return objects;
}
```

Only interface type parameters may be variant. Writing `out` or `in` on a class, struct, mixin, function or method
reports `Variance modifier '<out|in>' is only allowed on interface type parameters`.

The compiler also checks where a variant parameter is used:

- A covariant `out` parameter in an input position reports
  `Invalid variance: type parameter 'T' is covariant and is used in an input position`.
- A contravariant `in` parameter in an output position reports
  `Invalid variance: type parameter 'T' is contravariant and is used in an output position`.
- A variant parameter inside an invariant generic type, such as `IInvariant<T>`, reports
  `Invalid variance: type parameter 'T' is used inside an invariant type`.

Variance conversions only apply to reference type arguments; value types remain invariant. Generic delegates are not
parsed yet, so variance is not supported on them or on generic unions.

## Limits

- Generic declarations are supported for classes, structs, interfaces, functions and methods (`class Box<T>`,
  `struct Pair<T>`, `interface IBox<T>`, `func Identity<T>(value: T) -> T`). Variance modifiers (`out T`, `in T`) are
  supported on interface type parameters only. Generic unions (`union Option<T>`) are not implemented yet. Enums are
  intentionally not generic.
- Type arguments are inferred from a known target type (variable declaration, return, assignment to a variable, field or
  property), from the arguments of a generic constructor (`Box::new("text")`), from a generic call's arguments, or from
  the expected parameter type when the call is an argument to another function or method. If none of these determines
  them, write them explicitly (`identity<i32>(7)`).
- Generic constraints are supported on generic classes, structs, interfaces, functions and methods: `class`, `struct`,
  `new()`, `unmanaged`, `notnull`, `default`, a base class, an interface and another type parameter. `unmanaged` is
  checked against the fields of the type argument; `notnull` is currently emitted as nullable metadata because nullable
  reference types and their flow checking are not implemented yet (planned in ROADMAP). Self-referential constraints
  such as `where T : System.IComparable<T>` work for primitive arguments like `i32` as well as user types.
- Interfaces can inherit other interfaces (`interface IStringReadable : IReadable<string>`); their inherited members are
  reachable through the derived interface.
- The standard mixins `Equality` and `Comparable` implement `System.IEquatable<SELF>` and `System.IComparable<SELF>`
  themselves. Generic interface names are supported, and mixins can declare their own type parameters
  (`mixin Producer<T>` / `includes Producer<i32>`).
- The `memoize` macro accepts generic and other complex parameter and result types (for example `List<string>`).

## Exercises

1. Declare a generic class `Box<T>` with a `Get` method that returns the value, and create a `Box` with the text `"text"`.
2. Declare a generic struct `Pair<T, U>` and a method that returns the second element. Create a pair with `"k"` and `7`.

{{#quiz ../../../quizzes/generics.toml}}
