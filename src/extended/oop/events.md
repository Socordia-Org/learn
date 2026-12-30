# Events


An event notifies subscribers when something happens in its declaring type. A delegate type describes the handler signature; the event has that delegate type. Subscribers attach with `+=` and detach with `-=`, and the declaring type fires the event with `raise`:

```sc
public delegate ChangeHandler(value: i32) -> none;

public class Counter
{
    event Changed: ChangeHandler;
}

implement Counter
{
    func Bump() {
        raise Changed(1);
    }
}

func onChanged(value: i32) {
    println(value);
}

func main() {
    let counter = Counter::new();
    counter.Changed += onChanged;
    counter.Bump(); // 1
    counter.Changed -= onChanged;
    counter.Bump(); // no handler, nothing happens
}
```

`raise` is only allowed inside the declaring type (`'raise' needs the call of an event`), and an event cannot be assigned
directly from outside. The handler must match the delegate type; attaching a function with another signature is an
error, as is declaring an event without a delegate type. Handlers run in subscription order, `-=` removes the matching
handler, and an exception thrown by a handler propagates to the code that raised the event. With no subscribers a
`raise` does nothing.

A `static event` is raised through the type, and subscribers attach to the event on the type as well:

```sc
public delegate StaticHandler(value: i32) -> none;

public class Hub
{
    static event Changed: StaticHandler;
}

func onChanged(value: i32) {
    println(value);
}

func main() {
    Hub::Changed += onChanged;
    Hub::Changed -= onChanged;
}
```

An event is a CLR event with `add_` and `remove_` accessors, so C# code and imported assemblies can subscribe to it and
Socordia can subscribe to events from those assemblies.

## Exercises

1. Declare a delegate `Changed` with one `i32` parameter and an event `Tick` of that type in a class `Counter`. Raise the
   event in a method and subscribe a function that prints the value.
2. Unsubscribe the function again with `-=`, and raise the event once more. What happens?
