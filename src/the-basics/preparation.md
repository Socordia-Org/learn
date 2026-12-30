# Preparation

Socordia is integrated to the msbuild eco system and can be installed and used easily. To start with Socordia follow this guide.

## 1. Install DotNet 11

Download the installers of the .NET SDK and runtime for your operating system from the [.NET Download Page](https://dotnet.microsoft.com/en-us/download/dotnet/11.0)

After the installation type `dotnet --list-sdks` in the terminal to check if the sdk is correctly installed.

To verify if you have installed the right runtime use `dotnet --version`

## 2. Tooling

To have an easier start install `viking` with `dotnet tool install --global viking` in the terminal. This application can easily install plugins, create and build projects. To run viking type `viking` in the terminal. Socordia source files have the .scs file extension.


To Install other useful resources like templates and the vscode extension:

```bash
dotnet new install Socordia.Templates
code --install-extension furesoft.socordia --force
```


## 3. Install the Socordia SDK

Socordia projects use the `Socordia.Sdk` MSBuild SDK instead of `Microsoft.NET.Sdk`. The templates reference the SDK without a version:

```xml
<Project Sdk="Socordia.Sdk">
```

To resolve the SDK without a version, install it once into the `Sdks` folder of your .NET SDK, next to `Microsoft.NET.Sdk`. The easiest way is the command **Socordia: Install Socordia SDK** of the VS Code extension. It downloads the newest `Socordia.Sdk` package from nuget.org and installs it into the highest installed .NET SDK, because the SDK targets `net11.0`. On Windows it asks for administrator rights, because the dotnet installation is usually protected.

Alternatively run the script from the [Socordia repository](https://github.com/Socordia-Org/Socordia):

```shell
git clone https://github.com/Socordia-Org/Socordia.git
cd Socordia
.\scripts\install-socordia-sdk.ps1
```

Or download the [Socordia.Sdk package](https://www.nuget.org/packages/Socordia.Sdk) manually, extract the `.nupkg` as a zip and copy its content into `<dotnet>\sdk\<version>\Sdks\Socordia.Sdk` (the folder that contains `Sdk\Sdk.props`).

### Pin the version

Instead of installing the SDK into your .NET SDK, you can pin a version per project. Write the version behind a slash in the SDK name:

```xml
<Project Sdk="Socordia.Sdk/0.2.2">
```

During restore and build MSBuild resolves the SDK from NuGet and downloads `Socordia.Sdk` in exactly that version into the NuGet package cache. This needs no administrator rights and no global installation, and different projects can use different SDK versions. The version has to be published on [nuget.org](https://www.nuget.org/packages/Socordia.Sdk). In VS Code the command **Socordia: Update SDK Version** sets the pinned version to the newest one.

## 4. Your first project

Create a console project from the template. The template is named `console`, and `-lang Socordia` selects the language:

```shell
dotnet new console -lang Socordia -n HelloSoc
cd HelloSoc
```

The folder contains a project file and one source file:

```xml
<Project Sdk="Socordia.Sdk/0.3.2">

  <PropertyGroup>
    <OutputType>Exe</OutputType>
    <TargetFramework>net11.0</TargetFramework>
  </PropertyGroup>

</Project>
```

`OutputType` set to `Exe` makes the project a program with a `main` function. `TargetFramework` selects the .NET version,
here `net11.0`, and `Sdk` names the Socordia SDK, with the version that this project uses.

```sc
func main()
{
    print("Hello World");
}
```

Build and run it with the .NET CLI from the project folder:

```shell
dotnet build
dotnet run
```

`dotnet run` prints `Hello World`.

> 💡 The template may pin an older SDK version than the newest one. If the build reports that a task does not accept a
> parameter such as `TreatWarningsAsErrors`, change the version in the `Sdk` attribute to the newest one published on
> [nuget.org](https://www.nuget.org/packages/Socordia.Sdk), as in [Pin the version](#pin-the-version).

## Referencing libraries and packages

A project uses another project with a `<ProjectReference>` and a NuGet package with a `<PackageReference>`, both in an
`<ItemGroup>`. The Visual Studio Code extension adds them with **Add Project Reference** and **Add NuGet Package**.

The command line adds a package to the project file for you. This adds the database library LiteDB to the `Bibliothek`
project of the [sample solution](https://github.com/Socordia-Org/learn-solution):

```shell
dotnet add package LiteDB --version 5.0.21
```

The project file then holds the reference:

```xml
<ItemGroup>
  <PackageReference Include="LiteDB" Version="5.0.21" />
</ItemGroup>
```

`dotnet restore` downloads the package into the NuGet cache, and `dotnet build` uses it. The chapter on the library
sample shows how the program uses the package.

## Exercises

1. Create a new project with the template and build it. Which SDK version does the template pin, and which one builds?
2. Add the LiteDB package from the NuGet section to a project and build it. Which file records the package reference?
