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

## Extern functions

An `extern` function declares a function that is implemented outside the compiled assembly. It has no body and its
signature ends with a semicolon; writing a body is an error (`An extern function cannot have a body.`).

## Internal fields

Fields whose names start with `__` are internal state rather than part of the public shape. They are excluded from the
generated field constructor, so callers do not pass them, and a type may declare only such fields. See
[Constructors](../extended/oop/constructors.md) for how they interact with generated constructors.

{{#quiz ../../quizzes/accessibility.toml}}
