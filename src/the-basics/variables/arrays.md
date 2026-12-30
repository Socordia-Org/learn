# Arrays

An array can hold multiple values of a specific type. The memory must be preallocated.

The structure of a variable of array type:

The grammar is in the [grammar reference](../../reference/grammar.md).

Simple Example:

```sc
let primes : i32[] = [2, 3, 5, 7, 11, 13];
```

An array type without `mut` is an immutable array. Its items cannot be changed, so `i32[]` is the type of a value that is
only read. An array whose items can be changed is written `mut i32[]`:

```sc
let primes : i32[] = [2, 3, 5, 8, 11, 13];
let mut counts : mut i32[] = [0, 0, 0];
```

A `mut T[]` array is a runtime array, and an `i32[]` array is an `ImmutableArray<i32>` of the .NET library. A
collection expression takes the type the target expects, so `[1, 2]` is an immutable array where an `i32[]` is
expected and a mutable array where a `mut i32[]` is expected.

An array can also be created with a length that is only known while the program runs. The name of the type stands in
front, the length in the brackets:

```sc
let mut values : mut i32[] = i32[count];
let mut points : mut Point[] = Point[size];
```

`i32[count]` allocates an array of `count` elements of the type `i32`, each of them zeroed — `0` for a number, `none`
for a reference, the zeroed value for a struct. The result is an array like any other, so `values[0] = 7` and
`values.Length` work on it.

A value of the array can be accessed though the index operator in square brackets. Every item has an index to indentify an element. An index starts at zero, so the first element is accessable at index 0, the second element is accessible at index 1 and so on. The index has to be within the bounds of the array. It cannot be negative or greater than or equal to the length of the array.

```sc
print(primes[1]); //access the 2. element
```

Only a `mut` array can have its items changed. Writing to an immutable array is an error, even if the variable is
mutable:

```sc
counts[1] = 7;    // allowed: counts is mut i32[]
primes[3] = 7;    // error: declare the array as 'mut i32[]' to make it mutable
```

The example above is an array of 1 dimension. You can also define arrays of more dimensions to build a matrix.

To declare a n-dimensional array:

```sc
let matrix : i32[,] = [[0, 1], [1, 0]];
let element = matrix[0, 0];
```

## Collection expressions

The `[...]` syntax is a collection expression. If the target type is a concrete collection with a parameterless
constructor and public `Add` methods, the expression creates that collection and adds each entry through `Add`.

The target type comes from the declaration, assignment, return type or call argument:

```scs
import System.Collections.Generic;

func collections() -> i32
{
    let numbers: List<i32> = [1, 2, 3];
    let empty: List<i32> = [];
    let index: Dictionary<string, i32> = [("one", 1), ("two", 2)];

    numbers.Add(4);
    return numbers.Count + index.Count + empty.Count;
}
```

For a dictionary, each entry is a tuple `(key, value)` and is passed to `Add(key, value)`. A tuple that matches no
pair `Add` is treated as an element, so `List<(i32, i32)>` takes `[(1, 2), (3, 4)]` as two tuple values.

Any type can be built this way, including custom types with overloaded `Add` methods. For every entry the compiler
picks the `Add` overload that matches the entry's type, preferring an exact match; single-value `Add(value)` and pair
`Add(key, value)` overloads may be mixed in the same literal.

```scs
class Bag
{
    let Items: List<i32>;
}

implement Bag
{
    constructor()
    {
        Items = List<i32>::new();
    }

    func Add(value: i32)
    {
        Items.Add(value);
    }

    func Add(value: string)
    {
        Items.Add(value.Length);
    }
}

func custom() -> Bag
{
    let bag: Bag = [1, "two", 3];
    return bag;
}
```

When no collection target is available — an array type such as `i32[]`, an interface such as `IEnumerable<i32>`, or
no target type at all — the expression creates an array instead, as described above.

## Spread

A `..` in front of an expression spreads the elements of a sequence into a collection expression. Entries are
evaluated from left to right, and a spread source is evaluated once and enumerated completely before the next entry.
Single values and any number of spreads can be mixed:

```sc
let first = [1, 2];
let second = [3, 4];
let all: i32[] = [0, ..first, ..second, 99];
let values = [..(1..4), 10]; // 1, 2, 3, 4, 10
```

The spread source must be a one-dimensional array or an `IEnumerable<T>`, such as a range. An empty source adds
nothing. The result is a new materialized collection, independent of the sources; changing it does not change the
arrays that were spread. Multidimensional arrays and async sequences cannot be spread. Spreads also work with a
collection target that has an `Add(T)` method, for example `let list: List<i32> = [0, ..first, 99];`.

`1..4` without a leading spread is a range. To spread a range, put it in parentheses after `..`, as in
`[..(1..4)]`.

When the target type is written out, each value and each spread element is converted to the target element type:

```sc
let small: i32[] = [1, 2];
let values: i64[] = [0, ..small, 3];
```

Without a target type, the element type is inferred from all scalar and spread entries. When the entries do not have
a common element type, write the array type explicitly; incompatible element types are reported as an error.

## Typical errors

An array declared as `i32[]` is read-only. Changing one of its elements fails with `Cannot assign to an element of an
immutable array`, even when the variable itself is `let mut`. Declare it as `mut i32[]` to change its elements:

```sc
func main() {
    let primes: i32[] = [2, 3, 5];
    primes[0] = 1; // error: Cannot assign to an element of an immutable array
}
```

Assigning an array to a variable of a single number type fails with `Type mismatch: declared 'i32' but value is
'ImmutableArray`1'`. The array type has to match the declaration.

## Exercises

1. Declare an array containing the first ten prime numbers and print it to the console.
2. Declare a mutable array of three numbers and set its last element to `0`.

{{#quiz ../../../quizzes/arrays.toml}}
