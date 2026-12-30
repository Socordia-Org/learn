# Example project: a library

This example runs through the book. Each part adds one language feature to the same small program, which keeps a list of
books. The code of each part is in `learn-solution/Bibliothek`.

> **Status: stable.** The parts on this page compile and run with `dotnet run`. Storing the books in a database with
> LiteDB is planned and is not part of this part yet.

## Part 2: books in memory

The first part keeps the books in a `List<Book>` and prints them, with a condition that tells old books from new ones.

A book has an id, a title and a year. The class declares its fields with `let mut`, so they can be assigned after the
object is created:

```sc
public class Book {
    let mut Id: i32;
    let mut Title: string;
    let mut Year: i32;
}
```

A function adds a book to the list. It creates the object with `::new` and assigns each field:

```sc
func addBook(books: List<Book>, id: i32, title: string, year: i32) -> none {
    let book = Book::new();
    book.Id = id;
    book.Title = title;
    book.Year = year;
    books.Add(book);
}
```

`main` creates the list, adds two books, and prints each title. The `if` decides the word in front of it:

```sc
func main() {
    let books = List<Book>::new();
    addBook(books, 1, "Dune", 1965);
    addBook(books, 2, "Emma", 1815);

    for book in books {
        if book.Year < 1900 {
            println("alt: " + book.Title);
        } else {
            println("neu: " + book.Title);
        }
    }
}
```

The output is:

```text
neu: Dune
alt: Emma
```

The ids are assigned by hand. Taking the id from the list size with `books.Count + 1` fails with an internal compiler
error, so this part does not use it.

## A repository interface

The program does not use the list directly. An interface describes what the program needs from the storage, and a class
implements it. `main` works with the interface, so the storage can change without touching the rest:

```sc
public interface IBookRepository {
    func Add(book: Book) -> none;
    func All() -> List<Book>;
    func Remove(id: i32) -> none;
}
```

The in-memory class implements the interface with `: IBookRepository`. It creates the list in its constructor:

```sc
public class InMemoryBookRepository : IBookRepository {
    let books: List<Book>;
}

implement InMemoryBookRepository {
    constructor() {
        books = List<Book>::new();
    }

    func Add(book: Book) -> none {
        books.Add(book);
    }

    func All() -> List<Book> {
        return books;
    }

    func Remove(id: i32) -> none {
        for book in books {
            if book.Id == id {
                books.Remove(book);
                return;
            }
        }
    }
}
```

`Remove` walks the list and deletes the first book with the given id. It uses a loop, not a lambda, because the lambda
form is not used in this part.

`addBook` now takes an `IBookRepository`, so it accepts any class that implements the interface. The output does not
change.

## Part 3: a genre enumeration

A book has a genre. The genre is an enumeration, so only the named values are possible:

```sc
public enum Genre {
    Novel,
    Essay,
    Poetry
}
```

The class gets a field of this type, and `addBook` receives the genre as its last argument:

```sc
public class Book {
    let mut Id: i32;
    let mut Title: string;
    let mut Year: i32;
    let mut Kind: Genre;
}

func addBook(repo: IBookRepository, id: i32, title: string, year: i32, kind: Genre) -> none {
    let book = Book::new();
    book.Id = id;
    book.Title = title;
    book.Year = year;
    book.Kind = kind;
    repo.Add(book);
}
```

A member is written with two colons, `Genre::Essay`, not with a dot. `describe` compares the value with `==`:

```sc
func describe(kind: Genre) -> string {
    if kind == Genre::Essay {
        return "Essay";
    }
    return "anderes Genre";
}
```

## Part 4: finding a book with Option

A search may find nothing, so the repository returns an `Option<Book>` instead of a book. `Option` comes from
`Socordia.Base.Values`, see [Option and Result](option-and-result.md):

```sc
import Socordia.Base.Values;

public interface IBookRepository {
    func Add(book: Book) -> none;
    func All() -> List<Book>;
    func Remove(id: i32) -> none;
    func FindById(id: i32) -> Option<Book>;
}
```

The in-memory class returns `Some` when it finds the book and `None` otherwise:

```sc
func FindById(id: i32) -> Option<Book> {
    for book in books {
        if book.Id == id {
            return Option<Book>::Some(book);
        }
    }
    return Option<Book>::None();
}
```

The caller tests the option with `is` and binds the value in the same condition. `is` checks the case `Some<Book>` and gives
the value the name `book`, so no separate `IsSome()` and `Unwrap()` are needed. See
[Pattern Matching](pattern-matching.md#testing-with-is):

```sc
func titleOf(repo: IBookRepository, id: i32) -> string {
    let found = repo.FindById(id);
    if (found is Some<Book> book) {
        return book.Value.Title;
    }
    return "nicht gefunden";
}
```

`book.Value` reads the value of the `Some` case. The `?` operator gives the value directly, but it throws an
`InvalidOperationException` on `None`, so it is only safe after a check.

The program prints `Ueber die Freundschaft` for id 3 and `nicht gefunden` for id 9.

## Part 5: filtering with a delegate

A filter takes the rule as a parameter. The rule has a name, `BookPredicate`, which is a delegate with one `Book` and a
`bool` result, see [Delegates and Lambdas](delegates-and-lambdas.md):

```sc
public delegate BookPredicate(book: Book) -> bool;
```

A function that matches the signature can be passed as the rule. `oldBook` is such a function:

```sc
public func oldBook(book: Book) -> bool {
    return book.Year < 1900;
}
```

`filter` keeps every book for which the rule returns `true`, and calls the rule like any function:

```sc
func filter(books: List<Book>, test: BookPredicate) -> List<Book> {
    let result = List<Book>::new();
    for book in books {
        if test(book) {
            result.Add(book);
        }
    }
    return result;
}
```

`main` passes `oldBook` to `filter` and prints the result. The rule is written as a named function, not as a lambda,
because a lambda that calls a database search is not used in this part.

## Part 6: a type tag for the id

An id must be positive. A [type tag](type-tags.md) states that in the type of the parameter, so the check does not have to
be written by hand in every function:

```sc
func addBook(repo: IBookRepository, id: positive i32, title: string, year: i32, kind: Genre) -> none {
    let book = Book::new();
    book.Id = id;
    book.Title = title;
    book.Year = year;
    book.Kind = kind;
    repo.Add(book);
}
```

When a value violates the tag, the call throws an `ArgumentException`. The caller catches it with `try`:

```sc
func tryBadId() -> none {
    try {
        addBook(InMemoryBookRepository::new(), 0, "Null", 2000, Genre::Novel);
        println("kein Fehler");
    } catch (e: ArgumentException) {
        println("abgelehnt: Id muss positiv sein");
    }
}
```

The program prints `abgelehnt: Id muss positiv sein` for id 0.

The tag is not a nominal type. A `positive i32` is still an `i32`, so `book.Id` takes it without a conversion. A nominal
type for ids is not used here, because the released SDK does not build it.

## Part 7: comparing books with a mixin

Two books are equal when all their fields are equal. Writing `Equals` and `==` by hand for every field is repetitive, so
the class includes the standard mixin `Equality`, see [Using a mixin](../mixins/using.md):

```sc
public class Book includes Equality {
    let mut Id: i32;
    let mut Title: string;
    let mut Year: i32;
    let mut Kind: Genre;
}
```

The mixin generates `==` over all fields, so `main` can compare two books directly:

```sc
func sameBook(a: Book, b: Book) -> bool {
    return a == b;
}
```

The program prints `gleich: True` for two books with the same fields.

## Planned

The next parts store the books in a database. The plan:

- A LiteDB implementation of `IBookRepository`, so `main` does not change apart from the class it creates.


Storing `Book` in LiteDB did not work in the tests: the saved title and year came back empty, both with `let mut` fields
and with auto properties. The likely cause is that the compiler does not write properties into the assembly metadata
yet, which [classes](../extended/oop/classes.md) describes. This is not confirmed, so the database part waits.
