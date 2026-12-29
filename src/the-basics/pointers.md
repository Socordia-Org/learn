# Pointers and Stack Allocation

A pointer holds the address of a value in memory. Socordia writes a pointer type with a `*` after the element type, as
C# does: `i32*` is a pointer to an `i32`.

```sc
let value : i32 = 42;
```

Pointers are for code that works with memory directly. Most code should use arrays, `mut T[]` or spans instead.

## Pointer Arithmetic

Indexing a pointer reads or writes the element at the pointer's address plus the index. The index counts elements, not
bytes. The compiler multiplies the index by the size of the element, so `ptr[2]` moves two `i32` values forward, which
is eight bytes:

```sc
let buffer : i32* = stackalloc i32[4];
buffer[1] = 7;
let second : i32 = buffer[1];
```

A pointer has no length. Socordia does not check the index against any bound, so `buffer[10]` is outside the block and
is not an error the compiler can catch.

## Dereferencing

`*ptr` reads the element the pointer points at. It is the same as `ptr[0]`:

```sc
let buffer : i32* = stackalloc i32[4];
buffer[0] = 9;
let first : i32 = *buffer;
```

## Stack Allocation

`stackalloc T[count]` reserves a block for `count` elements on the stack, not on the heap. The block is freed when the
method returns, so it must not be used after that. Write each element before reading it.

Only unmanaged types can be stored in a stack block. A type with a managed reference, such as `string`, is an error.

The type of the result depends on what the code declares:

| Declared type             | Result                                                          |
|---------------------------|-----------------------------------------------------------------|
| `i32*`                    | a pointer to the first element                                  |
| `System.Span<i32>`        | a writable span, when the block is `stackalloc mut`             |
| `System.ReadOnlySpan<i32>`| a read-only span, when the block is `stackalloc` without `mut`  |
| none                      | a `Span<T>` with `mut`, a `ReadOnlySpan<T>` without `mut`      |

`mut` marks the block as writable. Without `mut` the block is read-only, which is why an inferred `stackalloc` without
`mut` gives a `ReadOnlySpan<T>`, and a span with `mut` can be written to:

```sc
let writable = stackalloc mut i32[4];
writable[1] = 7;

let readable = stackalloc i32[4];
let zero : i32 = readable[0];
```

The span types check their bounds against their length, so prefer a span over a raw pointer when no pointer is needed.

## Pointers and Arrays

An `i32[]` array is an immutable .NET array and a `mut i32[]` array is a mutable one. A pointer is neither: it is a plain
address, and the language does not track what it points into. Use a pointer only when another API needs an address,
such as an interop call, and keep the stack block small.

{{#quiz ../../quizzes/pointers.toml}}
