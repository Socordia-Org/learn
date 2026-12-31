# Inline IL

Inline IL lets you write .NET CIL instructions inside a Socordia function. Prefer ordinary Socordia code when it can express the same operation: inline IL bypasses some of the language's usual safety checks.

## Statement blocks

An `il { ... }` block that falls through to the next Socordia statement must leave the evaluation stack empty. A `ret` instruction returns from the enclosing function, not just from the block.

```sc
func add(a: i32, b: i32) -> i32
{
    il {
        ldarg a
        ldarg b
        add
        ret
    }
}
```

Write one instruction per line, or separate instructions on the same line with `;`. Parameters and locals can be referenced by name. Labels are local to the IL block. Use `Type::Member` for a field or method; an explicit signature such as `System.Math::Abs(i32)` disambiguates an overloaded method.

## Typed expressions

An `il -> Type { ... }` expression leaves exactly one value of the declared type on the evaluation stack:

```sc
func three() -> i32
{
    return il -> i32 {
        ldc.i4.1
        ldc.i4.2
        add
    };
}
```

The VS Code extension highlights IL instructions, prefixes, labels, literals and comments separately from Socordia code. Completion suggests mnemonics at the start of an instruction and context-specific operands, such as labels after a branch. Hover over an opcode to see its stack effect and the operand it expects.

Inline IL is not available in async functions or iterators. Not all CIL instructions are supported, and the compiler's checks do not guarantee that the generated IL is verifiable. Debug builds write portable PDB sequence points for individual IL instructions as well as the surrounding Socordia code. A parameter or local used only in an IL block may still be flagged as unused.
