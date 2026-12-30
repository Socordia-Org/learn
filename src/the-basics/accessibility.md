# Accessibility

Socordia can protect code elements from external access. The keywords controlling accessibility are called modifiers. Here is a list of all modifiers:

| Modifier  | Accessibility Rule                   |
|-----------|--------------------------------------|
| private   | only visible in owner                |
| public    | visible to all                       |
| protected | only visible in inheriting classes   |
| internal  | only visible in the current assembly |

| Attribute | Description                           |
|-----------|---------------------------------------|
| extern    | The function is implemented somewhere |

If no modifier is specified the default is public. Free functions are static and public by default.

## Private members

The owner of a `private` member is its type. The class body and every `implement` block of the type in the same assembly
can use the member, including the lambdas written there. Any other use is the compiler error SOC039, also from a free
function in the same file and from a subclass:

```sc
public class Vault {
    private let Secret: i32;
    constructor(s: i32) { Secret = s; }
}

implement Vault {
    public func Matches(other: Vault) -> bool { return other.Secret == Secret; }
}

func main() {
    let v = Vault::new(5);
    println(v.Secret); // error SOC039: 'Secret' is private to 'Vault' and cannot be used from here.
}
```

Another assembly can use neither `private` nor `internal` members.
## Extern functions

An `extern` function declares a function that is implemented outside the compiled assembly. It has no body and its
signature ends with a semicolon; writing a body is an error (`An extern function cannot have a body.`).

## Internal fields

Fields whose names start with `__` are internal state rather than part of the public shape. They are excluded from the
generated field constructor, so callers do not pass them, and a type may declare only such fields. See
[Constructors](../extended/oop/constructors.md) for how they interact with generated constructors.

## Exercises

1. Write a free function with no modifier and call it from `main`. Why does it work without `public`?
2. Declare an `extern` function with a signature and no body. What error do you get when you add a body to it?

{{#quiz ../../quizzes/accessibility.toml}}
