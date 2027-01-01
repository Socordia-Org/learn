# Defining a mixin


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
public mixin Record for class, struct includes Constructor, Equality, Hashing, Serialize, Deserialize, DebugPrint {
}
```

Every type that includes `Record` gets all six mixins. A type that writes both `Equality` and `Record` still gets the members once: a mixin is applied only once per target.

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

Two further types take a keyword: `accessModifier` accepts `public`, `internal`, `protected` and `private`, and
`modifier` accepts these and `static`, `abstract`, `sealed`, `virtual`, `override`, `async`, `extern`, `mut` and
`operator`. The value is pasted where a modifier stands, and any other value is a compile error:

```sc
public mixin Factory(access: accessModifier = public) for class {
    implement SELF {
        $access static func Empty() -> SELF { return SELF::new(); }
    }
}

public class Cart includes Factory(access: internal) {
}
```

A `name` parameter with a default works as a choice: its value is compared in `$if`, so a mixin can generate one of
two methods. Here `forward` gives only `ToTarget` and `reverse` only `ToSource`:

```sc
public mixin Mapping<TSource>(direction: name = both) for class {
    $if $direction != "reverse" {
        implement SELF { static func ToTarget(source: TSource) -> SELF { return SELF::new(); } }
    }
    $if $direction != "forward" {
        implement SELF { static func ToSource(target: SELF) -> TSource { return TSource::new(); } }
    }
}
```

The transform `$raw($text)` pastes the text of a string argument without its quotes.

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

`Copy` adds a copy constructor: it takes the original and reads its fields, so a type with a constructor of its own is copied without passing values through that constructor. A type that also includes [`Constructor`](../extended/oop/constructors.md#constructor-from-the-fields) is constructible both from the original and from its fields.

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
- `$hasMemberOf(Type, name)` is true when another type has a field or property of that name, including one it inherits.
  The type is found the same way as for `of:`. Unlike `$has(kind, name)`, it reads a type the mixin is not applied to.
  An unknown type is reported as an error.
- `$attributeCount(name)` is the number of class attributes whose second argument is `name`. For a `@Map(source, target)`
  attribute that is the target field, so `$attributeCount($name)` inside a field loop tells whether that field is mapped.
  It reads class attributes only, like `$attributes`.
- `$attributeCount(Name, target)` counts the class attributes named `Name` (with or without the `Attribute` suffix) whose
  first argument is `target`. `$attributeCount(Ignore, $name) > 0` tells whether a field is ignored, and
  `$attributeCount(Constant, $name) > 0` whether it has a fixed value.
- `$typeof(Type.member.member)` yields the declared type of the last member of a dotted path. The path is read as
  written, so `Source.Name` is one argument. `Type` can be a full name or a type parameter of the mixin. It also stands
  where a type is expected, as in `let value: $typeof(Source.Name);`. A path that names no member is reported as an
  error. Inside a string it is not available.
- `$error(text)` reports an error with its text, and `$warning(text)` a warning. An error stops the compilation; a
  warning does not. The message points at the `includes` clause. `$error(text, at: attribute)` and
  `$warning(text, at: attribute)` point at that attribute of the target instead: `at: $attribute` is the current one of
  an `$attributes` loop, and `at: Map` the first attribute of that name.- `$type`, `$target`, `$kind`, `$targetName` and mixin parameters are available anywhere a value is expected.

#### Member loops

A loop repeats its body once per matching member. The loop markers are `$fields`, `$properties`, `$methods`,
`$parameters`, `$constructors`, `$indexers`, `$attributes`, `$constants` and `$members`. Inside the body the current member is
available as `$field`, `$property`, `$method`, `$parameter`, `$constructor`, `$indexer`, `$attribute` or
`$constant`; the common variables are `$name`, `$type` (also `$memberType`), `$kind`, `$index`, `$count`, `$first`,
`$last`, `$isStatic`, `$isReadOnly`, `$isMutable` and `$attributes`. In `$attributes` the current attribute also
exposes its full source text as `$attributeText` and its argument values, comma-separated, as `$arguments`; for
example `$attributes(where: $arguments == "core,3") { … }` selects `@Category("core", 3)`.

Each argument of the current attribute is also available on its own: `$arg0`, `$arg1`, and so on, and `$argCount` is
the number of arguments. A value with a comma stays one argument, so `@Map("Address, City", "City")` gives `$arg0` as
`Address, City`. A string argument is read without its quotes. The transform `|quote` writes a value as an escaped
string literal: a quote and a backslash inside the value are escaped, so a value `say "hi"\` becomes the literal
`"say \"hi\"\\"`. An `$argN` past the last argument is reported as an error.

```sc
public mixin Listing for class {
    $fields(where: $name != "X", order: $name, descending: true) {
        let Extra$name: i32;
    }
}
```

A loop accepts a separator as its first argument or in the option list: `$fields(", ") { $name }` becomes `X, Y`.
The named options are `where:`, `order:`, `descending:`, `separator:` and `of:`. `where` filters the members, `order` sorts
by the expression it names (lexicographically for text), and `descending: true` reverses that order. `$parameters`
loops the parameters of the enclosing method when it is inside one, otherwise the parameters of the target.

`of:` repeats the loop over the members of another type instead of the type the mixin is included in. It takes the
name of a type of the compilation or of a referenced library, and it works with `$fields`, `$properties`, `$members`
and `$parameters`:

```sc
public mixin Copies for class {
    $fields(of: Person) { let Copy$name: bool; }
}
```

- Inherited members are included.
- `$members(of:)` follows the rule of `$members`: inherited constructor parameters first, then the type's own fields
  and mutable properties.
- `$parameters(of:)` repeats over the parameters of the widest constructor of the type, or of its base when it
  declares none.
- Members that the mixins of the other type add are seen, also when that type is declared later or in another file.
- A type of the compilation wins over a referenced type of the same name. When the name still fits more than one type,
  it is an error and the full name, such as `Shop.Person`, has to be written.
- An unknown type is reported as an error. Inside an `$attributes` loop these errors point at the current attribute.

A mixin with a type parameter can pass it on: `of:` takes the bound type, so `$fields(of: TSource)` reads the members of
the type the mixin was included with. A generic type expression such as `List<TSource>` is bound the same way, with each
type argument replaced.
Inside a field or property loop, `$outer` is the name of the enclosing member. It stays the same in a nested attribute
loop, where `$name` is overwritten by the inner loop:

```sc
public mixin Labels for class {
    $fields {
        $attributes(where: $arg1 == $outer) { let Label$outer: string = $arg0|quote; }
    }
}
```

Outside a field or property loop `$outer` is an error.

`$members` is what a value of the type is built from: the constructor parameters of the base class, then the instance
fields that do not begin with `__` and the properties with a setter. `$name` and `$memberType` describe the current one,
and `$kind` is `inherited`, `field` or `property`. `Constructor` and `Builder` are written with it.

A loop also stands in a parameter list. With options the separator is written as `separator:`:

```sc
public mixin FieldsOnly(access: accessModifier = public) for class, struct {
    implement SELF {
        $access constructor($members(where: $kind == "field", separator: ", ") { $name: $memberType }) {
            $members(where: $kind == "field") { self.$name = $name; }
        }
    }
}

public class Pair includes FieldsOnly(access: internal) {
    let Left: i32;
    let Right: i32;
}
```

Inside a `$type` block write `$memberType` for the type of a member, because `$type` starts a nested type there.

#### A constructor of the mixin

The compiler writes no constructor that takes the fields. The standard mixin `Constructor` is an ordinary mixin and
shows the pieces together: a modifier parameter, the `$members` loop in the parameter list and in the body, and a
`where:` condition that picks the members:

```sc
public mixin Constructor(use: name = all, access: accessModifier = public) for class, struct {
    implement SELF {
        $access constructor($members(where: $kind == "inherited" || $use == "all" || $kind == "field" && $use == "fields" || $kind == "property" && $use == "properties", separator: ", ") { $name: $type }) {
            $members(where: $kind == "field" && $use != "properties" || $kind == "property" && $use != "fields") { self.$name = $name; }
        }
    }
}
```

`&&` binds stronger than `||`. A `name` parameter such as `use` is compared with the word in quotes.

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

#### Parameterized quotes and scripted mixins

A quote can take parameters: `$let name = $quote(parameter: kind, …) { … };`. A mixin that declares at least one such
quote is *scripted*. In a scripted mixin the quotes and every member that calls `$splice(` are run as scripts: plain
code is copied into the generated member, and the `$` constructs are executed.

```sc
public mixin Paths<TRoot> for class {
    $let walk = $quote(type: type, prefix: string) {
        $for m in members(type) {
            $if isKnownType(m.type) { $splice(walk, m.type, prefix + m.name + "_"); }
            $else { let $(prefix + m.name): i32; }
        }
    };

    implement SELF { $splice(walk, TRoot, "p_") }
}

public class Leaf { let X: i32; let Y: i32; }
public class Root { let A: Leaf; let B: i32; }
public class Holder includes Paths<Root> { }
// generates p_A_X, p_A_Y and p_B
```

- `$splice(name, argument, …)` runs the quote with the arguments bound to its parameters. A member-level `$splice(…)`
  takes no `;`.
- `$let name = expression;` declares a variable in the current scope. `$set name = expression;` assigns a variable of an
  enclosing scope, which has to be declared with `$let` first.
- `$if condition { … } $else if condition { … } $else { … }` picks one branch.
- `$for name in expression { … }` repeats its body once per item of a list, with `name` bound in the body.
- `$name` and `$function(…)` write the value of a variable or the result of a call, and `$(expression)` the value of
  any expression. Everything else is copied into the output.
- In copied code, `SELF` and the type parameters of the mixin become their types. A mixin parameter that is no type
  parameter is read as `$name`.
- Values are text, booleans, numbers, lists and the reflected values below. The operators are `!`, `&&`, `||`, `==`,
  `!=`, `<`, `<=`, `>`, `>=`, `+` (numbers or text), `-` and `.` for the properties of a reflected value.
- `$error(text, at: attribute);` and `$warning(text, at: attribute);` report a message at that attribute of the target;
  without `at:` it points at the `includes` clause. The same functions work in an expression, where `error(text)`
  writes nothing and evaluates to none.
- A splice of a name that was never quoted, an argument count that does not fit the quote and a quote that splices
  itself more than 64 times are reported as errors. A mistake in a script is a compile error and never stops the
  compiler.
- A type that a script reads gets its own mixins applied first, so members and constructors that another mixin adds are
  visible to the script.

A reflected value carries properties:

| Value | Properties |
| --- | --- |
| `members(T)`, `member(T, name)`, `memberIgnoringCase(T, name)` | `name`, `type`, `canWrite`, `isStored` |
| `constructors(T)` | `parameters` |
| a parameter of a constructor or method | `name`, `type` |
| `methods(T)` | `name`, `isStatic`, `returnType`, `parameters` |
| `mixinOf(T, mixin)` | `typeArguments`, `arguments` |

The functions of a script:

| Function | Value |
| --- | --- |
| `members(T)` | The public fields and properties of a type, inherited ones first. |
| `member(T, name)`, `memberIgnoringCase(T, name)` | One member of a type by name, or none. |
| `memberType(T, path)` | The declared type at the end of a dotted path of a type, or none when the path does not exist. |
| `constructors(T)` | The public constructors of a type, written ones and those its mixins added. |
| `methods(T)` | The methods a type declared in this compilation declares. |
| `constructionMembers(T)` | What a value of a type of this compilation is built from, as `$members` lists it: each with `name`, `type` and `kind`. |
| `declares(T, name)` | Whether a type of this compilation has a member or nested type of that name, private ones included. |
| `mixinOf(T, mixin)` | The type arguments and arguments of a mixin the type includes, or none. |
| `simpleName(T)` | The last segment of a type name without its type arguments. |
| `isKnownType(T)`, `isStruct(T)`, `canBeNone(T)` | Whether a type is known, whether it is a struct, whether a value of it can be none. |
| `isAssignable(from, to)` | Whether `from` is `to` or derives from or implements it. |
| `isSameType(a, b)` | Whether two written type names name the same type; `System.Int32` and `i32` are the same. |
| `isArray(T)`, `isImmutableArray(T)`, `elementOf(T)` | Whether a type is an array, whether it is an immutable array, the element type of an array or a list. |
| `wideningMethod(from, to)` | The `System.Convert` method of a lossless numeric conversion, or none. |
| `literal(text, T)` | The text as a literal of the type, or none when it is no value of it. |
| `attributes(name)` | The attributes of the type the mixin is applied to, of that name or all with no argument. |
| `argument(attribute, index)` | The argument at that place of an attribute, empty past the end. |
| `list(…)`, `append(list, item)`, `item(list, index)`, `count(list)`, `contains(list, item)` | Lists. |
| `join(list, separator)`, `split(text, separator)`, `startsWith(text, prefix)` | Text. |
| `local()` | A new name for a local of the generated code. |

The `Mapper` of the [standard mixins](standard.md#mapper) is written with these features.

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
| `*:mixin:Json` | A type that includes the mixin `Json` in its `includes` clause. |
| `?class`, `?struct`, `?enum`, `?union`, `?interface` | A target of that kind. |
| `*[]` | Every array. |
| `*` | Every type that no more specific selector matched. |
| `{ … }` | The code the rule contributes. It may use `$value`, `$field`, `$fieldType`, `$property`, `$propertyType` and `$elementType`. |

Type arguments are scanned with balanced brackets, so a nested generic type such as `Dictionary<string, i32>` stays one
rule type instead of being split at its comma.

Several types can share one rule by listing them after the side. The code is written once:

```sc
$rule(text, bool, u8, i8, i16, u16, i32, u32, i64, u64, char) { System.Convert::ToString($value) }
```

The parser reads a `$`-placeholder at a member position as a skipped declaration, so the mixin stays parseable without
the parser knowing what a rule is. The expander reads the rules from the source text of the mixin.

#### Asking for a rule

`$code(side, expression)` is replaced by the body of the rule that fits the **declared type of the member** the loop
repeats for — a field or a property. `$value` in the body stands for that expression, so a rule describes what to do
with a *value*, not with one member in particular — the same rule serves a field, a property and the element of an
array.

The rule with the highest specificity wins:

1. an exact type name (`i32`, `string`, `Point`, `Dictionary<string, i32>`),
2. `*:IFoo` when the member's type implements `IFoo`, or `*:mixin:Json` when the target includes the mixin `Json`,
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
- `event Name: Type` requires an event with that name and handler type. The handler type is compared by its last name,
  so `EventHandler` and `System.EventHandler` count as the same type.
- `Self` and `SELF` in a requirement type stand for the target type, so `func Clone() -> Self` matches a member
  returning the class name.
- An attribute requirement names an attribute class ending in `Attribute`, for example `requires MapAttribute;`. The
  target type must carry that attribute. The suffix is dropped for the check, so `MapAttribute` matches `@Map`.
- A member generated by another mixin in the same expansion satisfies a requirement; the order of the `includes`
  clause does not matter.
- The check runs once per applied mixin at compile time. A missing interface reports
  `Mixin 'Equality' requires 'IComparable', which 'Point' does not implement.`; a missing member reports
  `Mixin 'Named' requires 'prop Count: i32', which 'Person' does not provide.`

## Worked example: a mapper

A mapper copies one class into another by matching field names, and uses attributes on the target to say where a
field comes from. The mixin below builds a `ToTarget` function from the source fields. The `@Map` attributes are
read with `$attributes`, `$attributeCount` and `$outer`, as in the rules above.

```sc
public mixin FlatMap<TSource> for class
{
    implement SELF
    {
        static func ToTarget(source: TSource) -> SELF
        {
            return SELF::new($fields(separator: ", ") {
                $attributes(where: $arg1 == $outer) { $if $argCount == 3 { SELF::$arg2(source.$arg0) } $else { source.$arg0 } }
            });
        }
    }
}

public class Source includes Constructor
{
    let Age: i32;
}

@Map("Age", "Label", "Describe")
public class Target includes Constructor, FlatMap<Source>
{
    let Label: string;

    static func Describe(age: i32) -> string
    {
        return age > 30 ? "older" : "younger";
    }
}
```

- `@Map(source, target)` names the source field and the target field. A third argument is a static method of the
  target type that converts the value, and a fourth is the method that converts it back.
- `@Default(target, value)` gives the target field a value when the source path yields `none`. The check is made in the
  generated code, so a `none` object in the middle of a path does not reach the field access.
- `@Ignore(target)` leaves the target field at its default value, and `@Constant(target, value)` sets it to a fixed
  value. Both are read with `$attributeCount(Ignore, $name)` and `$attributeCount(Constant, $name)`.
- A source path such as `"Address.City"` is flattened into the target field by this mixin. The standard `Mapper`
  mixin of the base library rebuilds a nested target object from its own fields as well, reads the reverse direction
  from the same attributes and reports a problem at the attribute that caused it; see
  [standard mixins](standard.md#mapper).
- A converter can take a whole list. It maps each element with a query, such as
  `from age in ages select age > 30 ? "older" : "younger"`, and returns the sequence, so the target gets the mapped
  list.
- A target field with no `@Map` takes the source field of its own name. If there is neither, the mapper reports
  `no @Map and no source field of the same name`.

## Exercises

1. Write a mixin Labelled for classes that adds a Label function in an implement SELF block, and include it in a class with a field X.
2. Add a second Label function with a different name to the mixin. Does the class still compile?
