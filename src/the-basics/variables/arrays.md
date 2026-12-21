# Arrays

An array can hold multiple values of a specific type. The memory must be preallocated.

The structure of a variable of array type:

```ebnf
<array_type> ::= <typename> "[" ","* "]"
<array_entry> ::= <expression> | ".." <expression>
<expression_list> ::= <array_entry> "," <expression_list> | <array_entry>
<array_expression> ::= "[" (<expression_list>)? "]"
```

Simple Example:

```sc
let primes : i32[] = [2, 3, 5, 8, 11, 13];
```

An array can also be created with a length that is only known while the program runs. The name of the type stands in
front, the length in the brackets:

```sc
let mut values = i32[count];
let mut points = Point[size];
```

`i32[count]` allocates an array of `count` elements of the type `i32`, each of them zeroed — `0` for a number, `none`
for a reference, the zeroed value for a struct. The result is an array like any other, so `values[0] = 7` and
`values.Length` work on it.

A value of the array can be accessed though the index operator in square brackets. Every item has an index to indentify an element. An index starts at zero, so the first element is accessable at index 0, the second element is accessible at index 1 and so on. The index has to be within the bounds of the array. It cannot be negative or greater than or equal to the length of the array.

```sc
print(primes[1]); //access the 2. element
```

An item in the array can be also changed, even if the variable that contains it is not mutable.

```sc
primes[3] = 7;
```

The example above is an array of 1 dimension. You can also define arrays of more dimensions to build a matrix.

To declare a n-dimensional array:

```sc
let matrix : i32[,] = [[0, 1], [1, 0]];
let element = matrix[0, 0];
```

## Spread

A `..` in front of an expression spreads the elements of a sequence into an array literal. Entries are evaluated from
left to right, and a spread source is evaluated once and enumerated completely before the next entry. Single values
and any number of spreads can be mixed:

```sc
let first = [1, 2];
let second = [3, 4];
let all: i32[] = [0, ..first, ..second, 99];
let values = [..(1..4), 10]; // 1, 2, 3, 4, 10
```

The spread source must be a one-dimensional array or an `IEnumerable<T>`, such as a range. An empty source adds
nothing. The result is a new materialized array, independent of the sources; changing it does not change the arrays
that were spread. Multidimensional arrays and async sequences cannot be spread.

`1..4` without a leading spread is a range. To spread a range, put it in parentheses after `..`, as in
`[..(1..4)]`.

When the array type is written out, each value and each spread element is converted to the target element type:

```sc
let small: i32[] = [1, 2];
let values: i64[] = [0, ..small, 3];
```

Without a target type, the element type is inferred from all scalar and spread entries. When the entries do not have
a common element type, write the array type explicitly; incompatible element types are reported as an error.

## Exercises

1. Declare an array containing the first ten prime numbers and print it to the console.

{{#quiz ../../../quizzes/arrays.toml}}
