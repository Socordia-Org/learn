# Example project: a library

This example runs through the book. Each part adds one language feature to the same small program, which keeps a list of
books. The code of each part is in `learn-solution/Bibliothek`.

> **Status: experimental.** Parts 2 to 7 compile and run with `dotnet run`. Part 8 is written, but saving the books in
> LiteDB does not work yet: the title and year come back empty, because the compiler does not emit the properties of
> Book as metadata that LiteDB reads.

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
the value the name `book`, so no separate `IsSome()` and `Unwrap()` are needed. See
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

LiteDB maps a class by its public properties. `Book` therefore declares its fields as properties. This is the intent:
the title and the year should be stored and read back. At the moment they come back empty, see the status above:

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
}
```

The program opens the database file and closes it at the end of `main`:

```sc
func main() {
    let database = LiteDatabase::new("library.db");
    let repo = LiteDbBookRepository::new(database);
    // ...
    database.Dispose();
}
```

The file `library.db` is listed in `.gitignore`, so it is not committed. Running the program twice keeps the books from
the first run in the file.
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

Reading a number works the same way: the text is converted with `System.Int32::Parse`. A value that is not a number throws
an exception, which the menu does not catch yet:

```sc
func findFromInput(repo: IBookRepository) -> none {
    println("id to find:");
    let id = System.Int32::Parse(System.Console::ReadLine());
    println(titleOf(repo, id));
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

The menu is not verified yet: the example has not been built with the released SDK. Its input handling is also
simple, so a wrong number stops the program.
## Part 10: a table of commands instead of an if chain

Part 9 picks a command with a chain of `if` and `else if`. Every new command adds another branch, and the loop has to be
read to find which text runs which code. A table fixes that: each command text is a key, and the value is the function
that runs it. The value type is a delegate, `Action<IBookRepository>`, which takes the repository and returns nothing,
see [Delegates and Lambdas](delegates-and-lambdas.md).

A function is passed where an `Action` is expected, as `oldBook` is passed to `filter` in part 5:

```sc
let action: Action<IBookRepository> = listBooks;
action(repo);
```

A dictionary maps each text to such a function. The type is `Dictionary<string, Action<IBookRepository>>`, see
[Generics](../the-basics/data/generics.md):

```sc
func buildCommands() -> Dictionary<string, Action<IBookRepository>> {
    let commands = Dictionary<string, Action<IBookRepository>>::new();
    commands.Add("1", listBooks);
    commands.Add("2", addFromInput);
    commands.Add("3", removeFromInput);
    commands.Add("4", findFromInput);
    commands.Add("5", showOldBooks);
    return commands;
}
```

The loop looks the choice up instead of branching on it. The quit choice stays outside the table, because quitting has to
end the loop and an `Action` cannot do that:

```sc
func runMenu(repo: IBookRepository) -> none {
    let commands = buildCommands();
    let mut running = true;
    while running {
        printMenu();
        let choice = System.Console::ReadLine();
        if choice == "0" {
            running = false;
        } else if commands.ContainsKey(choice) {
            let command = commands[choice];
            command(repo);
        } else {
            println("unknown choice: " + choice);
        }
    }
}
```

Adding a command now means one line in `buildCommands` and one function. The loop does not change.

The menu does not use a lookup for the quit choice, because it is the only choice that changes the loop. The other
choices are the same functions as in part 9, so `listBooks` and `addFromInput` are not rewritten.

The table is built once, before the loop starts. Its functions are stored as values, so a command can be added later
without touching the loop.

The table is not built with the released SDK yet. The `Action<...>` values and the dictionary indexer `commands[choice]`
are not checked against the compiler, see the status above.
## Part 11: filling the table in one expression

Part 10 adds each command with `Add`. Five commands means five calls, and each call repeats the name of the table. A
collection expression `[...]` builds the collection from its target type instead. The target here is the return type of
`buildCommands`, see [Collection expressions](../the-basics/variables/arrays.md#collection-expressions):

```sc
func buildCommands() -> Dictionary<string, Action<IBookRepository>> {
    return [("1", listBooks), ("2", addFromInput), ("3", removeFromInput), ("4", findFromInput), ("5", showOldBooks)];
}
```

Each entry is a tuple `(key, value)`. The compiler passes a pair to `Add(key, value)` of the dictionary. The table has
no `::new()` and no `Add`, but it still works the same way: the keys are the choice texts and the values are the functions.

The same form fills a list. A `List<Book>` takes one entry per element, and each entry is passed to `Add(value)`:

```sc
func seedBooks() -> List<Book> {
    return [bookOf(1, "Dune", 1965, Genre::Novel), bookOf(2, "Emma", 1815, Genre::Novel)];
}
```

`bookOf` is a helper that creates one book. It takes the same arguments as `addBook` and returns the book, so a list
literal can hold it:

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

The list literal is built when the function runs, so it creates a new list on each call. Adding one more command or one
more book is a single entry in the literal, not a new line that calls `Add`.

This part is not checked against the compiler yet, like the parts before it. The collection expression for a dictionary
of delegates is the one to check first, see the status above.
## Part 12: editing a book

A book is changed by its id. The repository interface has no method for it, so the edit uses the two it has: `Remove`
deletes the old book, and `Add` stores the new one under the same id:

```sc
func editFromInput(repo: IBookRepository) -> none {
    println("id of the book to edit:");
    let id = System.Int32::Parse(System.Console::ReadLine());
    let found = repo.FindById(id);
    if (found is Some<Book> book) {
        println("new title:");
        let title = System.Console::ReadLine();
        println("new year:");
        let year = System.Int32::Parse(System.Console::ReadLine());
        repo.Remove(id);
        addBook(repo, id, title, year, book.Kind);
        println("edited " + id);
        return;
    }
    println("no book with id " + id);
}
```

The lookup uses the pattern `found is Some<Book> book` from part 4. The book is only removed after the new values are
read, so a missing book leaves the list unchanged.

The kind stays as it was: the edit reads only the title and the year, and passes `book.Kind` on. Changing the kind would
need one more question to the user, which this part leaves out.

The edit is one more entry in the command table of part 11. Only the function and the entry `("6", editFromInput)` are
new; the loop does not change.

Two things are not checked yet, like the parts before. The edit depends on `Remove`, which is still open, see the note
at the end of this page. And the reading of the id happens before the lookup, so an id that is not a number stops the
program, as it does in the other commands.
## Part 13: the menu text comes from the table

Part 11 and 12 put the actions in the table, but the text of the menu was still written out by hand. Adding a command meant
two edits: one line in the table and one line in the printed menu. The table can hold the text too. Each value becomes a
`MenuItem`, a class with two fields: the label and the action.

```sc
public class MenuItem {
    let Label: string;
    let Run: Action<IBookRepository>;
}

implement MenuItem {
    constructor(label: string, run: Action<IBookRepository>) {
        Label = label;
        Run = run;
    }
}
```

The table then holds the items, and `MenuItem::new` gives the label and the action in one place:

```sc
func buildCommands() -> Dictionary<string, MenuItem> {
    return [("1", MenuItem::new("list all books", listBooks)), ("2", MenuItem::new("add a book", addFromInput))];
}
```

The menu is printed from the same table, so it does not repeat the text:

```sc
func printMenu(commands: Dictionary<string, MenuItem>) -> none {
    for key in commands.Keys {
        println(key + ") " + commands[key].Label);
    }
    println("0) quit");
}
```

The loop calls the action through the item, `command.Run(repo)`, and checks the quit choice as before.

A dictionary does not promise an order for its keys. The menu should show the choices in order, so the order of the keys
is not left to the dictionary. For a small menu like this one, the table is read in the order it was built, which the
example does not rely on. If the order matters, sort the keys first.

Not checked yet, like the parts before it: the record of the menu item, the `Keys` loop, and the call through
`command.Run`. See the status above.
## Planned

Removing a book by id in LiteDB is still open: the chapter does not show it yet, because the Delete call
has not been checked against the released SDK.
