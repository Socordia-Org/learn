# Disjunction Types

A disjunction type writes a union inline with `|`, without declaring a named union first. It can be used as a function's
return type and as the type in a variable declaration:

```sc
func make() -> string | i32 {
    return 7;
}

func holdInVariable() -> string | i32 {
    let x: string | i32 = 7;
    return x;
}
```

The members are existing types and are resolved like any other type name, so aliases work:

```sc
using Number as i32;

func makeAliased() -> string | Number {
    return 7;
}
```

Outside type positions `|` stays the bitwise OR operator: `a | b` combines two values and does not build a type.

## Generated type

A disjunction type compiles to an anonymous type union:

- The members decide the identity of the type. Their names are sorted and repeated names are dropped, so `i32 | string`
  and `string | i32` are the same type.
- The compiler creates the type in the `Socordia.Anonymous` namespace on first use and reuses it for every later use with
  the same member names. Its name is `Union$` followed by the sorted member type names joined by `|`, for example
  `Union$i32|string`.
- In the shape of a declared union (`union Shape(...)`, see [Unions](unions.md)), the generated type is a public sealed
  struct marked with `UnionAttribute` and `CompilerGeneratedAttribute`.
- It stores the value in a private `object` field, exposes `get_Value` to read it back as `object`, and has one public
  constructor per member. A value type is boxed when it enters the type.
- Unlike a declared union, the generated type does not emit `ToString` or `GetHashCode`.

A value of a member type is wrapped automatically when it is returned from a function or assigned to a variable of the
disjunction type. The value must be one of the members, including aliases that resolve to the same type; otherwise the
compiler reports a type mismatch. If a member type cannot be resolved, the compiler reports `Type '<member>' not found`
on the disjunction.

## Semantic model and tooling

The shared semantic model reports a disjunction as a type symbol of kind `Disjunction` with its member type symbols in
written order. Its display keeps the written text, for example `string | i32`. The compiler bridge maps that symbol to
the generated `Union$...` type and back, matching members by their resolved type names, so the compiler and tools agree
on the type's identity even when the members are written in a different order.

Pattern matching and switching over the members are not implemented yet; reading the content goes through the generated
`get_Value` method.
