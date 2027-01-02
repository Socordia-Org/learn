# Mixins in the standard library


These mixins ship with `Socordia.Base`, written in Socordia source in `Socordia.Base/Mixins`:

| Mixin | Fits | Generates |
|---|---|---|
| `Equality` | class, struct | `Equals`, `==`, `!=` over all fields |
| `EqualityBy(field)` | class, struct | `Equals`, `==`, `!=` over one field |
| `Hashing` | class, struct | `GetHashCode`, as an `override` of the runtime's member |
| `Comparable` | class, struct | `CompareTo` over all fields |
| `Ordering(field)` | class, struct | `CompareTo` over one field |
| `Tolerance(epsilon)` | class, struct | `Near` — every field within the tolerance |
| `Arithmetic` | class, struct | `Add`, `Subtract`, `Scale`, `Negate` |
| `Aggregates` | class, struct | `Sum`, the property `IsZero`, `Clear` |
| `Ranging` | class, struct | `Clamp`, `IsWithin` |
| `Increment` | class, struct | `Increment`, `Decrement` |
| `Identity<TId>` | class, struct | the field `Id` of type `TId`, `i32` by default |
| `Versioned` | class, struct | the field `Version` |
| `Copy` | class | copy constructor and `Copy` |
| `CopyFrom` | class, struct | `CopyFrom(other)`, which sets every field of the receiver to the field of `other` |
| `Constructor(use, access)` | class, struct | `new` with one parameter per field and per property with a setter, see [Constructors](../extended/oop/constructors.md#constructor-from-the-fields) |
| `Disposable` | class, struct | `Dispose` and the interface `System.IDisposable` |
| `ToString` | class, struct | `ToString`, as an `override` of the runtime's member |
| `Packable` | class, struct | `Pack`, which returns the fields as bytes, and `Unpack`, which reads them back |
| `Deconstruct` | class, struct | `Deconstruct` with one `out` parameter per property (built with `$properties`) |
| `Collection<T>(field)` | class, struct | properties `Count`, `IsEmpty`, methods `At`, `Put`, `First`, `Last` over the array field |
| `TryIndex<T>(field)` | class, struct | `TryGet(index)` returning `Option<T>` for a named array field or an indexer-backed field |
| `Iterator<T>(field)` | class, struct | cursor field, constructor `new(values: T[])`, `Reset`, `HasNext`, `Next` over the array field |
| `Builder` | class, struct | a nested class `Builder` with `With<Field>(value)` per field, and `Build`, which returns a new instance |
| `Record` | class, struct | `Constructor`, `Equality`, `Hashing`, `Serialize`, `Deserialize` and `DebugPrint` via its own `includes` |
| `Freezable` | class, struct | field `__frozen`, `Freeze`, property `IsFrozen`, `EnsureMutable` |
| `StagedBuilder(...)` | class, struct | a nested class `Builder` that asks for the named members one after the other and offers `Build` only after the last, such as `StagedBuilder(Input, Format)` |
| `VisitorDispatch<TVisitor, TResult = none>` | class | `Accept(visitor)`, which calls `visitor.Visit(self)`; `TResult` gives the return type, `none` by default |
| `Proxy<TInterface>(inner)` | class | implements the interface and forwards its methods and properties through the named inner field; host members override generated members; interface events are not forwarded yet |
| `Specification<T>` | class, struct | reusable predicate `IsSatisfiedBy(value)`, composition with `And`, `Or`, `Not` and overloaded `&&`, `||`, `!` |
| `HandlerChain<TRequest, TResult>` | class | ordered handlers; `AddHandler(priority, handler)` and `TryHandle(request)` returning `Option<TResult>` |
| `Visitor<...TNode>(result, fallback)` | interface | one `Visit(node: <type>)` overload per node type named in the include; `result` is their return type, `none` by default, and `fallback: true` adds `Visit(node: obj)`. A `Visit` the interface declares itself replaces the generated one of that node type |
| `MemberNames(...)` | class, struct | a nested class `MemberNames` with the names of the public fields and properties as strings, `MemberNames::Price`, and all of them in `MemberNames::All`. Arguments such as `MemberNames(Name, Price)` select members |
| `Mapper<TSource, TTarget>(direction)` | class | `To<TargetType>` and `To<SourceType>`, which copy one type into the other, see [Mapper](#mapper) |

Most of them build their result from the fields of the target with `$fields`, and `Deconstruct` builds on the properties with `$properties`; `Collection` and `Iterator` work on the array field named by their argument:

```sc
public class Point includes Equality, Hashing, Comparable, Copy {
    let X: i32;
    let Y: i32;
}
```

`Point` now has `Equals(Point)`, `==`, `!=`, `CompareTo(Point)`, `GetHashCode()` and `Copy()`.

`Constructor` adds `new(…)` with one parameter per field and per property with a setter. The compiler does not write
this constructor on its own, so a type includes the mixin when it is built from its values:

```sc
public class Ticket includes Constructor {
    let Id: i32;
    prop Title: string { get; set; }
}

public class Draft includes Constructor(use: fields, access: internal) {
    let Id: i32;
    prop Title: string { get; set; }
}

func tickets() -> none {
    let ticket = Ticket::new(1, "Crash");
    let draft = Draft::new(2);
}
```

`use` picks the members (`all`, `fields`, `properties`) and `access` the modifier (`public`, `internal`, `protected`,
`private`). The details, including base classes, are in
[Constructors](../extended/oop/constructors.md#constructor-from-the-fields).

`Builder` adds a nested class `Builder` to the type, with a fluent setter for every field and every property with a
setter, and a `Build` that returns a new instance of the type:

```sc
public class Person includes Builder {
    let mut Name: string;
    let mut Age: i32;

    constructor(name: string, age: i32) {
        self.Name = name;
        self.Age = age;
    }
}

func ada() -> Person {
    return Person.Builder::new().WithName("Ada").WithAge(36).Build();
}
```

`WithName` and `WithAge` set the field in the builder and return the builder, so the calls chain. `Build` passes the
values to the constructor of `Person` and returns the new instance. `Builder` includes `Constructor`, so a type without
a written constructor works as well; the builder itself is not changed by `Build`.

`StagedBuilder` is the variant of `Builder` that makes missing values a compile error. The arguments name the required
members in the order they have to be set:

```sc
public class Export includes StagedBuilder(Input, Format) {
    let Input: string;
    let Format: string;
    let Copies: i32;
}

func export() -> Export {
    return Export.Builder::new().WithInput("report.scs").WithFormat("pdf").Build();
}
```

Each stage is a class of its own: `Builder` only has `WithInput`, the next one only `WithFormat`, and the last one has
`Build` and an optional `With…` for every other member, such as `WithCopies`. An optional member that is not set gets
the default of its type, not its initializer. A stage never changes, so a kept one can be branched:
`let inputSet = Export.Builder::new().WithInput("a");`. Both mixins add `Builder`, so a type includes only one of them.

`Deconstruct` hands the properties of an instance to variables of the caller, in declaration order — the counterpart of
C#'s deconstruction. It is built with `$properties`, so it works on properties; a `let` field is not a property.

```sc
public struct Point includes Deconstruct {
    prop X: i32 { get; set; }
    prop Y: i32 { get; set; }
}

func take(point: Point) -> i32 {
    let mut x = 0;
    let mut y = 0;

    point.Deconstruct(x, y);

    return x * 10 + y;
}
```

A `Point` gets `func Deconstruct(out __X: i32, out __Y: i32)`. The parameters carry the property names with `__` in
front, so the generated names never collide with the properties they read; the body can keep the short property name. A
caller passes them in order; the names are only what an editor shows. The shorthand `let (x, y) = point;` calls
`Deconstruct` and declares one variable per out parameter (see [Variables](../the-basics/variables/README.md)).

A type whose properties come from mixins can use `Deconstruct` as well, because `$properties` sees the properties those
mixins declare. It also works on a type of a referenced assembly: its public instance members are read from metadata,
and its public fields count as properties, so `implement System.ValueTuple<T1, T2> includes Deconstruct;` gives a
tuple a `Deconstruct` with one `out` parameter for `Item1` and `Item2`.

No `import` is needed for these mixins. `Socordia.Base.Mixins` is imported into every compilation like `Socordia.Base`, `Socordia.Base.Units` and `Socordia.Base.Macros`, and the mixins themselves travel with the referenced library, so a project that references `Socordia.Base` includes them by name. Only a project that does not reference the library has to bring the mixin source itself.

A mixin declares a property the way a type does. `Aggregates` brings `IsZero`, so it is read without parentheses:

```sc
public class Counter includes Aggregates {
    let mut A: i32;
    let mut B: i32;
}

func isEmpty(counter: Counter) -> bool {
    return counter.IsZero;
}
```

The property is generated into the target as `get_IsZero`, like a property written by hand. A class, struct or `implement` block that includes the mixin has it either way.

`Collection<T>(field)` and `Iterator<T>(field)` wrap an array field whose name is passed as a compile-time argument. `TryIndex<T>(field)` adds a safe optional read for the same kind of field. The type argument is the element type of the array, and for `TryIndex` it can be inferred from the named array field:

```sc
public class Bag includes Collection<i32>(Items), Iterator<i32>(Items) {
    let Items: i32[];
}

func exclaim() -> i32 {
    let bag = Bag::new([4, 5, 6]);
    bag.Put(0, 7);
    let first = bag.First();              // 7
    let cursor = Bag::new([1, 2, 3]);
    let mut total = 0;
    while (cursor.HasNext()) {
        total = total + cursor.Next();    // 6
    }
    return first * 10 + total;
}
```

`TryIndex` can omit its type argument when the named field is an array:

```sc
public class SearchResults includes TryIndex(Items) {
    let Items: string[];
}

func selected(results: SearchResults, index: i32) -> Option<string> {
    return results.TryGet(index); // None for negative or out-of-range indices.
}
```

For a non-array field, `TryIndex<T>(field)` accepts a type that provides an `[]` indexer. The indexer defines its own
behavior for invalid indices, so only array-backed fields get the automatic bounds check:

```sc
public class Bag includes Constructor {
    let Value: i32;

    func self(index: i32) -> i32 {
        get { return Value + index; }
    }
}

public class IndexedResults includes TryIndex<i32>(Items) {
    let Items: Bag;
}
```

`Collection` adds the properties `Count` and `IsEmpty` (read without parentheses) and the methods `At(index)`,
`Put(index, value)`, `First` and `Last`; the array keeps its storage and its `Length`. `Iterator` adds the cursor field `__cursor`, a constructor `new(values: T[])` that stores
the array and starts at zero, and `Reset`, `HasNext`, `Next` for a `while`-loop walk. Both mixins can be combined. `Iterator`
brings a constructor of its own, so such a type does not also include `Constructor`.

Two pairs are alternatives, because both members have the same signature: `Equality` and `EqualityBy(field)` both declare `Equals`, and `Comparable` and `Ordering(field)` both declare `CompareTo`. A type takes one of each pair, and two of them at once is a conflict, which the compiler reports.

```sc
// The values are the same when their identity is the same, and they are ordered by that identity. The other fields
// do not take part.
public class Message includes Identity<i32>, Versioned, EqualityBy(Id), Ordering(Id) {
    let Text: i32;
}
```

The fields must have the members the mixin uses. `Equality` needs `!=` and `EqualityBy` needs `==`; `Comparable` compares every field with its own `CompareTo`, so a field of any ordered type takes part, `Ordering` needs `<` and `>`, and `Hashing` combines the fields with `System.HashCode`, so a field of any hashable type works. `Arithmetic` needs `+`, `-`, `*` and a unary `-`, `Aggregates` needs `+` and `!=`, `Ranging` needs `<` and `>`, `Increment` needs `+` and `-`, and `Tolerance` needs `-` and `>`. `i32` fields fit every mixin; a `string` field fits `Equality`, `EqualityBy`, `Comparable`, `Hashing`, `Copy`, `ToString`, `Serialize`, `Deserialize`, `DebugPrint` and `Packable`. `Packable` needs no operator, only a field type the runtime writes by itself.

`Copy` adds a copy constructor that reads every field of the original, so a type is copied without going through its own constructor, and `Copy()` returns `SELF::new(self)`. Only classes can include it for now: a struct passes its receiver as a managed pointer, and `SELF::new(…)` of a struct with two constructors is not resolved yet.

`CopyFrom` overwrites the fields of an existing value instead of creating a new one. The receiver stays the same instance, and `other` is not changed. Its `$fields` loop splices a quoted fragment (`$quote`/`$splice`) that assigns one field:

```sc
public class Point includes CopyFrom {
    let mut X: i32;
    let mut Y: i32;
}

let point = Point::new(1, 2);
point.CopyFrom(Point::new(3, 4));   // point.X == 3, point.Y == 4
```

The fields must be `mut`, because `CopyFrom` assigns them.

`Disposable` claims `System.IDisposable` and generates a `Dispose` that forwards the call to every field:

```sc
public class File includes Disposable {
    let Handle: Stream;
}
```

`file.Dispose()` calls `Handle.Dispose()`, and the type is a `System.IDisposable` for the runtime as well. Every
field has to be disposable itself, so a type with a number or a string field cannot include the mixin.

`ToString` builds the text of an instance from the name of the type and its fields, and it declares the member with
`override`, so it really replaces `Object.ToString` — a call through `object`, a join with `+` and an interpolation all
reach it:

```sc
public struct Point includes ToString {
    let X: i32;
    let Y: i32;
}

func text(p: Point) -> string {
    return "point: " + p;
}
```

`text(Point::new(1, 2))` returns `"point: Point(1, 2)"`, and so does `Point::new(1, 2).ToString()`. A struct is boxed
for a call through `object`, and the box still reaches the member of the type that declared it.

`Serialize` and `Deserialize` are a pair that reads itself back:

```sc
public struct Point includes Serialize, Deserialize {
    let mut X: i32;
    let mut Y: i32;
}

func roundTrip(p: Point) -> string {
    let copy = Point::new();

    copy.Deserialize(p.Serialize());

    return copy.Serialize();     // Point(X=1, Y=2)
}
```

`Serialize` writes the name of the type and every field with its name; `Deserialize` reads the values in the order of
the fields, so both mixins have to be included together. The text of a value ends at the next `, `, so a string field
may hold neither `, ` nor `)`. A float field is not supported: `Serialize` declares no `text` rule for `f32` or `f64`
because their text depends on the culture of the machine (`1,5` in German), which is no format, so a type with one is
reported as having no rule for that type. A parameter `ignore_fields: bool` for `Serialize` is not implemented yet; the
`$properties` placeholder it needs is available.

`DebugPrint` writes the type and its fields the way a debugger shows them, in braces:

```sc
public struct Point includes Constructor, DebugPrint {
    let X: i32;
    let Y: i32;
}

func dump() -> string {
    return Point::new(1, 2).DebugPrint();     // Point { X = 1, Y = 2 }
}
```

Unlike `Serialize` it is not meant to be read back, so it takes a float along even though the text of a float depends on
the culture of the machine. A field of an own type is printed by its own `DebugPrint`, so a type shows its whole tree:
`Box { Size = Size { W = 3, H = 4 }, Label = x }`. A field whose type has no `DebugPrint` is reported, and an array field
is not covered — the text of a field is an expression, so it cannot be walked element by element.

`Record` is the collective mixin for a type: it brings `Equality`, `Hashing`, `Serialize`, `Deserialize` and
`DebugPrint` along through its own `includes` clause:

```sc
public class Person includes Record {
    let mut Name: string;
    let mut Age: i32;
}
```

A `Person` gets `Equals`, `==`, `!=`, `GetHashCode`, `Serialize`, `Deserialize` and `DebugPrint`. `Record` declares no
members of its own; its whole content is the `includes` clause.

`Freezable` makes a value read-only after it is built. It declares the state field `__frozen`, the property `IsFrozen`,
`Freeze` and `EnsureMutable`:

```sc
class Settings includes Freezable {
    let mut Volume: i32;

    func SetVolume(value: i32) {
        self.EnsureMutable();
        Volume = value;
    }
}
```

`Freeze()` sets the state, `IsFrozen` reads it, and `EnsureMutable()` throws `System.InvalidOperationException` when the
value is frozen (`"The object is frozen and cannot be changed"`). A mixin cannot guard an assignment to a field, so the
type calls `EnsureMutable` in the members that change it. Fields whose names start with `__` stay out of the field
constructor, so a value is always built unfrozen, a copy made with `Copy` starts unfrozen, and there is no way back
once `Freeze()` has been called.

`Packable` writes the fields of an instance into bytes and reads them back into another instance:

```sc
public struct Point includes Packable {
    let mut X: i32;
    let mut Y: i32;
}

func roundTrip(p: Point) -> i32 {
    let copy = Point::new();
    copy.Unpack(p.Pack());
    return copy.X * 10 + copy.Y;
}
```

`Pack` writes the fields in declaration order with a `System.IO.BinaryWriter` over a `System.IO.MemoryStream` and
returns the bytes as `u8[]`, `Unpack` reads them with a `System.IO.BinaryReader` into the fields of the instance. The
layout is the one of the runtime: four bytes for an `i32`, eight for an `f64`, the length in front of a `string`, one
byte for a `bool`. Both halves walk the fields with `$fields`, and the code for each field comes from the `$rule` blocks the
mixin declares for writing and reading.

A field of a type that is packable itself is packed too, and gets the number of its bytes in front so the reader knows
where it ends:

```sc
public struct Size includes Packable {
    let mut Width: i32;
    let mut Height: i32;
}

public struct Box includes Packable {
    let mut Name: string;
    let mut Dim: Size;
}

func roundTrip(box: Box) -> i32 {
    let copy = Box::new();
    copy.Unpack(box.Pack());
    return copy.Dim.Width;
}
```

The nested type counts as packable when it declares `Pack` and `Unpack`, which `includes Packable` brings. Everything
else is written and read directly, so the fields of a type can be a mix of both. A field of a type without those two
methods fails to compile, with the error at the generated `Pack`.

An array field writes its element count first and then every element, so it stays flat in the stream:

```sc
public struct Shelf includes Packable {
    let Sizes: Size[];
    let Ids: i32[];
}
```

`Ids` becomes four bytes for the count followed by four bytes per element, `Sizes` a count followed by each nested
`Size` with its own length in front. Reading goes the other way round: the count is read first and the array is created
with `Size[count]`, which is the only way to get an array whose length comes from the data.

A class has no parameterless constructor, so the instance that receives the bytes is built with some values first and
`Unpack` overwrites every field; a struct can be built with `SELF::new()` and its zeroed fields.

### Mapper

`Mapper<TSource, TTarget>` copies one type into another at compile time. It adds two static methods to the mapper
class: one that takes a source value and returns the target, and one that takes a target value and returns the source.
Each method is named after the type it returns, so `Mapper<Person, PersonDto>` gives
`ToPersonDto(source: Person) -> PersonDto` and `ToPerson(target: PersonDto) -> Person`. When both types have the same
simple name, as in `Mapper<Person, Person>`, they are named `ToTarget` and `ToSource`.

```sc
import Socordia.Base.Attributes;

public class Address includes Constructor {
    let City: string;
    let Street: string;
}

public class Person includes Constructor {
    let Name: string;
    let Address: Address;
    let Born: System.DateTime;
}

public class PersonDto includes Constructor {
    let FullName: string;
    let City: string;
    let Street: string;
    let Birthday: string;
    let Origin: string;
}

@Map("Name", "FullName")
@Map("Address.Street", "Street")
@Map("Address.City", "City")
@Map("Born", "Birthday", "FormatDate", "ParseDate")
@Constant("Origin", "crm")
public class PersonMapper includes Mapper<Person, PersonDto> {
    static func FormatDate(value: System.DateTime) -> string { return value.ToString("yyyy-MM-dd"); }
    static func ParseDate(value: string) -> System.DateTime { return System.DateTime::Parse(value); }
}
```

A member that has the same name on both sides is mapped without an attribute. The attributes come from
`Socordia.Base.Attributes`, which has to be imported, and are written on the mapper class:

| Attribute | Meaning |
|---|---|
| `@Map(source, target)` | Maps a source path to a target path. Both are dotted paths such as `"Address.City"`, of any depth. |
| `@Map(source, target, converter)` | Passes the source value through the static method `converter` of the mapper before it is assigned. |
| `@Map(source, target, converter, reverseConverter)` | Also uses `reverseConverter` on the way back. |
| `@Constant(target, value)` | Sets the target member to the value, written as a literal of its type. No source member is read for it. |
| `@Default(target, value)` | The value the target member gets when the source path yields `none`. |
| `@Ignore(target)` | Leaves the target member out of the mapping to the target: it gets its default value, and it is not read back either. |
| `@IgnoreSource(source)` | Leaves the source member out on the way back to the source type. |
| `@Uses(mapper)` | Maps a nested object, the elements of an array or a list through that mapper. The mapper may name itself, which maps a recursive type. |

- `direction` is `both` by default; `forward` generates only the method to the target and `reverse` only the method to
  the source.
- A method the mapper declares itself with the name of a generated method replaces it.
- A source path is flattened into the target field: `@Map("Address.City", "City")` writes `source.Address.City` into
  `City`. In the other direction the source value of `City` rebuilds the nested `Address` through its constructor,
  in its own field order; `@Map("City", "Address.City")` builds a nested target object the same way.
- A `none` value anywhere on the path does not throw. The target member stays at its default, or gets the value of
  `@Default`; a `none` argument to a generated method returns `none`.
- A numeric conversion is written when it loses nothing, such as `i32` to `i64`. A lossy conversion is an error; write it
  as a converter instead.
- Arrays and `List<T>` are copied element-wise. A `mut T[]` and a `T[]` are converted into each other; an array that
  may be unset stays unset.
- A converter has to take one parameter of the type of the source member and return the type of the target member, and
  a target member needs a setter or a constructor parameter to be written. `Map` and `Constant` cannot name the same
  member, and a member cannot be mapped twice.
- A member of the source with no mapping and no target of the same name is reported as `Source member '…' has no target`,
  and one of the target as `Target member '…' has no source`. A path that does not exist, an unknown direction, a value
  that is no literal of the member type and a converter without a reverse converter are reported at the attribute that
  caused them.
- The mapped types may stand in another file or in a referenced library, and the mapper may be declared before them.
- `Mapper` is a scripted mixin: it is built from a parameterized quote and the functions of
  [Defining a mixin](defining.md#parameterized-quotes-and-scripted-mixins).

### Standard mixins and BCL interfaces

`Equality` and `Comparable` add `System.IEquatable<SELF>` and `System.IComparable<SELF>` to their target themselves; the
mixin template keeps the namespace and type arguments of generic interface names. A type can therefore simply write:

```sc
public class Point includes Equality {
    let X: i32;
    let Y: i32;
}
```

Generic interfaces can also be declared and implemented directly (see [Generics](../the-basics/data/generics.md)).
`Disposable`, `ToString` and the non-generic `System.IComparable` work the same way: an interface with a member is
emitted, a value has text, and `other as Point` unpacks the argument. `GetHashCode` is declared with `override`, so it
replaces `Object.GetHashCode`.

### Generic mixins

A mixin can declare type parameters after its name and a target type supplies them after `:`/`includes`:

```sc
mixin Producer<T> for class {
    implement SELF {
        func Produce(value: T) -> T {
            return value;
        }
    }
}

class IntProducer includes Producer<i32> {
}
```

The type arguments are substituted throughout the generated members, fields, requirements and interfaces, so
`Producer<System.Collections.Generic.List<string>>` works as well as primitives or several parameters
(`mixin Pairer<T, U>` with `includes Pairer<i32, string>`).

Type parameters can carry `where` constraints, as those of a generic class:

```sc
interface IMarker { func Mark() -> i32; }

mixin Tagged<T> for class where T : IMarker {
    implement SELF {
        func MarkOf(value: T) -> i32 { return value.Mark(); }
    }
}

class TaggedHolder includes Tagged<Tagged> {
}
```

The constraints are checked against the type arguments of `includes`: `class`, `struct`, `unmanaged`, `notnull`,
`default`, `new()`, a base class, an interface or another type parameter, combined and in several clauses. A
constraint that names another type parameter is substituted with its argument (for example `where T : U`). A
library mixin carries its `where` clauses in the template, so they are checked when another project includes it.

Still missing: the `ignore_fields: bool` parameter of `Serialize`.

## Exercises

1. Create a class `MixinCounter` with the fields `X` and `Y` and include the mixins `Equality`, `Hashing` and `Tolerance(3)`.
2. Compare two `MixinCounter` values whose coordinates differ by 2. Is Near true, and why?
