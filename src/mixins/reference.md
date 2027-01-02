# Mixin reference

## Grammar

The grammar is in the [grammar reference](../reference/grammar.md).

The `includes` clause belongs in the declaration of a class, struct, union, enum and interface, and in an `implement`
block. `class`, `struct`, `interface`, `enum` and `union` all read it, and an `implement` block also reads it for an
enum or a type of another assembly.

## How a mixin is expanded

The expansion runs after parsing and before the macros, so the generated members can use macros themselves:

1. **Collect.** Every `mixin` of the compilation is collected by name, including the mixins of the referenced libraries.
2. **Resolve.** A name in an `includes` clause is looked up. An unknown name is an error.
3. **Bind.** The arguments are evaluated at compile time and checked against the parameters.
4. **Clone.** The mixin body is copied, with `SELF` replaced by the target type, the `$`-placeholders of `expr` and `name` parameters filled in, the rules removed, compile-time variables and `$if`/`$when`/`$else` conditions evaluated, every member loop (`$fields`, `$properties`, `$methods`, `$parameters`, `$constructors`, `$indexers`, `$attributes`, `$constants`, `$members`) filtered, ordered and repeated, `$init` turned into constructors, `$factory` turned into static factory methods, `$gensym` made unique, transforms applied, and every `$code` replaced by the selected rule of that member's declared type. A mixin that declares a parameterized quote (`$quote(parameter: kind, …)`) is scripted: its quotes and its `$splice` members are run as scripts, with `$let`, `$set`, `$if`, `$for`, `$(…)` and the compile-time functions evaluated (see [Defining a mixin](defining.md#parameterized-quotes-and-scripted-mixins)). A type that a script reads gets its own mixins applied first.
5. **Add.** The `implement SELF` blocks become `implement <target>` blocks, the `implements` names are added to the target's interface list, and the rendered attributes are attached to the target.

After step 5 the generated members are ordinary declarations. They are checked, lowered, emitted and shown by the editor like members written by hand.

Further rules:

- Mixins are applied in the order they are written. A mixin can itself use `includes`; the mixins it names are applied as well, in the order written. Each mixin is applied only once, so a cycle between mixins terminates instead of repeating.
- A member the type declares itself, in its body or in an `implement` block, wins over a member a mixin would generate. This is how a type replaces a generated `Serialize` with its own.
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

## Variadic type parameters

A mixin can end with one variadic type parameter, written `...T`. It takes any number of type arguments, and an
include lists them in the written order:

```sc
mixin Visitor<...TNode> for interface
{
    $types { func Visit(node: $value); }
}

interface IMyVisitor includes Visitor<Literal, Call, Expr> { }
```

- The variadic parameter must be the last type parameter, and a mixin can have only one.
- It cannot have a default. An include that gives no arguments for it gets an empty list.
- `$types { ... }` repeats its body once per argument. An optional separator, `$types(<separator>) { ... }`, is put
  between the repetitions.
  `$value` inside the body is the current argument.
- `$types` does not expose the index of the current argument, and a `$types` loop nested inside another one is not
  covered by the tests.

## Diagnostics

| Situation | Message |
|---|---|
| Unknown mixin | `Mixin 'Equality' is not known.` |
| Wrong kind of type | `Mixin 'Equality' cannot be used on enum 'Color', it fits class and struct.` |
| Field on an enum | `Mixin 'Identity' adds the field 'Id' to enum 'Color', which an enum cannot have.` |
| Interface on an enum | `Mixin 'Disposable' adds interfaces to enum 'Color', which an enum cannot implement.` |
| Missing interface requirement | `Mixin 'Equality' requires 'IComparable', which 'Point' does not implement.` |
| Missing member requirement | `Mixin 'Named' requires 'prop Count: i32', which 'Person' does not provide.` |
| Missing attribute requirement | `Mixin 'Mapper' requires 'MapAttribute', which 'Person' does not carry.` |
| Target field with no mapping and no source field of its name | `no @Map and no source field of the same name` (as written by the mixin's own `$error`) |
| `$outer` outside a field or property loop | `` `$outer` is used outside a field or property loop, so it names no member. `` |
| Ambiguous rule selection | `Mixin 'Texted' has more than one 'text' rule that fits the type 'Point' of field 'X' on 'Thing'.` |
| Missing rule for a type | `Mixin 'Serialize' has no 'text' rule for the type 'f64' of field 'Ratio' on 'F'.` |
| Unused rule side (`SOC042`) | `Rule for side 'read' is never used: no $code in mixin 'Texted' asks for 'read'.` |
| Conflict between mixins | `Mixin 'Hashing' and 'Equality' both declare 'GetHashCode'.` |
| Bad argument kind | `Argument 'true' for parameter 'count' must be an i32.` |
| Unknown modifier | `Mixin 'Constructor' expects one of public, internal, protected, private for parameter 'access', but got 'static'.` |
| `$splice` without a name | `Mixin 'Wrong': '$splice' needs the name of a quoted fragment.` |
| `$splice` of an unknown quote | `Mixin 'Wrong': There is no quoted fragment named 'nothing'.` |
| Wrong argument count of a quote | `Mixin 'Wrong': 'part' takes 0 argument(s), but 1 were given.` |
| Endless splice | `Mixin 'Loops': 'again' splices itself more than 64 times.` |
| Unknown compile-time function | `Mixin 'Wrong': Unknown compile-time function 'nobody'.` |
| Expansion too large | `Mixin 'Wrong': The expansion is too large.` |
| `Mapper`: path that does not exist | `Path 'Nmae' does not exist: 'Source' has no public member 'Nmae'.` |
| `Mapper`: unmapped member | `Target member 'Extra' has no source. Map it, give it a @Constant or a @Default, or @Ignore it.` / `Source member 'Secret' has no target. Map it or exclude it with @IgnoreSource.` |
| `Mapper`: unknown direction | `The direction of a mapper is both, forward or reverse, not 'sideways'.` |
| `Mapper`: value that is no literal of the member type | `'many' is no value of type 'i32' for 'Count'.` |
| `Mapper`: converter that does not fit | `Converter 'Wrong' takes 'i32' and returns 'i32', but has to take 'string' and return 'string'.` |
| `Mapper`: converter that does not exist | `'M' has no static method 'Missing' with one parameter.` |
| `Mapper`: converter without reverse converter | `Mapping 'Name' to 'Name' has a converter but no reverse converter. Add one, exclude 'Name' with @IgnoreSource or use direction 'forward'.` |
| `Mapper`: member without a setter | `'Name' cannot be set: 'Name' of 'Target' is not mutable and no constructor takes it.` |
| `Mapper`: lossy conversion | `Cannot map 'Numbers' from 'i64' to 'i32' without losing information. Name a converter in @Map or a mapper with @Uses.` |
| `Mapper`: conflicting attributes | `'Name' is the target of more than one mapping.` / `'Name' has both a mapping and a constant.` / `'Name' is mapped to several target paths, so the method to the source cannot choose one. Exclude it with @IgnoreSource or use direction 'forward'.` |
| `Mapper`: `@Uses` naming no mapper | `'Nobody' named by @Uses is no mapper.` |
| `Mapper`: unknown mapped type | `A mapped type of 'M' is not known to the mapper.` |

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
  `?union`, `?interface`, `*[]`, `*:IFoo`, `*:mixin:Name` and `*`.
- **Header clauses.** After `for` the editor offers the target kinds (`class`, `struct`, `union`, `enum`, `interface`).
  After `requires`, in the header or at the start of a body statement, it offers `func`, `prop`, `let` and `event` at
  the start of a requirement; inside a member signature normal type and member completion remains available.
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
- A scripted mixin stops with an error instead of running on: 64 nested splices, 1,000,000 script steps and 2,000,000
  characters of generated text are the limits. A mistake in a script is reported as a compile error, never as a crash.
- The compile-time functions of a script know the members and constructors of the types of the compilation, of the
  base library and of referenced libraries. `methods(T)` only returns the methods a type declared in the same
  compilation declares; a type of a referenced library has none. The reflection queries above also inspect referenced
  types where metadata is available, while unknown types return `false`, none or an empty string/list.
- Interface reflection is available in compile-time scripts: `methods("IName")` returns the methods of an interface,
  and `events("IName")` returns its events with `name` and `handlerType`. Both can be iterated and used to generate
  ordinary methods or event declarations on the target type.
- `hasOperator(type, name)` is available in compile-time scripts. It returns whether a type declares the named overloaded
  operator; use `hasOperator(type, "[]")` to test for an indexer. Indexers are reflected separately from ordinary
  operator functions.
- General type reflection is available in both scripted mixin functions and ordinary compile-time expressions such as
  `$if` and `$when`:

  ```sc
  $if isKind(Source, "class") && hasMethod(Source, "Reset") {
      let HasReset: bool;
  }
  ```

  `isKind(T, kind)` accepts `class`, `struct`, `interface`, `enum` and `union`. `baseTypes(T)` returns the direct base
  class and implemented interfaces in declaration order. `namespaceOf(T)` and `fullNameOf(T)` return the resolved names.
  `hasMember(T, name [, kind] [, access] [, static])` checks a member, including inherited members, with optional filters.
  `hasMethod(T, name [, signature])` checks methods and can match a signature such as `"(i32) -> none"`; `method(T, name
  [, signature])` returns the reflected method when the match is unambiguous. `hasModifier(T, member, modifier)` checks
  declaration modifiers such as `static`, `abstract`, `override` and `operator`, while `memberAccess(T, member)` returns
  `public`, `internal`, `protected`, `private` or none.
- Text of an attribute is read as written: `argument(attribute, index)` gives the argument text, so a path, a name or
  a literal in an attribute is matched as text, not as a syntax tree.
- Static members of a referenced assembly are not part of `$fields`/`$properties`; `$isStatic` covers members declared
  on the target type. Static members a mixin generates are emitted as `static` members of the target, including static
  properties and functions; a `static` member in an `implement` block on a foreign type also becomes a static member of
  the extension holder without a receiver, while instance extensions keep theirs.
- Record-specific mixin behavior is not planned. The standard `Record` mixin and the ordinary mixin constructs cover
  types that include it.
- There is no template debugger yet.
- A type that declares an event and includes a mixin with `requires event` of the same name fails with `A method with
  the same signature already exists`. A type with the event alone, and the mixin applied to a type without the
  requirement, compile. The failing case is only reproduced with the full standard fixture of the tests, and it is
  not reduced to a smaller source yet.

## Exercises

1. Name the three places where the includes clause is read, according to the section above.
2. Include the mixin Hashing in an num. Which error does the compiler report, and why?
