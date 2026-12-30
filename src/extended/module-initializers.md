# Module Initializers

A module initializer is a function that runs before any other code of the assembly. Use it to set up state that the
rest of the module can rely on: register implementations, fill a lookup table, or prepare a unit.

The runtime runs it exactly once, at or before the first access to a static field or the first call of a method of the
assembly. No code of the module runs before it finishes.

## Writing one

Annotate a free function with `@ModuleInitializer`:

```sc
@ModuleInitializer
func registerUnits() -> none {
    System.Console::WriteLine("the module is loaded");
}

func main() -> none {
    System.Console::WriteLine("main");
}
```

Running this program prints `the module is loaded` before `main`. Several functions carrying the attribute are called in the order
in which they are declared.

The rules follow from the call site — the runtime calls the function with no arguments and drops the result:

| Rule | Why |
|---|---|
| It has to be a free function. | A member of a type runs on an instance, and there is none yet. |
| It takes no parameters. | Nothing would pass a value. |
| It returns nothing (`-> none`, or no return type). | Nothing would receive a value. |
| It needs a body. | An `extern` function has none to run. |

`@ModuleInitializer` is an attribute, the Socordia name for what other languages call an attribute; the compiler
emits it as `System.Runtime.CompilerServices.ModuleInitializerAttribute` and calls the function from the type
initializer of the module type `<Module>` — the same construct the C# compiler uses for its `[ModuleInitializer]`.

> 💡 A module initializer belongs in an application. A library that sets itself up when it is loaded does that in the
> process of whoever references it, which is why .NET has the analyzer rule CA2255 against it. Register things the
> consumer asks for instead, or expose a function it can call.

## Exercises

1. Write a `@ModuleInitializer` function that prints `loaded`, and a `main` that prints `main`. Which line appears first?
2. Give the initializer a parameter. Which rule from the table above does the compiler apply?

{{#quiz ../../quizzes/module-initializers.toml}}
