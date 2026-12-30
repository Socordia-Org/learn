# Overriding


`override` replaces a member that a base type already declares instead of adding one of its own. Without it a member
only shares a name with the base one; a call through a reference of the base type reaches the base member:

```sc
public class Hashed {
    let Value: i32;
}

implement Hashed {
    constructor(value: i32) {
        Value = value;
    }

    // `hash.GetHashCode()` uses the fields now, also when the instance is only known as an object.
    override func GetHashCode() -> i32 {
        return Value * 2;
    }
}
```

The compiled method is virtual, but it does not take a slot of its own — that is what the runtime reads as "replace
the member of the base type". Two consequences:

- The name and the signature have to match the base member. `override func GetHashCode() -> i32` replaces
  `System.Object.GetHashCode`; `Equals(other: Hashed)` would declare a new member, because `Object.Equals` takes an
  `object`.
- The base type has to declare the member. When it does not, the runtime gives the method a new slot and nothing is
  replaced — so a misspelled name is silently a new member, not an error.

`override` on a `static` member is ignored, because a static member has no slot to reuse. The `finalizer` is the one
member that is always an override: it is emitted as the runtime's `Finalize`, which the garbage collector calls.

A class instance can be created like a struct with the static `new` function. Here is a little sample of a class hierarchy:

```sc
public abstract class Animal {

}

public class Mammal : Animal {

}

public class Bird : Animal {

}

public class Dog : Mammal {

}

public class Kiwi : Bird {

}

func main() {
    let animal = Dog::new();

    if animal is Dog {
        print("Wuff");
    }
    else {
        print("I don't know how the animal communicate");
    }
}
```

As from the example above you can see that we create an immutable instance of `Dog` and set it to the variable `animal`. We can check if an instance is of a specific type with the `is` operator which returns a boolean.
So, if the instance created is of type `Dog` we print a specific message to the console otherwise we print an error message.

## Exercises

1. Declare a class `Shape` with a `virtual` method `Describe` that returns `"shape"`, and a class `Square` that
   overrides it to return `"square"`. Call `Describe` through a variable of type `Shape`.
2. Remove the `override` keyword from `Square` and compile. Does the compiler accept it? Then describe which member
   `Square` declares, and check the output of the call from exercise 1.
