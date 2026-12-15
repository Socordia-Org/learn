# Arrays

An array can hold multiple values of a specific type. The memory must be preallocated.

The structure of a variable of array type:

```ebnf
<array_type> ::= <typename> "[" ","* "]"
<expression_list> ::= <expression> "," <expression_list> | <expression>
<array_expression> ::= "[" <expression_list> "]"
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

## Exercises

1. Declare an array containing the first ten prime numbers and print it to the console.

{{#quiz ../../../quizzes/arrays.toml}}
