# Type Tags

A type tag attaches a condition to a type. When a value enters a tagged parameter or a tagged variable, the compiler
checks that condition at runtime and throws if it is violated. Tags are written before the type they qualify.

> **Status:** custom and generic tags, multiple tags on one type, and the standard tags from `Socordia.Base` are
> implemented. Tags are checked when a value enters a tagged parameter or variable; return values are checked when
> assigned to a tagged variable, and top-level/global tagged variables are not checked. An unknown tag, a duplicate tag
> or a tag that does not apply to the type is a compile error.

## Using tags

Put one or more tags before the base type, separated by spaces. They may be written in any order:

```sc
func check(port: port i32, even: positive even i32) -> none
{
    // ...
}

func main()
{
    let count: non_negative i32 = 4;
}
```

Standard tags cover common constraints:

| Tags | Applies to | Meaning |
| --- | --- | --- |
| `non_zero`, `positive`, `non_negative`, `negative`, `non_positive` | numbers, including decimal and floats | compare the value with zero; NaN and negative zero are rejected where they do not satisfy the tag |
| `even`, `odd` | integers | parity |
| `finite` | floats | neither NaN nor infinity |
| `non_empty`, `empty` | `string` | `none` or `""` counts as empty |
| `not_empty`, `empty` | arrays and collections (`IList<T>`, `ICollection<T>`, `IDictionary<K, V>`, `ArrayList`, `Hashtable`) | count or length is non-zero / zero |
| `non_empty<T>` | `IEnumerable<T>` | the sequence has at least one element |
| `notnull` | `obj` | the value is not `none` |

A tag applies to the whole type it precedes, not to the elements of an array: `not_empty i32[]` checks the array's
length, while a tag such as `non_zero` does not apply to `i32[]` and is rejected with `Tag 'non_zero' does not apply`.

## Defining a tag

A tag declaration names the tag, the value it checks, and the condition. The syntax is:

```ebnf
<tag_declaration> ::= "tag" <name> <type_parameters>? "(" <name> ":" <typename> ")" "where" <expression> ";"
```

```sc
tag port(value: i32) where value >= 1 && value <= 65535;
```

The condition can use the value parameter and may be generic:

```sc
tag filled<T>(value: IList<T>) where value.Count > 0;
```

A custom tag is emitted as a type named `Tag<Name>` carrying `TagAttribute` and a static `Evaluate` method (generic
when the tag has type parameters). Standard tags are the declarations from `Socordia.Base`; their conditions are
applied by the compiler, including NaN and null handling.

## Runtime checks

When a value enters a tagged parameter, a violated tag throws an `ArgumentException` (some standard numeric checks use
`ArgumentOutOfRangeException`); the message names the parameter, function and tag, for example
`Parameter 'x' of function 'check' violates tag 'even'`. When a value enters a tagged variable, a violation throws an
`InvalidOperationException` such as `Variable 'y' violates tag 'non_negative'`.

A tagged return type is not checked at the `return` statement; the check happens when the returned value enters a
tagged variable. Global variables declared at the top level are not checked.

## Compile errors

- An unknown tag reports `Unknown tag 'missing'`.
- Two tags of the same name on one type report `Duplicate tag 'even'`.
- A tag whose condition does not apply to the base type reports `Tag 'even' does not apply`.

{{#quiz ../../quizzes/type-tags.toml}}
