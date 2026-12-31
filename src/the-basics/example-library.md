# Example project: a library

This example runs through the book. Each part adds one language feature to the same small program, which keeps a list of
books. The code of each part is in `learn-solution/Bibliothek`.

> The project builds with `Socordia.Sdk` 0.3.5: run it with `dotnet run` in `learn-solution/Bibliothek`.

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
            println("old: " + book.Title);
        } else {
            println("new: " + book.Title);
        }
    }
}
```

The output is:

```text
new: Dune
old: Emma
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
    return "other genre";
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
the value the name `book`, so no separate `IsSome()` and `?` are needed. See
[Pattern Matching](pattern-matching.md#testing-with-is):

```sc
func titleOf(repo: IBookRepository, id: i32) -> string {
    let found = repo.FindById(id);
    if (found is Some<Book> book) {
        return book.Value.Title;
    }
    return "not found";
}
```

`book.Value` reads the value of the `Some` case. The `?` operator gives the value directly, but it throws an
`InvalidOperationException` on `None`, so it is only safe after a check.

The program prints `On Friendship` for id 3 and `not found` for id 9.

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
        addBook(InMemoryBookRepository::new(), 0, "Zero", 2000, Genre::Novel);
        println("no error");
    } catch (e: ArgumentException) {
        println("rejected: id must be positive");
    }
}
```

The program prints `rejected: id must be positive` for id 0.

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

The program prints `same: True` for two books with the same fields.

## Part 8: storing the books in LiteDB

The in-memory list is lost when the program ends. [LiteDB](https://www.litedb.org/) keeps the books in a file. The
repository interface stays the same, so `main` only changes the class it creates:

```sc
public class LiteDbBookRepository : IBookRepository {
    let books: ILiteCollection<Book>;
}
```

LiteDB maps a class by its public properties, so `Book` declares them instead of the fields:

```sc
public class Book includes Equality {
    prop Id: i32 {
        get;
        set;
    }

    prop Title: string {
        get;
        set;
    }

    prop Year: i32 {
        get;
        set;
    }

    prop Kind: Genre {
        get;
        set;
    }
}
```

The repository calls the collection of LiteDB. `Upsert` inserts a book or replaces the one with the same id. LiteDB
returns no object when it does not find the id, and is none detects that case:

```sc
implement LiteDbBookRepository {
    constructor(database: LiteDatabase) {
        books = database.GetCollection<Book>("books");
    }

    func Add(book: Book) -> none {
        books.Upsert(book);
    }

    func All() -> List<Book> {
        return List<Book>::new(books.FindAll());
    }

    func Remove(id: i32) -> none {
        books.Delete(BsonValue::new(id));
    }

    func FindById(id: i32) -> Option<Book> {
        let found = books.FindById(BsonValue::new(id));
        if found is none {
            return Option<Book>::None();
        }
        return Option<Book>::Some(found);
    }
}
```

The program opens the database file and closes it at the end of `main`:

```sc
func main() {
    let database = LiteDatabase::new("library.db");
    let repo = LiteDbBookRepository::new(database);
    if repo.All().Count == 0 {
        addBook(repo, 1, "Dune", 1965, Genre::Novel);
        addBook(repo, 2, "Emma", 1815, Genre::Novel);
        addBook(repo, 3, "On Friendship", 1841, Genre::Essay);
    }
    // ...
    database.Dispose();
}
```

The example books are only written into an empty database, so later changes survive a restart. The file `library.db` is
listed in `.gitignore`, so it is not committed.

## Part 9: a menu on the console

The program so far runs a fixed demo. A menu lets a user work with the books: list them, add one, remove one, find one by
id, and show the old ones. The menu takes the repository, so it works with the in-memory list and with LiteDB alike.

The menu reads a line with `System.Console::ReadLine()` and branches on the text:

```sc
func runMenu(repo: IBookRepository) -> none {
    let mut running = true;
    while running {
        printMenu();
        let choice = System.Console::ReadLine();
        if choice == "1" {
            listBooks(repo);
        } else if choice == "0" {
            running = false;
        } else {
            println("unknown choice: " + choice);
        }
    }
}
```

The loop keeps running until the user chooses `0`. Each choice is a function of its own, so `runMenu` stays short.

Reading a number does not throw. The base library has `ParseInt32`, which returns an option: it is empty when the text is
not a number. The menu turns that option into a result, and a failure is shown as a message instead of ending the program:

```sc
func readNumber(text: string) -> Result<i32, string> {
    let parsed = ParseInt32(text);
    if parsed {
        return Result<i32, string>::Ok(parsed?);
    }
    return Result<i32, string>::Err("not a number: " + text);
}
```

An option can stand as a condition: `if parsed` is true when it holds a value. The postfix `?` then unpacks the value.
See [Option and Result](option-and-result.md).

The find command asks for the number and checks the result. The `Err` case holds its message in `Error`, and `id?` gives
the number of a successful result:

```sc
func findFromInput(repo: IBookRepository) -> none {
    let id = askNumber("id to find:");
    if (id is Err<string> failure) {
        println(failure.Error);
        return;
    }
    println(titleOf(repo, id?));
}
```

`main` runs the menu after the demo, and closes the database only after the menu ends:

```sc
func main() {
    // ... the demo of part 8 ...
    runMenu(repo);
    database.Dispose();
}
```

An input that is not a number is reported, and the menu continues.

## Part 10: a table of commands instead of an if chain

Part 9 picks a command with a chain of `if` and `else if`. Every new command adds another branch. A table fixes that: the
key is the text of the command, and the value is the function that runs it. The value type is a delegate,
`Action<IBookRepository>`, which takes the repository and returns nothing, see
[Delegates and Lambdas](delegates-and-lambdas.md).

A function is passed where an `Action` is expected, as `oldBook` is passed to `filter` in part 5:

```sc
let action: Action<IBookRepository> = listBooks;
action(repo);
```

A dictionary maps each description to such a function. The type is `Dictionary<string, Action<IBookRepository>>`, see
[Generics](../the-basics/data/generics.md):

```sc
func buildCommands() -> Dictionary<string, Action<IBookRepository>> {
    let commands = Dictionary<string, Action<IBookRepository>>::new();
    commands.Add("list all books", listBooks);
    commands.Add("add a book", addFromInput);
    return commands;
}
```

The loop looks the command up by its description instead of branching on the choice. The quit choice stays outside the
table, because quitting has to end the loop and an `Action` cannot do that.

Adding a command now means one line in `buildCommands` and one function. The loop does not change.

## Part 11: filling the table in one expression

Part 10 adds each command with `Add`. A collection expression `[...]` builds the collection from its target type instead,
see [Collection expressions](../the-basics/variables/arrays.md#collection-expressions). The target here is the return type
of `buildCommands`:

```sc
func buildCommands() -> Dictionary<string, Action<IBookRepository>> {
    return [("list all books", listBooks), ("add a book", addFromInput), ("find a book by id", findFromInput)];
}
```

Each entry is a tuple `(description, action)`. The compiler passes a pair to `Add(key, value)` of the dictionary.

A `List<Book>` takes one entry per element, and each entry is passed to `Add(value)`:

```sc
func seedBooks() -> List<Book> {
    return [bookOf(1, "Dune", 1965, Genre::Novel), bookOf(2, "Emma", 1815, Genre::Novel)];
}
```

`bookOf` creates one book and returns it, so a list literal can hold it:

```sc
func bookOf(id: i32, title: string, year: i32, kind: Genre) -> Book {
    let book = Book::new();
    book.Id = id;
    book.Title = title;
    book.Year = year;
    book.Kind = kind;
    return book;
}
```

The project keeps adding its books with `addBook`; `bookOf` and `seedBooks` only show the list literal.

## Part 12: editing a book

A book is changed by its id. The repository interface has no method for it, so the edit uses the two it has: `Remove`
deletes the old book, and `Add` stores the new one under the same id:

```sc
func editFromInput(repo: IBookRepository) -> none {
    let id = askNumber("id of the book to edit:");
    if (id is Err<string> failure) {
        println(failure.Error);
        return;
    }
    let found = repo.FindById(id?);
    if (found is Some<Book> book) {
        println("new title:");
        let title = System.Console::ReadLine();
        let year = askNumber("new year:");
        if (year is Err<string> failure) {
            println(failure.Error);
            return;
        }
        repo.Remove(id?);
        addBook(repo, id?, title, year?, book.Value.Kind);
        println("edited " + id?);
        return;
    }
    println("no book with id " + id?);
}
```

The lookup uses the pattern `found is Some<Book> book` from part 4. The book is only removed after the new values are
read, so a missing book leaves the list unchanged. The kind stays as it was.

The edit is one more entry in the table of part 11, with the description `"edit a book"`.

## Part 13: the menu numbers come from the table

The menu shows each description with a number. The number is the place of the description in the table, counted from 1.
The table keys are the descriptions, so the number is not stored anywhere:

```sc
func printMenu(commands: Dictionary<string, Action<IBookRepository>>) -> none {
    let mut number = 1;
    for label in commands.Keys {
        println(number + ") " + label);
        number = number + 1;
    }
    println("0) quit");
}
```

When the user types a number, the loop finds the description at that place and runs its action:

```sc
func labelAt(commands: Dictionary<string, Action<IBookRepository>>, number: i32) -> string {
    let mut place = 1;
    for label in commands.Keys {
        if place == number {
            return label;
        }
        place = place + 1;
    }
    return "";
}
```

A new command gets the next number on its own, so the menu does not need a second edit.

The place of a description depends on the order of `commands.Keys`. A dictionary does not promise an order, so the
numbers are only stable if the order is. This example does not rely on it and treats the order as unspecified.
