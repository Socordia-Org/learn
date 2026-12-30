# Mixin reference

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
