# Queries

A query reads a sequence the way a `for` loop does, and describes the result with clauses. It starts with `from` and ends
with `select`. The compiler translates it into calls of the `Where` and `Select` methods of the source, so any type that
offers them can be queried, as in C#.

```sc
import System;
import System.Collections.Generic;
import System.Linq;

func evens(numbers: List<i32>) -> IEnumerable<i32>
{
    return
    from n in numbers
    where n % 2 == 0
    select n;
}
```

A query is lazy like the sequences of an iterator: it runs when the result is enumerated, not when it is written.

## Clauses

- `from name in source` names each element of the source. The name is visible in the clauses after it.
- `from name: type in source` gives the element an explicit type. Without it the type comes from the source.
- `from name at index in source` also binds `index` to the zero-based position of each element. The index is visible in the clauses after it, like any other variable.
- A second `from name in source` pairs each element so far with every element of `source`, as `SelectMany` does in C#.
- The source may read the variables before it, so `from x in values from y in values select x + y` pairs every value with every other value.
- `let name = value` binds a name to a value computed from the elements before it. The clauses after it can use the name.
- `where condition` keeps only the elements for which the condition is `true`.
- `orderby key [ascending | descending], ...` sorts the elements. Later keys break the ties of earlier ones. Without a direction the keys sort ascending, and the sort is stable.
- `select value` is the result of the query. Every query ends with one.
- `join name in source on outer equals inner` pairs each element with the elements of `source` whose key is equal. Each match gives its own result, so an element with two matches appears twice.
- `join name in source on outer equals inner into group` is a group join. The name after `into` is the sequence of the matches of each outer element. An outer element without a match stays in the result with an empty sequence. The join variable is not visible after `into`.
- `group element by key` groups the elements by the key. The result is one group per key, in the order the keys first appear. A group is a sequence of the elements with that key, and it has a `Key` property.
- `group element by key into name` continues the query over the groups. The clauses after `into` see only `name`, so a `where` can filter the groups and the `select` reads each group.
- `distinct by key` keeps the first element of each key, in the order of the source.
- `aggregate sum` ends the query with the sum of its elements, and `aggregate count` with their number. They take the place of the `select`, and the sum of no elements is `0`.
- `reverse` turns the results around after the sorting and paging, so it reverses the page the query selects. It is a clause only when a result such as `select` follows it.
- A query can have several `where` clauses. Each one filters the results of the ones before it, in the order written.
- `collect list` ends the query with its results as a `List<T>`. `collect array` ends it with an immutable array, `collect mut array` with a mutable array, and `collect set` with a `HashSet<T>` that removes duplicates.
- `aggregate first` and `aggregate last` end the query with its first and last result. Like `min` and `max`, they throw when there are no results.
- `chunk size` ends the query with arrays of at most `size` elements, and `chunk size into batch` continues it over each array. The last array may be shorter than `size`, and a size of zero throws.
- `aggregate min` and `aggregate max` end the query with the smallest and largest element. `aggregate average` ends it with the mean as an `f64`. Like LINQ, `min`, `max` and `average` throw when there are no elements.
- `skip count` drops the first `count` elements, and `take count` keeps the first `count` elements. Both run after the sorting, so they page the sorted results. `skip while condition` and `take while condition` do the same while the condition holds, stopping at the first element that fails it.
- `select value into name` continues the query over its results. The clauses after `into` see only `name`.
- `any? condition` ends the query with `true` when at least one element matches `condition`, and `false` otherwise. It lowers to `Any(predicate)`, so it works on empty sources too.
- `all? condition` ends the query with `true` when every element matches `condition`, and `false` otherwise. It lowers to `All(predicate)`.
- `contains? value` ends the query with `true` when the results hold `value`. It lowers to `Contains(value)`, and the value is converted to the element type.
- `collect dict (key, value)` ends the query with a `Dictionary<TKey, TValue>`, where the tuple gives the key first and the value second. It lowers to `ToDictionary(keySelector, valueSelector)`; two elements with the same key throw, as in C#.

The clauses stand one under the other. The formatter puts each clause on its own line, one step in from the line that holds
the query.

## Examples of the quantifiers and collections

The clauses `any?`, `all?` and `contains?` end a query with a `bool`. `take while` and `skip while` stop at the first
element that fails the condition, and `collect` turns the results into a collection:

```sc
import System;
import System.Collections.Generic;
import System.Linq;

func quantifiers(values: i32[]) -> bool {
    let anyBig = from v in values any? v > 2;
    let allPositive = from v in values all? v > 0;
    let holdsTwo = from v in values contains? 2;
    return anyBig && allPositive && holdsTwo;
}

func prefix(values: i32[]) -> i32[] {
    return from v in values take while v < 3 collect mut array;
}

func rest(values: i32[]) -> i32[] {
    return from v in values skip while v < 3 collect mut array;
}

func bigOnes(values: i32[]) -> List<i32> {
    return from v in values where v > 1 collect list;
}
```

For `values` of `[1, 2, 3, 1]`, `prefix` returns `[1, 2]`, because `take while` stops at the first `3`. `rest` returns
`[3, 1]`: `skip while` drops the `1` and the `2`, and keeps everything from the first element that fails the condition.

## Binding with `let`

A `let` gives a name to a value, so later clauses do not have to compute it again:

```sc
import System;
import System.Collections.Generic;
import System.Linq;

func doubled_big(values: i32[]) -> IEnumerable<i32>
{
    return
    from x in values
    let y = x * 10
    where y > 10
    select y + x;
}
```

For the values `1, 2, 3` the `let` gives `10, 20, 30`, the `where` keeps `20` and `30`, and the `select` returns `22` and
`33`.

## Queries as values

A query is an expression, so it can be stored in a variable or passed as an argument:

```sc
import System;
import System.Collections.Generic;
import System.Linq;

func plus_one(values: i32[]) -> IEnumerable<i32>
{
    return from x: i32 in values select x + 1;
}
```

## Limits

  A query needs `import System.Linq;`, as a call of a LINQ method does.
  A query over a source without a known element type is rejected.

{{#quiz ../../quizzes/queries.toml}}

## Exercises

1. Write a query that returns the even numbers of a List<i32>, as shown above.
2. Change the query so that it returns the index of each even number with rom n at index in numbers. Which type does the result have?
