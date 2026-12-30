# Disjunction Types

A disjunction type writes a union inline with `|`, without declaring a named union first. It can be used wherever a type
is written: as a function's return type, as the type of a variable or parameter (including a `params` parameter), and as
a generic type argument. Parentheses group a disjunction so it can itself be a member of another disjunction:

```sc
func make() -> string | i32 {
    return 7;
}

func holdInVariable() -> string | i32 {
    let x: string | i32 = 7;
    return x;
}

func accept(value: string | i32) -> string | i32 {
    return value;
}

func first(...values: string | i32) -> string | i32 {
    return values[0];
}

func identity<T>(value: T) -> T {
    return value;
}

func nested() -> (string | i32) | bool {
    return 7;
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

- The members decide the identity of the type. Their resolved names are sorted and repeated names are dropped, so
  `i32 | string` and `string | i32` are the same type.
- A nested disjunction keeps its structure: `(string | i32) | bool` is an outer disjunction whose first member is the
  generated inner union for `string | i32`. The inner union's type name is used as that member's name.
- The compiler creates the type in the `Socordia.Anonymous` namespace on first use and reuses it for every later use with
  the same member names. Its name is `Union$` followed by the sorted member type names joined by `|`, for example
  `Union$i32|string`.
- In the shape of a declared union (`union Shape(...)`, see [Unions](unions.md)), the generated type is a public sealed
  struct marked with `UnionAttribute` and `CompilerGeneratedAttribute`.
- It stores the value in a private `object` field, exposes `get_Value` to read it back as `object`, and has one public
  constructor per member. A value type is boxed when it enters the type.
- Like a declared union, it emits `ToString` and `GetHashCode`, which pass the call on to the held value.

A value of a member type is wrapped automatically when it is returned from a function, assigned to a variable, or passed
to a parameter or generic argument of the disjunction type. For a `params` parameter, each extra argument is wrapped
individually. A nested disjunction accepts a value of its inner member recursively: the value enters the inner union
first, and that inner union is then stored as a member of the outer union. The value must be one of the members,
including aliases that resolve to the same type; otherwise the compiler reports a type mismatch. If a member type cannot
be resolved, the compiler reports `Type '<member>' not found` on the disjunction.

Disjunction types also work as generic type arguments, both when calling a generic function and when naming a generic
type, for example `identity<string | i32>(7)` and `List<string | i32>`.

## Semantic model and tooling

The shared semantic model reports a disjunction as a type symbol of kind `Disjunction` with its member type symbols in
written order. Its display keeps the written text, for example `string | i32`; a nested member is parenthesized, for
example `(string | i32) | bool`. The compiler bridge maps that symbol to the generated `Union$...` type and back,
matching members by their resolved type names, so the compiler and tools agree on the type's identity even when the
members are written in a different order.

Pattern matching and switching over the members are not implemented yet; reading the content goes through the generated
`get_Value` method.

## Exercises

1. Write a function that takes a `string | i32` and returns it unchanged. Call it once with a number and once with a text.
2. Write the same type once as a disjunction and once as a union with a name. Which one is easier to read in a function
   signature?

{{#quiz ../../quizzes/disjunction-types.toml}}
