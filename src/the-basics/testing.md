# Testing and Debugging

A Socordia project can hold its tests next to its code. The `mstest` template creates a test project that uses the
MSTest framework of .NET, so `dotnet test` finds and runs the tests like in a C# project.

## Creating a test project

Install the templates once, then create the project next to your code:

```shell
dotnet new install Socordia.Templates
dotnet new mstest -lang Socordia -n MyTests
```

The template has two files. The class declares the test class, and the `implement` block declares the test methods:

```sc
import Microsoft.VisualStudio.TestTools.UnitTesting;

@TestClass
public class UnitTest1
{
}
```

```sc
import Microsoft.VisualStudio.TestTools.UnitTesting;

implement UnitTest1
{
    @TestMethod
    func Adds()
    {
        Assert::AreEqual(4, 2 + 2);
    }
}
```

A test class carries `@TestClass`, and a test method carries `@TestMethod`. `Assert::AreEqual(expected, actual)` fails
the test when the two values differ. The attributes are the ones of MSTest, see [Attributes](../extended/attributes.md)
for how Socordia writes attributes.

## Running the tests

Run the tests from the folder of the test project:

```shell
dotnet test
```

The project file of the template sets `OutputType` to `Library`. The test SDK sets it to `Exe`, which would make the
compiler ask for a `main` function. A test assembly has no entry point, so the template changes it.

The project references the code it tests with `<ProjectReference>`, see the project file of the template for the
packages it already uses.

## Debugging

Use the Socordia extension in VS Code to set breakpoints in `.scs` files, and start the test or the program from the
debugger. This page has not checked the step-by-step debugging behavior in this version, so use the extension's own
documentation for the details.

## Exercises

1. Add a test that checks a function with `Assert::AreEqual`, and make it fail on purpose. Which message do you see?
2. Add a second test method to the same class and run `dotnet test` again. How many tests run?
