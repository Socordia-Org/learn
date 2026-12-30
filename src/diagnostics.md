# Diagnostics

Each diagnostic has an ID, such as `SOC005`. The ID is what an `.editorconfig` file uses to set its severity:

```ini
socordia_diagnostic.SOC005.severity = error
```

The default is the level a diagnostic has when no `.editorconfig` sets it. `none` hides the diagnostic, `suggestion`
and `info` show it as a hint, `warning` and `error` show it as a problem.

## Usage

| ID | Title | Category | Default | Description |
| --- | --- | --- | --- | --- |
| SOC001 | Type is not imported | | error | A type is used from a module that is not imported. |
| SOC002 | Duplicate import | | warning | The same import appears more than once. |
| SOC003 | Unused import | | warning | An import whose name is never used in the document. |
| SOC004 | Missing return type | | warning | A function has no return type while its body returns a value. |
| SOC005 | Unused local | | warning | A local variable is declared but never read. |
| SOC006 | Unreachable code | | warning | Code that can never run, such as statements after `return`, `throw`, `break`, `continue` or `yield break`, in a branch whose condition is constant, or after a loop that never ends. The editor shows it gray. |
| SOC007 | Missing doc comment | | none | A function or a type has no documentation comment. |
| SOC008 | Mixed operators | | warning | An additive operator is combined with a multiplicative one without parentheses. |
| SOC009 | Unused parameter | Usage | warning | A parameter is declared but never used. Prefix the name with `_` to mark it as intentional. |
| SOC010 | Empty block | Style | warning | An `if` body has no statements. |
| SOC011 | Shadowed local | Style | warning | A local has the same name as a variable of an enclosing function. |
| SOC012 | Magic number | Style | info | A numeric literal other than 0 and 1 appears inside an expression. |
| SOC013 | Module name does not match the file | Naming | warning | A module name does not match the document's file name. |
| SOC015 | Unused function | Usage | info | A function is never called in the document and is not public. |
| SOC016 | Imports are not sorted | Style | suggestion | Neighbouring import lines are not in alphabetical order. |
| SOC017 | Extra blank lines | Style | none | More than one empty line in a row. |
| SOC018 | Trailing whitespace | Style | suggestion | A line ends with spaces or tabs. |
| SOC019 | Name does not follow the naming rule | Naming | suggestion | A declared name does not follow the naming rule of its kind. |
| SOC020 | Interface is not implemented | | error | A class or struct names an interface but has no method for one of its members. |
| SOC021 | Abstract member is not implemented | | error | A class inherits an abstract member without overriding it. |
| SOC022 | Base member can be overridden | Style | suggestion | A class inherits an overridable member and has no override of its own. |
| SOC023 | Implement block in the same file as its type | Structure | warning | An implement block is not in the same file as the declaration of its type. |
| SOC024 | Async function without await | Usage | warning | An async function never awaits. |
| SOC025 | Unused type | Usage | suggestion | A type that no document of the project uses. |
| SOC026 | Unused property | Usage | suggestion | A property that no document of the project reads or writes. |
| SOC027 | Constant condition | Usage | warning | The condition of an `if` or `while` is the literal `true` or `false`. |
| SOC028 | Await outside an async function | Usage | error | An `await` appears in a function that is not `async`. |
| SOC029 | Doc comment does not match the function | | warning | The `param` entries of a doc comment no longer match the parameters. |
| SOC030 | Duplicate member | Structure | error | Two members of a type have the same name. |
| SOC031 | Base class is sealed | | error | A class names a sealed class as its base class. |
| SOC032 | Closure captures a loop variable | Usage | warning | A lambda created in a loop reads a variable declared outside the loop body. |
| SOC033 | Unknown operator name | Usage | error | An `operator func` is named after something that is not an overloadable operator. |
| SOC034 | Operator on a mixin field | Usage | warning | A mixin applies an operator such as `<` or `+` to a `$field` whose type is unknown. |
| SOC035 | Prefer CancellationToken overload | Usage | warning | An async function with a `CancellationToken` parameter calls a function that has an overload accepting the token without forwarding it. |
| SOC036 | Unknown variable | Usage | error | A name in an expression does not resolve to a variable, parameter or member in scope. |
| SOC037 | Assignment to an immutable binding | Usage | error | An immutable binding such as a `let` or `const` variable is assigned a new value. |
| SOC038 | Receiver used outside a member | Usage | error | `self` or `super` is used outside a type or implementation member; `super` without a base class is reported too. |
| SOC039 | Private member used outside its type | Usage | error | A `private` member is used outside its type, or a `private` or `internal` member of another assembly is used. This is a compiler error that cannot be suppressed. |
| SOC040 | Unknown member | Usage | error | A member access names a member that the receiver type does not declare. |
| SOC041 | Wrong number of arguments | Usage | error | A call does not pass the number of arguments the called function expects. |
| SOC042 | Unused mixin rule | Usage | warning | A `$rule` side is never requested by any `$code` in the same mixin. The warning covers the whole rule block; `$code` in rule bodies counts, occurrences in comments and strings do not. |

Diagnostics without a category are not grouped, so they are set one by one. (There is no SOC014.)

## Suppressing a diagnostic

`@SuppressMessage` hides one diagnostic inside the declaration it is attached to:

```sc
@SuppressMessage("SOC", "SOC021", Justification = "Generated code")
public class Generated : Base
{
}
```

The second positional argument is the diagnostic ID; the category is only informational. The attribute must be attached
to a declaration, and it suppresses only that ID inside the span of the declaration carrying the attribute. A different ID, or the same
ID reported outside that declaration, is still shown. The `Justification` named argument is required and must not be
empty; a missing or empty justification does not suppress anything. Suppression works the same way in the editor (LSP)
and in the build.

## Choosing which to configure

A diagnostic with the default `none` is off until an `.editorconfig` turns it on. Style rules such as `SOC018` are
usually handled by the formatter, so they are often left at their default.

## Exercises

1. Write a function with an unused variable and find the diagnostic ID the compiler reports for it.
2. Set that diagnostic to rror in an .editorconfig file. Does the build still succeed?
