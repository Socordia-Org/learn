# Modules and Namespaces

Every Socordia file belongs to a module. A module gives the types and functions of the file a namespace, so that the
same name can exist in two modules without a clash. The module is written in the first line of the file:

```sc
module App;

func main() {
    println("in App");
}
```

A file without a `module` line is in the root namespace. A module name can have several parts, separated by dots. The
parts become the namespace of the types, so a type in `module Geometry.Shapes;` is called `Geometry.Shapes.Square` from
outside:

```sc
module Geometry.Shapes;

public class Square {
    let Side: i32;
}
```

A file in another module refers to that type with its full namespace, or with an `import` that brings the namespace in:

```sc
module App;

import Geometry.Shapes;

func main() {
    let square = Square::new(3);
}
```

The `import` line names a namespace. Like `import System.Text;` in [The Basics](README.md#imports), it makes the
names of that namespace usable without their full path.

## Libraries and assemblies

A library is compiled from its files into one assembly, with the module names as the namespaces inside it. Another
program reads that assembly with `--reference`, and uses its types the same way as the types of its own files. The
standard library `Socordia.Base` is such a reference, which is why its `Option` and `Result` are available in every
project.

The namespace of the compiled output is set with `--root-namespace`; without it the output is named `Socordia.Output`.
`--reference-namespace` gives the namespace each referenced assembly was compiled into.

## Open points

The rules for `import` are not described here in full yet. Compiling two files of two modules together lets a file use
a type of the other module without an `import`, and a wrong `import` is not reported. The diagnostic `SOC001` describes
a type that is used from a module that is not imported, but no test checks it yet. Until that is settled, write an
`import` for every namespace you use.

## Exercises

1. Put a class `ModuleSquare` into the module `Geometry.Shapes` and call it from a file in the module `App`. Which name does the class have from outside?
2. Move the class into the root namespace by removing the `module` line. Does the call from `App` still compile?
