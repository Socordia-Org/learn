# Mixins

A mixin adds members, interfaces and metadata to a type without putting that type into an inheritance hierarchy. The type names the mixins it wants in its declaration, and the compiler generates the members while building.

> ⚠️ **Status: in progress.** The parser reads `mixin` and `includes` for classes, structs, interfaces, enums and unions; an `implement … includes …` block works for declared types, enums and types of another assembly (see [Using a mixin](#using-a-mixin)). The template language runs at compile time and includes type conditions, `$if`/`$when`/`$else`, compile-time variables, member loops for fields, properties, methods, parameters, constructors, indexers, attributes and constants, loop filters and ordering (including static members via `$isStatic`), name transforms, `$init`, `$factory`, `$doc` comments with placeholders and generated documentation from the mixin description, `$gensym`, and `$rule`/`$code` with category and interface fallbacks. An unused rule side is reported as SOC042. `requires` checks interfaces and member signatures, `$fields` and `$properties` also read types of referenced assemblies from metadata, and `where` constraints on generic mixin type parameters are checked. The editor completes mixins after `includes` and after the name of a class, struct, interface, enum or union declaration, filtered by the target kind. Inside a mixin it completes template directives, loops, predicates, values and transforms, loop options, rule selectors, `for` target kinds and `requires` member keywords; hover documents those tokens, and the highlighting colors them. A mixin name jumps to the declaration, and a member generated from a library mixin jumps to its original declaration in a read-only virtual document. A declaration that includes mixins shows a **Show generated code** CodeLens that opens a read-only preview of the generated mixin code. The standard mixins — `Equality`, `EqualityBy`, `Hashing`, `Comparable`, `Ordering`, `Tolerance`, `Arithmetic`, `Aggregates`, `Ranging`, `Increment`, `Identified`, `Versioned`, `Copy`, `CopyFrom`, `Disposable`, `ToString`, `Serialize`, `Deserialize`, `DebugPrint`, `Packable`, `Deconstruct`, `Collection`, `Iterator`, `Builder`, `Record` and `Freezable` — ship in `Socordia.Base`. `$quote` and `$splice` in mixin bodies are supported. Still missing: template debugging tooling (see [Limits](#limits)). The implemented parts are recorded in `docs/implemented.md`.

## Using a mixin

A type lists its mixins in an `includes` clause, after its base class and interfaces (`:`):

```sc
public class Point includes Equality, Hashing {
    let X: i32;
    let Y: i32;
}
```

After `includes` — and right after the name of a class, struct, interface, enum or union declaration — the editor
suggests mixins from open files and referenced libraries, filtered by the kind of target type.

The class now has the equality and inequality operators and a hash function, all generated from the two fields. Inheritance stays untouched: `Point` gets no base class from a mixin.

A mixin can take arguments, which are written like call arguments:

```sc
public class Point includes Tolerance(3) {
    let X: i32;
    let Y: i32;
}
```

Arguments are read at compile time, so they decide what the mixin generates, not what it does at run time.

A type that is already declared can be extended the same way, using the `implement` block:

```sc
implement Point includes Equality;
```

The `implement` block can also include a mixin on a type of another assembly:

```sc
implement System.ValueTuple<T1, T2> includes Deconstruct;
```

The mixin is expanded into the foreign type like into a local one, and the generated members become extension
members of that type. A type that is not declared in the compilation is described from the metadata of its assembly:
its public instance fields and properties are available to `$fields` and `$properties`, with generic type arguments
substituted into their types. The public fields of `System.ValueTuple` count as properties as well, so the standard
`Deconstruct` mixin sees `Item1` and `Item2` and gives the tuple `Deconstruct(out __Item1: T1, out __Item2: T2)`.

The resolved type must match the `for` clause of the mixin: class, struct, union, enum and interface are checked
against the runtime type it resolves to (`System.ValueTuple` is a struct, `System.DayOfWeek` an enum). Generic mixins
and generic targets work, as the example shows. A mixin without a `for` clause fits every kind, foreign types
included.

An `implement` block on a type of another assembly can add functions and properties; a property needs its type and at
least one accessor with a body because the foreign type has no field to store a value. A mixin that adds a field, an
interface or an attribute still needs a declaration in the same compilation:

- `Mixin 'Freezable' adds the field '__frozen', which needs the declaration of 'System.ValueTuple'.`
- `Mixin 'Marker' adds interfaces or attributes, which need the declaration of 'System.ValueTuple'.` — a mixin that only implements an interface or carries an attribute has nothing to copy into a foreign type.

The kind check uses the same message as for a local type: `Mixin 'Equality' cannot be used on struct 'System.ValueTuple', it fits class and struct.`

An enum is a mixin target as well. It can name mixins in its own declaration or receive them through `implement`:

```sc
public enum Day {
    Monday,
    Saturday,
    Sunday
}

public mixin Weekend for enum {
    implement SELF {
        func IsWeekend() -> bool {
            return self == Day::Saturday || self == Day::Sunday;
        }
    }
}

implement Day includes Weekend;

let weekend = Day::Sunday.IsWeekend();
```

The functions and properties a mixin generates for an enum become extension members, like members written in an
`implement` block for an enum: the enum type itself receives no methods. A declared enum can use `enum Day includes
Weekend { … }` as well as `implement Day includes Weekend;`. An attribute in the mixin is attached to the enum; an
enum cannot store fields or implement interfaces, so a mixin that adds a field or an interface is an error:

- `Mixin 'Identified' adds the field 'Id' to enum 'Color', which an enum cannot have.`
- `Mixin 'Disposable' adds interfaces to enum 'Color', which an enum cannot implement.`

A mixin for an enum should list `enum` in its `for` clause; a mixin without a `for` clause fits enums too. On a foreign
enum the runtime kind is checked against the `for` clause, so `for enum` accepts `System.DayOfWeek` and `for class` is
rejected.

## Defining a mixin

A mixin is declared with the `mixin` keyword. Its body holds ordinary declarations: attributes, `implements` names, fields, properties and functions. Functions that belong to the target type are written in an `implement SELF` block, the same block an extension method uses. A member declared `static` inside `implement SELF` becomes a static member of the target type: write `Type::Name` from outside, or the bare name inside the type. A `static` property gets a static backing field and static accessors; on a foreign target, static members are emitted as static members of the extension holder without a receiver, while instance members remain extension methods.

```sc
public mixin Equality for class, struct {
    implement SELF {
        func Equals(other: SELF) -> bool {
            $fields { if ($field != other.$field) { return false; } }
            return true;
        }

        operator func equality(lhs: SELF, rhs: SELF) -> bool {
            return lhs.Equals(rhs);
        }

        operator func inequality(lhs: SELF, rhs: SELF) -> bool {
            if (lhs.Equals(rhs)) {
                return false;
            }

            return true;
        }
    }
}
```

The parts of a declaration, in order:

| Part | Meaning |
|---|---|
| `mixin Name` | The name the `includes` clause uses. |
| `(parameter: type = default, …)` | Optional. Compile-time arguments, like a macro takes. |
| `for class, struct` | Optional. The kinds of type the mixin fits. Without it the mixin fits every kind. |
| `requires IComparable` | Optional. Interfaces and member signatures the target must already provide. |
| `requires func Clone() -> Self, prop Count: i32, let Value: string` | Optional member requirements. |
| `includes Equality, Hashing` | Optional. Other mixins whose members this mixin brings along. |
| `{ … }` | The declarations the mixin adds to the target. |

A mixin that needs the members of other mixins names them in its own `includes` clause. `Record` is the standard example:

```sc
public mixin Record for class, struct includes Equality, Hashing, Serialize, Deserialize, DebugPrint {
}
```

Every type that includes `Record` gets all five mixins. A type that writes both `Equality` and `Record` still gets the members once: a mixin is applied only once per target.

### `SELF`

`SELF` stands for the type the mixin is applied to, exactly as in an `implement` block over a type range. It can be used
wherever a type name is expected: as a parameter type, a return type or the receiver of an operator.

The placeholder is replaced before the declaration is read, so it works inside a string as well. That is how a generated
text carries the name of the type: `ToString`, `Serialize` and `DebugPrint` write `"SELF("`, `"SELF("` and `"SELF { "`
and the result reads `Point(1, 2)`, `Point(X=1, Y=2)` and `Point { X = 1, Y = 2 }`. A type is named by its own name
there, never by the path it was written with: `implement Shop.Point includes ToString;` still yields `Point(...)`.

### `implements` and attributes

An `implements` line in the mixin body adds the interface to the target, so the target has to implement it afterwards. An attribute in the body is attached to the target:

```sc
public mixin Disposable for class, struct {
    @System.Serializable

    implements System.IDisposable;

    implement SELF {
        func Dispose() {
            $fields { $field.Dispose(); }
        }
    }
}
```

Attributes written before the mixin declaration are attached to the target as well. Attribute arguments may contain mixin parameters and placeholders, which are substituted when the mixin is expanded:

```sc
@Category($label, 3)
public mixin Tagged(label: expr) for class { }

public class Point includes Tagged("core") { }
```

```sc
@Category("core", 3)
public class Point { }
```

### Parameters

A parameter is either a compile-time constant or one of the kinds a macro parameter can have:

- `bool`, `string`, `i32`, … take a constant of that type.
- `expr` takes any expression and pastes it into the generated code. In the body a parameter is written with a `$` in front of its name (`$factor`), as in a macro. A placeholder is accepted where an expression, a name or a type is expected (see below).
- `name` takes a plain identifier.
- `type` takes a type name.
- `block` takes a block, written after the arguments.

A parameter with a default may be left out. A mixin argument that does not match its parameter's kind is a compile error, the same check a macro call gets.

### `$` where a name or a type is expected

A parameter is filled in wherever a `$` marks it, so a mixin can generate a member without knowing what it is
called:

| Written | Where it works |
|---|---|
| `$factor` | An expression, as in a macro. |
| `func $member()` | A member name: a function, a field, a property or a parameter. |
| `-> $target`, `value: $target` | A type. |

```sc
public mixin Fielded(member: name) for class {
    implement SELF {
        let $member: i32;

        func $member() -> i32 {
            return $member + 1;
        }
    }
}
```

`class Point includes Fielded(Count)` declares the field `Count` and the member `Count()`. The name is filled in before
the declaration of the mixin is read, so the placeholder never reaches the compiler as a type or as a member.

A field written inside `implement SELF` belongs to the **declaration** of the type, not to the `implement` block: a
block carries members only, and the fields of a type are read from its declaration.
### `$fields`

A mixin that reads the fields of its target has to write one line per field, and it does not know the fields when it is written. A `$fields { … }` block is therefore repeated once per field of the target, with `$field` replaced by the field name:

```sc
public mixin Hashing for class, struct {
    implement SELF {
        func GetHashCode() -> i32 {
            let mut hash: i32 = 17;
            $fields { hash = hash * 31 + $field; }
            return hash;
        }
    }
}
```

For a type with the fields `X` and `Y` this generates two assignments, one for `X` and one for `Y`. `$fields` is what makes a single `Equals`, `CompareTo` or `GetHashCode` work for every type that includes the mixin. For a type of a referenced assembly, `$fields` reads its public instance fields from metadata.

A separator between the repetitions turns the block into a list. It stands in parentheses after the marker, so `$fields(", ") { $field }` becomes `X, Y`, which a call or an array can take:

```sc
public mixin Copy for class {
    implement SELF {
        constructor(original: SELF) {
            $fields { $field = original.$field; }
        }

        func Copy() -> SELF {
            return SELF::new(self);
        }
    }
}
```

`Copy` is the copy constructor gets from the compiler: it takes the original and reads its fields, so a type with a constructor of its own is copied without passing values through that constructor. A constructor a mixin generates does not replace the field constructor the compiler adds — only one written in the source does — so a type that includes `Copy` stays constructible both ways.

The fields a mixin sees are all the fields of the target, including the ones another mixin of the same `includes` clause declares. The order of the clause therefore does not matter: `includes Copy, Versioned` copies the `Version` field that `Versioned` brings, even though `Copy` is named first.

A block that has to differ per field type — writing an `i32` as four bytes and a `string` with its length, say — uses `$code` inside the repetition and declares the code for each type with `$rule`, which the next section describes.

### `$properties`

The counterpart of `$fields` for properties is `$properties`. A `$properties { … }` block is repeated once per property of the target, with `$property` replaced by the property name and `$propertyType` by its declared type:

```sc
public mixin Resettable for class, struct {
    implement SELF {
        func Reset() {
            $properties { self.$property = 0; }
        }
    }
}
```

For a type with the properties `X` and `Y` this generates two assignments, one for `X` and one for `Y`. Like `$fields`, the block accepts a separator, so `$properties(", ") { $property }` becomes `X, Y`, and the expression form `$properties(' + ", " + ') { $property }` joins the values with `+` between the repetitions.

`$properties` sees the properties of the target — including the ones its `implement` blocks declare — and the ones another mixin of the same `includes` clause declares, also when that mixin writes them inside `implement SELF`. A property a mixin declares and another mixin reads is therefore found whichever order the `includes` clause puts them in. `self.$property` reads the property through its getter and writes it through its setter. `$elementType` is the element type of an array property; for every other property it is the declared type itself.

For a type of a referenced assembly, `$properties` also sees its public instance fields from metadata; they count as
properties. A `ValueTuple<T1, T2>` therefore has the properties `Item1` and `Item2` for a mixin such as `Deconstruct`,
although the tuple declares them as fields. For a declared class, fields remain the targets of `$fields` only.

### Compile-time logic and conditions

A mixin can keep or remove code for a target, and build code from the members the target already has. Conditions are
written with `$if`, `$when` or `$else`:

```sc
public mixin Kind for class {
    implement SELF {
        func Kind() -> i32 {
            let mut result = 2;
            $if $type.StartsWith("Pt") { result = 1; }
            $else if $has(field, Id) { result = 3; }
            return result;
        }
    }
}

public class PtBox includes Kind { }
public class Other includes Kind { }
```

`PtBox.Kind()` returns `1`. `$type` is the target type name: for a declared class it is the class name, and for a
foreign type it is the name written after `implement` (`implement System.DayOfWeek includes …`), so a prefix may be a
namespace or the beginning of a type name. `$type.StartsWith("…")` remains the common type-name test, but conditions
can be any compile-time expression.

#### Conditions and values

- `$if <condition> { … }`, `$when <condition> { … }`, `$else if <condition> { … }` and `$else { … }` choose one branch.
  Only the first matching branch is rendered.
- `$let name = <expression>;` stores a compile-time value; `$const` does the same and marks it constant. Read a
  variable or mixin parameter as `$name`. A `const` variable cannot be reassigned.
- Values are strings, booleans and numbers. The operators are `!`, `&&`, `||`, `==`, `!=`, `<`, `<=`, `>`, `>=`, `+`,
  `-`, `*`, `/` and `%`. String members are `StartsWith`, `EndsWith`, `Contains`, `ToUpper`, `ToUpperInvariant`,
  `ToLower`, `ToLowerInvariant`, `Trim`, `Replace` and `Length`.
- Predicates inspect the target and its members: `$has(field, X)`, `$has(property, X)`, `$has(method, X)`,
  `$has(parameter, X)`, `$has(constructor, X)`, `$has(indexer, X)`, `$has(attribute, X)` and
  `$has(constant, X)` (singular and plural kind names both work); `$hasAttribute(Name)`, `$implements(IFoo)`,
  `$is(class)` / `$is(struct)` / `$is(enum)` / `$is(union)` / `$is(interface)` and `$param(Name)`.
  `$fields()`, `$properties()`, `$methods()`, `$constructors()`, `$attributes()` and `$constants()` return the count.
  `$hasAttribute(Name, argument, …)` additionally requires the attribute to have exactly these argument values in
  order, for example `$hasAttribute(Category, "core", 3)` matches `@Category("core", 3)` and not
  `@Category("core", 4)` or `@Category("core")`.
- `$isMutable()` is true when the target type is mutable: a class, including a referenced class, or a `mut struct`.
  A plain `struct`, `enum`, `union`, `interface` and a referenced value type are immutable. `$isMutable(field, Count)`
  checks one member: it is true for a `let mut` field, a property or indexer with a setter or `mut get`, a `mut`
  method or a `mut` parameter. A missing member is not mutable. Inside a member loop, bare `$isMutable` is the
  mutability of the current member.
- `$isStatic()` is true when the target type is declared `static` (for example a `static class`). `$isStatic(field, Offset)`
  checks one member and is true for a `static let` field and for a `static` property, method or indexer. A missing member
  is not static. Inside a member loop, bare `$isStatic` is the staticness of the current member, so
  `$fields(where: $isStatic)` and the other member loops keep only static members.
- `$type`, `$target`, `$kind`, `$targetName` and mixin parameters are available anywhere a value is expected.

#### Member loops

A loop repeats its body once per matching member. The loop markers are `$fields`, `$properties`, `$methods`,
`$parameters`, `$constructors`, `$indexers`, `$attributes` and `$constants`. Inside the body the current member is
available as `$field`, `$property`, `$method`, `$parameter`, `$constructor`, `$indexer`, `$attribute` or
`$constant`; the common variables are `$name`, `$type` (also `$memberType`), `$kind`, `$index`, `$count`, `$first`,
`$last`, `$isStatic`, `$isReadOnly`, `$isMutable` and `$attributes`. In `$attributes` the current attribute also
exposes its full source text as `$attributeText` and its argument values, comma-separated, as `$arguments`; for
example `$attributes(where: $arguments == "core,3") { … }` selects `@Category("core", 3)`.

```sc
public mixin Listing for class {
    $fields(where: $name != "X", order: $name, descending: true) {
        let Extra$name: i32;
    }
}
```

A loop accepts a separator as its first argument or in the option list: `$fields(", ") { $name }` becomes `X, Y`.
The named options are `where:`, `order:`, `descending:` and `separator:`. `where` filters the members, `order` sorts
by the expression it names (lexicographically for text), and `descending: true` reverses that order. `$parameters`
loops the parameters of the enclosing method when it is inside one, otherwise the parameters of the target.

#### Transformations

A value can be transformed with `|` or called as a function: `$field|pascal` and `$pascal($field)` are the same.
The transforms are `upper`, `lower`, `pascal`, `camel`, `snake`, `prefix(...)`, `suffix(...)`, `concat(...)`,
`length`, `trim`, `replace(from, to)` and `gensym`. `$gensym(name)` appends a counter that is unique for each
expansion, so generated locals and temporaries do not collide:

```sc
public mixin Fresh for class {
    implement SELF {
        func Get() -> string { return $gensym(temp); }
    }
}
```

#### `$init`

`$init` generates a constructor around its block. Without an explicit parameter header it takes the target's primary
constructor parameters, including `mut`; an optional header before the block overrides that list:

```sc
public mixin Auto for class {
    $init {
        $fields { self.$name = $name; }
    }
}
```

`$init(x: i32) { … }` generates `constructor(x: i32) { … }`. Instance fields with an initializer get their default
assigned at the start of the generated constructor, before the explicit body statements. The block is rendered with the
same placeholders and loops as the rest of the mixin. When the target has a primary constructor and `$init` has no
header, the generated constructor replaces the primary constructor and receives its backing-field stores; the primary
constructor properties are still generated.

#### `$factory`

`$factory` generates a static factory method that returns an instance of the target type. The header before the block
names the factory and optionally declares its parameter list; without parentheses an empty parameter list is added:

```sc
public mixin Factories for class {
    $factory Create(X: i32) {
        return SELF::new(X);
    }

    $factory Origin {
        return SELF::new(0);
    }
}
```

This generates `static func Create(X: i32) -> Point { … }` and `static func Origin() -> Point { … }` for a class
`Point`. Name, parameters and body use the same placeholders, loops and transforms as the rest of the mixin, so a
factory can also be generated inside `$fields`. A factory without a name is reported as `A generated factory needs a
name.`.

#### `$doc`

`$doc("…")` writes a doc comment for the member that follows it. Its text uses the same placeholders, transforms,
loop values and mixin parameters as the rest of the mixin:

```sc
public mixin Documented for class {
    $fields {
        $doc("The copy of $field.")
        let Copy$field: i32;
    }
}
```

For a field `X`, this generates `/// <summary>The copy of X.</summary>` above `CopyX`. Text without `<` is escaped
and wrapped in `<summary>`; text that already contains XML markup is kept as written. A multi-line doc comment gets
one `///` prefix per line.

A doc comment on the mixin declaration documents every generated member that has no doc comment of its own. Its
placeholders expand for the member, including members inside `implement SELF`, where `SELF` becomes the target's
name. A member's own doc comment or `$doc` wins over the mixin description.

#### `$quote` and `$splice`

`$quote { … }` keeps a piece of template code under a name, and `$splice($name)` writes it at the place where it is
used. A quote binds with `$let` or `$const`, and it can be spliced any number of times, also inside a member loop. The
placeholders of the quoted code are resolved where it is spliced, so the same fragment can produce a different member
for every field:

```sc
public mixin Repeated for class {
    $let body = $quote { func Get$name() -> i32 { return 1; } };

    $fields { $splice($body) }
}

public class Point includes Repeated {
    let A: i32;
    let B: i32;
}
// generates GetA() and GetB()
```

A splice of a name that was never quoted is an error. In the mixin above, `$splice($missing)` reports `Mixin 'Repeated' has no quoted fragment named 'missing' to splice.` A quote that splices itself too deeply is reported as recursive.

### `$rule` and `$code`

A mixin that reads the fields of its target often has to do something different for a field of every type: an `i32`
is written as four bytes, a `string` with its length in front, and an own type through its own `Pack`. The mixin cannot
branch on a type, so it declares the code for each type itself with `$rule`, and `$code` asks for it.

```sc
public mixin Summary for class, struct {
    implement SELF {
        $rule(text, i32)    { "number" }
        $rule(text, string) { "text" }
        $rule(text, *)      { "other" }

        func Describe() -> string {
            return $fields(' + ", " + ') { $code(text, $field) };
        }
    }
}
```

For a target with an `i32` and a `string` field, `Describe` returns `"number, text"`.

#### Declaring a rule

A rule starts with `$rule`, names the side it belongs to and the types it applies to, and carries the code in its
block. It stands in the mixin body or in its `implement SELF` block; it is removed before the members are generated,
so it never becomes a member of the target.

| Part | Meaning |
|---|---|
| `$rule(side, …)` | The side. It is a free name: `write` and `read` are what `Packable` uses, a mixin can pick any name and is not tied to an I/O concept. |
| `i32`, `string`, … | A declared type the rule applies to, written as the field declaration writes it. |
| `*:IFoo` | A type that implements the interface `IFoo`. |
| `?class`, `?struct`, `?enum`, `?union`, `?interface` | A target of that kind. |
| `*[]` | Every array. |
| `*` | Every type that no more specific selector matched. |
| `{ … }` | The code the rule contributes. It may use `$value`, `$field`, `$fieldType`, `$property`, `$propertyType` and `$elementType`. |

Type arguments are scanned with balanced brackets, so a nested generic type such as `Dictionary<string, i32>` stays one
rule type instead of being split at its comma.

The parser reads a `$`-placeholder at a member position as a skipped declaration, so the mixin stays parseable without
the parser knowing what a rule is. The expander reads the rules from the source text of the mixin.

#### Asking for a rule

`$code(side, expression)` is replaced by the body of the rule that fits the **declared type of the member** the loop
repeats for — a field or a property. `$value` in the body stands for that expression, so a rule describes what to do
with a *value*, not with one member in particular — the same rule serves a field, a property and the element of an
array.

The rule with the highest specificity wins:

1. an exact type name (`i32`, `string`, `Point`, `Dictionary<string, i32>`),
2. `*:IFoo` when the member's type implements `IFoo`,
3. a target kind (`?class`, `?struct`, `?enum`, `?union`, `?interface`),
4. `*[]` when the field is an array,
5. `*` for every other type.

If two rules tie at the highest specificity, the expansion reports an ambiguity instead of picking one:
`Mixin 'Texted' has more than one 'text' rule that fits the type 'Point' of field 'X' on 'Thing'.`

Inside the body of a `*[]` rule the element type becomes the declared type for a nested `$code`, so a field of type
`Size[]` reaches the `*` rule of `Size` — that is how `Packable` packs an array of packable values:

```sc
$rule(write, *[]) {
    let __array_$field = $value;
    writer.Write(__array_$field.Length);
    let mut __index_$field = 0;
    while (__index_$field < __array_$field.Length) {
        $code(write, __array_$field[__index_$field])
        __index_$field = __index_$field + 1;
    }
}
```

#### Placeholders inside a rule

| Placeholder | Value |
|---|---|
| `$value` | The expression that was passed to `$code`. |
| `$field` | The name of the field. A rule can build local names from it (`__bytes_$field`), which keeps the locals of one field apart from those of the next field in the same member. |
| `$fieldType` | The declared type of the field, as it is written. |
| `$property` | The name of the property. A rule can build local names from it the same way as from `$field`. |
| `$propertyType` | The declared type of the property, as it is written. |
| `$elementType` | The element type of an array field or property; for every other member the declared type itself. |

#### What belongs where

The expander only selects and substitutes; it does not know what a rule *means*. That is what keeps it free of any
library knowledge: `Packable` writes with a `System.IO.BinaryWriter` because its rules say so, and a mixin that builds
text says `"number"` instead — both use the same mechanism.

A rule whose side no `$code` in the same mixin asks for can never be selected. The editor reports it as a warning
(`SOC042`) on the whole rule block: `Rule for side 'read' is never used: no $code in mixin 'Texted' asks for 'read'.`
A `$code` inside a rule body counts for the side it asks for; occurrences in comments and strings do not.

#### Limits

- An argument of `$code` must not contain a closing parenthesis. `$code(write, make(x))` is left alone, because the
  expander reads the argument up to the first `)`. Bind the value to a local first.
- A declared type that no rule matches is reported: `Mixin 'Serialize' has no 'text' rule for the type 'f64' of field
  'Ratio' on 'F'.` The placeholder stands in as an empty text, so this message is the only one the build reports.
- Rules match the type as it is written, not a resolved type. An alias such as `using Count as i32` is the text
  `Count`, so it needs a `$rule` of its own.

### `for` and `requires`

`for` limits the kinds of type a mixin can be applied to (`class`, `struct`, `union`, `enum`, `interface`), so a mixin
that generates fields cannot be put on an `enum` by accident. Without it the mixin fits every kind.

`requires` states what the target must provide before the mixin is applied. A clause can mix interfaces and member
requirements, separated by commas:

```sc
public mixin Named requires IComparable, func Clone() -> Self, prop Count: i32, let Value: string;
```

- An interface requirement (`IComparable`) must be implemented by the target, either directly or through a mixin
  added in the same `includes` clause.
- `func Name(parameters) -> Type` requires a function with that name, parameter types and return type. Parameter
  names are not compared; parameter types and count are.
- `prop Name: Type` requires a property with that name and type.
- `let Name: Type` requires a field with that name and type.
- `Self` and `SELF` in a requirement type stand for the target type, so `func Clone() -> Self` matches a member
  returning the class name.
- A member generated by another mixin in the same expansion satisfies a requirement; the order of the `includes`
  clause does not matter.
- The check runs once per applied mixin at compile time. A missing interface reports
  `Mixin 'Equality' requires 'IComparable', which 'Point' does not implement.`; a missing member reports
  `Mixin 'Named' requires 'prop Count: i32', which 'Person' does not provide.`

## Grammar

```ebnf
<mixin_parameter>    ::= <name> ":" <type> ("=" <constant>)?
<mixin_parameters>   ::= <mixin_parameter> "," <mixin_parameters> | <mixin_parameter>
<mixin_target>       ::= "class" | "struct" | "union" | "enum" | "interface"
<mixin_target_list>  ::= <mixin_target> "," <mixin_target_list> | <mixin_target>
<mixin_requirement>  ::= <typename_list> ";"
                       | "func" <name> "(" <parameters> ")" ("->" <type>)? ";"
                       | "prop" <name> ":" <type> ("{" <any_token>* "}")? ";"
                       | "let" <name> ":" <type> ";"
<mixin_requirement_list> ::= <mixin_requirement> ("," <mixin_requirement>)* ";"
<mixin_member>       ::= <attribute> | "implements" <typename_list> ";" | <implement_block>
                       | <field> | <property> | <function> | <mixin_rule>
                       | <mixin_doc> | <mixin_logic>

<mixin_type_parameters> ::= "<" <name> ("," <name>)* ">"

<mixin_declaration>  ::= <modifiers> "mixin" <name> <mixin_type_parameters>?
                         ("(" <mixin_parameters> ")")?
                         ("for" <mixin_target_list>)? ("requires" <mixin_requirement_list>)*
                         ("includes" <mixin_list>)?
                         "{" <mixin_member>* "}"

<mixin_reference>    ::= <name> ("<" <typename_list> ">")? ("(" <arguments> ")")?
<mixin_list>         ::= <mixin_reference> "," <mixin_list> | <mixin_reference>
<includes_clause>    ::= "includes" <mixin_list>

<mixin_rule>         ::= "$rule" "(" <name> "," <rule_selector> ("," <rule_selector>)* ")" "{" <any_token>* "}"
<rule_selector>      ::= <typename> | "*:" <typename> | "?" <mixin_target> | "*[]" | "*"
<field_code>         ::= "$code" "(" <name> "," <expression> ")"
<mixin_doc>          ::= "$doc" "(" <string> ")"
<mixin_logic>        ::= "$let" <name> "=" <expression> ";"
                       | "$const" <name> "=" <expression> ";"
                       | ("$if" | "$when") <expression> "{" <any_token>* "}"
                       | "$else" ("if" | "when")? <expression>? "{" <any_token>* "}"
                       | "$init" <parameters>? "{" <any_token>* "}"
                       | "$factory" <name> <parameters>? "{" <any_token>* "}"
                       | "$" <loop_kind> <loop_options>? "{" <any_token>* "}"
                       | "$" <transform> "(" <expression> ("," <expression>)* ")"
<loop_kind>          ::= "fields" | "properties" | "methods" | "parameters" | "constructors"
                       | "indexers" | "attributes" | "constants"
<loop_options>       ::= "(" (<string> | <loop_option> ("," <loop_option>)*) ")"
<loop_option>        ::= ("where" | "order" | "descending" | "separator") ":" <expression>

<placeholder>        ::= "$field" | "$property" | "$name" | "$type" | "$memberType" | "$kind" | "$index"
                       | "$count" | "$first" | "$last" | "$isStatic" | "$isReadOnly" | "$isMutable" | "$attributes"
                       | "$attributeText" | "$arguments" | "$value" | "$elementType"
                       | "$" <name> ("|" <transform> ("(" <arguments> ")")?)?
```

The `includes` clause belongs in the declaration of a class, struct, union, enum and interface, and in an `implement`
block. `class`, `struct`, `interface`, `enum` and `union` all read it, and an `implement` block also reads it for an
enum or a type of another assembly.

## How a mixin is expanded

The expansion runs after parsing and before the macros, so the generated members can use macros themselves:

1. **Collect.** Every `mixin` of the compilation is collected by name, including the mixins of the referenced libraries.
2. **Resolve.** A name in an `includes` clause is looked up. An unknown name is an error.
3. **Bind.** The arguments are evaluated at compile time and checked against the parameters.
4. **Clone.** The mixin body is copied, with `SELF` replaced by the target type, the `$`-placeholders of `expr` and `name` parameters filled in, the rules removed, compile-time variables and `$if`/`$when`/`$else` conditions evaluated, every member loop (`$fields`, `$properties`, `$methods`, `$parameters`, `$constructors`, `$indexers`, `$attributes`, `$constants`) filtered, ordered and repeated, `$init` turned into constructors, `$factory` turned into static factory methods, `$gensym` made unique, transforms applied, and every `$code` replaced by the selected rule of that member's declared type.
5. **Add.** The `implement SELF` blocks become `implement <target>` blocks, the `implements` names are added to the target's interface list, and the rendered attributes are attached to the target.

After step 5 the generated members are ordinary declarations. They are checked, lowered, emitted and shown by the editor like members written by hand.

Further rules:

- Mixins are applied in the order they are written. A mixin can itself use `includes`; the mixins it names are applied as well, in the order written. Each mixin is applied only once, so a cycle between mixins terminates instead of repeating.
- A member the type declares itself wins over a member a mixin would generate. This is how a type replaces a generated `Serialize` with its own.
- Two mixins that generate the same signature are an error, so a conflict is never resolved silently.
- A generated member keeps a reference to the mixin it came from, so the editor can show where the member comes from.

### A mixin in a library

A mixin declaration also becomes a type in the assembly, named after the mixin. The type is empty, because the
generated members live in the types that include the mixin, and it is marked with `MixinAttribute` from
`Socordia.Core.CompilerService`. The attribute carries the kinds of the `for` clause as `MixinKinds`, and `Any` when
the declaration names none.

A jump to the declaration of a library mixin's generated member opens a read-only virtual document with the mixin's
original declaration and lands on the member's name. If the library carries no declaration source, hover still names
the mixin and the jump stays empty.

The declaration's source is stored in the mixin's template, which the mixin's type carries in `Describe()`, so a
compilation that only references the library can expand it. The library's `MacroLibAttribute` is left to macros and no
longer contains mixin declarations. The type is what a tool reads: an `includes` clause offers the mixins of the
referenced libraries from it, narrowed to the kinds that fit the type it belongs to.

## Diagnostics

| Situation | Message |
|---|---|
| Unknown mixin | `Mixin 'Equality' is not known.` |
| Wrong kind of type | `Mixin 'Equality' cannot be used on enum 'Color', it fits class and struct.` |
| Field on an enum | `Mixin 'Identified' adds the field 'Id' to enum 'Color', which an enum cannot have.` |
| Interface on an enum | `Mixin 'Disposable' adds interfaces to enum 'Color', which an enum cannot implement.` |
| Missing interface requirement | `Mixin 'Equality' requires 'IComparable', which 'Point' does not implement.` |
| Missing member requirement | `Mixin 'Named' requires 'prop Count: i32', which 'Person' does not provide.` |
| Ambiguous rule selection | `Mixin 'Texted' has more than one 'text' rule that fits the type 'Point' of field 'X' on 'Thing'.` |
| Missing rule for a type | `Mixin 'Serialize' has no 'text' rule for the type 'f64' of field 'Ratio' on 'F'.` |
| Unused rule side (`SOC042`) | `Rule for side 'read' is never used: no $code in mixin 'Texted' asks for 'read'.` |
| Conflict between mixins | `Mixin 'Hashing' and 'Equality' both declare 'GetHashCode'.` |
| Bad argument kind | `Argument 'true' for parameter 'count' must be an i32.` |

## Mixins in the standard library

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
| `Identified` | class, struct | the field `Id` |
| `Versioned` | class, struct | the field `Version` |
| `Copy` | class | copy constructor and `Copy` |
| `CopyFrom` | class, struct | `CopyFrom(other)`, which sets every field of the receiver to the field of `other` |
| `Disposable` | class, struct | `Dispose` and the interface `System.IDisposable` |
| `ToString` | class, struct | `ToString`, as an `override` of the runtime's member |
| `Packable` | class, struct | `Pack`, which returns the fields as bytes, and `Unpack`, which reads them back |
| `Deconstruct` | class, struct | `Deconstruct` with one `out` parameter per property (built with `$properties`) |
| `Collection<T>(field)` | class, struct | properties `Count`, `IsEmpty`, methods `At`, `Put`, `First`, `Last` over the array field |
| `Iterator<T>(field)` | class, struct | cursor field, constructor `new(values: T[])`, `Reset`, `HasNext`, `Next` over the array field |
| `Builder` | class, struct | a nested class `Builder` with `With<Field>(value)` per field, and `Build`, which returns a new instance |
| `Record` | class, struct | `Equality`, `Hashing`, `Serialize`, `Deserialize` and `DebugPrint` via its own `includes` |
| `Freezable` | class, struct | field `__frozen`, `Freeze`, property `IsFrozen`, `EnsureMutable` |

Most of them build their result from the fields of the target with `$fields`, and `Deconstruct` builds on the properties with `$properties`; `Collection` and `Iterator` work on the array field named by their argument:

```sc
public class Point includes Equality, Hashing, Comparable, Copy {
    let X: i32;
    let Y: i32;
}
```

`Point` now has `Equals(Point)`, `==`, `!=`, `CompareTo(Point)`, `GetHashCode()` and `Copy()`.

`Builder` adds a nested class `Builder` to the type, with a fluent setter for every field and a `Build` that returns a
new instance of the type:

```sc
public class Person includes Builder {
    let mut Name: string;
    let mut Age: i32;

    constructor(name: string, age: i32) {
        self.Name = name;
        self.Age = age;
    }
}

let person = Person.Builder::new().WithName("Ada").WithAge(36).Build();
```

`WithName` and `WithAge` set the field in the builder and return the builder, so the calls chain. `Build` passes the
values to the constructor of `Person` and returns the new instance; the builder itself is not changed by `Build`.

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
`Deconstruct` and declares one variable per out parameter (see [Variables](the-basics/variables/README.md)).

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

`Collection<T>(field)` and `Iterator<T>(field)` wrap an array field whose name is passed as a compile-time argument. The type argument is the element type of the array:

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

`Collection` adds the properties `Count` and `IsEmpty` (read without parentheses) and the methods `At(index)`,
`Put(index, value)`, `First` and `Last`; the array keeps its storage and its `Length`. `Iterator` adds the cursor field `__cursor`, a constructor `new(values: T[])` that stores
the array and starts at zero, and `Reset`, `HasNext`, `Next` for a `while`-loop walk. Both mixins can be combined; the
constructor from `Iterator` and the field constructor stay both usable.

Two pairs are alternatives, because both members have the same signature: `Equality` and `EqualityBy(field)` both declare `Equals`, and `Comparable` and `Ordering(field)` both declare `CompareTo`. A type takes one of each pair, and two of them at once is a conflict, which the compiler reports.

```sc
// The values are the same when their identity is the same, and they are ordered by that identity. The other fields
// do not take part.
public class Message includes Identified, Versioned, EqualityBy(Id), Ordering(Id) {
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
public struct Point includes DebugPrint {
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
}

implement Settings {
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

### Standard mixins and BCL interfaces

`Equality` and `Comparable` add `System.IEquatable<SELF>` and `System.IComparable<SELF>` to their target themselves; the
mixin template keeps the namespace and type arguments of generic interface names. A type can therefore simply write:

```sc
public class Point includes Equality {
    let X: i32;
    let Y: i32;
}
```

Generic interfaces can also be declared and implemented directly (see [Generics](the-basics/data-1/generics.md)).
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

## Mixins from a library

A mixin is expanded from its template, because the generated members depend on the target type. A library's mixin declaration type carries that template in `Describe()`, including the original declaration source. A program that references the library reads the template from its metadata and expands it: a mixin declared in a referenced library is used exactly like a local one — `public class Point includes Equality` works without compiling the library's sources again.

Only mixins are stored in their declaration types; macros stay in the assembly-level `MacroLibAttribute`. The units, rules and types of the library are compiled into its metadata already, so they are not part of either source.

The editor reads the same templates, so `includes Equality` is known while you type and not reported as an unknown mixin. Hovering a member that a mixin generated shows its signature and where it came from:

```text
func Equals(other: Point): bool

From mixin `Equality`
```

A jump to the definition needs a source to open. For a mixin declared in your own project — in the same document or in another one that is open — the jump lands on the member inside the mixin, and the name in `includes` lands on the mixin declaration. For a mixin of a library, the editor opens a read-only virtual document containing the mixin's original declaration and lands on the member's name inside it. If the library carries no declaration source, there is nothing to open and the jump stays empty; hover still names the mixin.

## Editor support

The editor reads mixin templates from the text while the declaration is still incomplete, because the template
language is expanded only after parsing. Completion, hover and highlighting therefore work while a mixin is being
written, not only after it compiles.

- **Mixins in a declaration.** After `includes` and after the name of a class, struct, interface, enum or union, the
  editor lists the mixins that fit the target kind. A mixin declared with `for enum` is offered on an enum, and one
  with `for union` on a union.
- **Template tokens.** After `$` in a mixin body the editor completes directives (`$if`, `$when`, `$else`, `$let`,
  `$const`, `$init`, `$factory`, `$doc`, `$rule`, `$code`), member loops (`$fields`, `$properties`, `$methods`, `$parameters`,
  `$constructors`, `$indexers`, `$attributes`, `$constants`), predicates (`$has`, `$hasAttribute`, `$implements`,
  `$is`, `$param`), the loop and rule values (`$name`, `$type`, `$field`, `$value`, …) and transforms (`$pascal`,
  `$upper`, `$gensym`, …).
- **Transforms after `|`.** After a `$` expression and `|`, the editor offers `upper`, `lower`, `pascal`, `camel`,
  `snake`, `prefix`, `suffix`, `concat`, `length`, `trim`, `replace` and `gensym`. Chained transforms such as
  `$field|pascal|prefix(Get)` complete after every `|`.
- **Loop options.** Inside the parentheses of a loop, at the start of an argument, the editor offers `where:`,
  `order:`, `descending:` and `separator:`.
- **Rule selectors.** In `$rule(side, …)` after the first comma the editor offers `?class`, `?struct`, `?enum`,
  `?union`, `?interface`, `*[]`, `*:IFoo` and `*`.
- **Header clauses.** After `for` the editor offers the target kinds (`class`, `struct`, `union`, `enum`, `interface`).
  After `requires`, in the header or at the start of a body statement, it offers `func`, `prop` and `let` at the
  start of a requirement; inside a member signature normal type and member completion remains available.
- **Hover and highlighting.** Hovering a template token, a transform after `|`, a loop option or a rule selector shows
  the same explanation as completion. The grammar colors directives, loops, functions, values, loop options, selectors
  and transform chains separately from ordinary `$` placeholders and keywords.
- **Generated-code preview.** Above a class, struct, interface, enum, union or `implement … includes …` declaration
  that includes mixins, the editor shows a **Show generated code** CodeLens. It opens a read-only preview beside the
  editor (`socordia-generated:` virtual document) with the code each mixin generated for that target, grouped under
  `// from mixin <Name>`. The server expands the current editor buffer, so unsaved edits are included. If the target
  has no generated code, the preview says so. The lens can be disabled with `socordia.generatedCodeLens.enabled`
  (default `true`).

Template completion and hover are text-based; they describe the syntax and do not evaluate compile-time expressions
or check whether a particular loop applies to the target type.

## Limits

- A mixin adds members to the type it is applied to. It cannot replace the type or change its base class.
- `for`, `requires` and compile-time logic are checked at compile time. The generated members and the template, with
  its declaration source, survive in the assembly; the compile-time logic itself does not run at runtime.
- `$quote`/`$splice` splice source text and placeholders, not syntax trees; generated code is assembled from source
  text. Hygiene is limited to `$gensym` and explicit local names.
- Static members of a referenced assembly are not part of `$fields`/`$properties`; `$isStatic` covers members declared
  on the target type. Static members a mixin generates are emitted as `static` members of the target, including static
  properties and functions; a `static` member in an `implement` block on a foreign type also becomes a static member of
  the extension holder without a receiver, while instance extensions keep theirs.
- Record-specific mixin behavior is not planned. The standard `Record` mixin and the ordinary mixin constructs cover
  types that include it.
- There is no template debugger yet.
