# Roadmap der Dokumentation

Reihenfolge der Phasen: erst Fehler beheben, dann Beispiele absichern, dann umbauen, dann Neues schreiben.

Bei jeder Änderung an einem Kapitel wird der Qdrant-Eintrag mit aktualisiert
(siehe [Hinweise für Beiträge](.github/copilot-instructions.md)).

## Phase 1: Fehler beheben

- [x] **Alte Union-Syntax ersetzen** (`src/the-basics/functions.md`, `type Expr = | Literal() | Unary();`).
  Neue Fassung, mit dem Compiler geprüft:

  ```sc
  class Literal {}
  class Unary {}

  union Expr(Literal, Unary);

  func create(nested: bool) -> Expr {
      if nested {
          return Unary::new();
      }

      return Literal::new();
  }
  ```

  Der Rückgabetyp muss dastehen, siehe [Offene Punkte im Compiler](#offene-punkte-im-compiler).
  Den Satz zur Typableitung an dieser Stelle entfernen.
- [x] In `src/extended/oop/classes.md` die Übung „Discrimated Unions“ in „Unions“ umformulieren.
- [x] **`queries.md` reparieren.** Commit `c6f98d7` hat Bindestriche entfernt: `->` in den Signaturen, die
  Listenpunkte der Klauseln und Wörter wie `zero-based`. Mit `c6f98d7~1` vergleichen und nur die Zeichen
  zurückholen, die neuen Klauseln bleiben. `quizzes/queries.toml` aus demselben Commit mit prüfen.
- [x] **Widerspruch in `system-macros.md` auflösen.** Richtig ist: Das SDK referenziert `Socordia.Base` in jedem
  Projekt automatisch, die System-Makros sind dort ohne Deklaration verfügbar. Nur beim direkten Aufruf des
  Compilers braucht es `--reference Socordia.Base.dll`. Den letzten Absatz entsprechend ersetzen und mit einem
  echten SDK-Projekt nachprüfen.
- [x] **Widerspruch bei `implicit` auflösen.** `operator func implicit` kompiliert bei Zuweisung und Argument,
  `casting.md` ist also veraltet.
  - Den Punkt „A custom implicit operator“ unter „What is not converted“ streichen.
  - In `casting.md` einen Abschnitt „Eigene Konvertierungen“ mit `implicit` und `explicit` anlegen.
  - Die Erklärung steht nur dort, `operator-overloading.md` verlinkt darauf.
  - Vorher Laufzeitverhalten und `explicit` mit `as` testen. Dabei auch die Aussage prüfen, dass es keine
    Verengung von Zahlen gibt.
- [x] **`rules for` aktualisieren** (`unit-types.md`): Hinweis „draft and not implemented“ entfernen, Beispiel
  ausführen und `to`/`from` beschreiben. Auch den Verweis „see above“ beim Präfix korrigieren (steht weiter unten).
- [x] `conditional.md`: `switch` wird nicht geparst. Seite durch `match` ersetzt, Quiz angepasst, Token aus dem Compiler entfernt.
- [x] `func awnser() => 42;` in `functions.md` auf die unterstützte Form `func answer(): i32 -> 42;` ändern und
  die Grammatik anpassen.
- [x] `unit-types.md`: `toMinutes(...) => value / 60` kompiliert nicht.
- [x] `primitive-datatypes.md`: Beispiel `255b` durch `127b` ersetzen und eine Spalte „Wertebereich“ ergänzen.
- [x] `inline-il.md`: Beispiel kompiliert nicht. Syntax klären, sonst Seite entfernen.
- [x] `arrays.md`: `8` aus der Primzahlliste entfernen.

## Phase 2: Beispiele absichern

- [ ] Alle `sc`/`scs`-Blöcke in der CI kompilieren.
  - Fragmente und absichtlich fehlerhafte Beispiele kennzeichnen.
  - Prüfen, ob `scripts/mdbook-textmate.mjs` solche Zusätze am Codeblock verträgt.
  - Festlegen, woher die CI den Compiler bekommt (SDK-Paket oder Build aus dem Socordia-Repository).
- [ ] Ein Label für Codeblöcke verwenden (`sc`).

**Stand (30.12.2026):**

- Entschieden: Der Compiler wird aus dem Socordia-Repository gebaut, nicht aus dem Paket. Das Paket `Socordia.Sdk` 0.3.2 enthält `SocordiaC.dll` ohne `runtimeconfig.json` und startet deshalb nicht.
- Entschieden: Die 121 nicht kompilierenden Blöcke werden korrigiert, nicht markiert.
- Gemessen mit dem Repo-Compiler und `Socordia.Base` als Referenz: 274 `sc`/`scs`-Blöcke, davon 160 kompilieren, 114 nicht.
- Korrigiert: Zwölf Blöcke hatten Felder ohne `mut`, die im Konstruktor zugewiesen werden. Sie stehen jetzt mit `let mut`. Keine Regression, 153 vorher, 160 jetzt.
- Offen: Die 114 Blöcke. Die größten Gruppen: 36 „Type not found“ (Platzhalter wie `NoTypeName`, fehlende Imports), 6 `for`-Fehler, 3 Iterator- und 3 Async-Rückgabetypen, die der Compiler ablehnt.
- Offen: Die CI-Prüfung selbst ist noch nicht gebaut.

## Phase 3: Neue Reihenfolge und Aufteilung

| Teil | Kapitel |
|---|---|
| 1. Einstieg | Intro, Installation, erstes Projekt, Hello World, Umstieg von C# |
| 2. Grundlagen | Variablen, primitive Typen, Strings, Operatoren, Bedingungen, `match`, Schleifen, Funktionen, Module |
| 3. Eigene Daten | Tupel, Arrays und Collections, Ranges, Enums, Structs, Klassen, Sichtbarkeit, Interfaces |
| 4. Fehler und fehlende Werte | Exceptions, `Option`, `Result` |
| 5. Abstraktion | Generics, Delegates und Lambdas, Extensions, Iteratoren, Queries, Async, Casting |
| 6. Typsicherheit | Type Tags, Nominal Types, Units, Unions, Disjunktionen, Operator Overloading |
| 7. Metaprogrammierung | Attributes, Makros, System-Makros, Mixins |
| 8. Low-Level | Pointer, Memory Unions, Inline IL, Module Initializers |
| 9. Referenz | Grammatik, Operator-Rangfolge, Diagnostics, Compiler |

- [x] **Funktionen aufteilen:** Funktionen und Parameter; Aufrufe (benannte Argumente, Caller-Information);
  Delegates und Lambdas; Expression Trees.
- [x] **Klassen aufteilen:** Klassen und Properties; Vererbung (`override`, `sealed`, `self`, `super`); Events;
  Extensions (`implement`); Indexer und verschachtelte Typen.
- [x] **Mixins aufteilen:** Benutzen; Definieren; `$`-Sprache; Regeln (`$rule`/`$code`); Standard-Mixins;
  Referenz (Grammatik, Expansion, Diagnosen, Grenzen).
- [x] Ordner passend benennen (`data-1` ersetzen).
- [x] `SUMMARY.md` umstellen, Quiz-Pfade und Anker-Links anpassen.
- [x] ~~Alte URLs mit `[output.html.redirect]` in `book.toml` weiterleiten.~~ Entfällt auf Wunsch.
- [x] `mdbook build` ohne Fehler, Datei- und Anker-Links gegen den Build geprüft. Lychee noch nicht ausgeführt.

## Phase 4: Lücken schließen

- [x] **Erstes Projekt** (`preparation.md`): ein empfohlener Installationsweg, Projekt aus dem Template anlegen,
  Projektdatei erklären, bauen und starten, Referenzen und NuGet-Pakete. Befehle auf einem sauberen System prüfen.
- [x] **`match` und Pattern Matching:** Ausdruck und Anweisung, Konstanten, Bereiche, `_`, Guards, Typmuster,
  Verengung des Typs, Vollständigkeitsprüfung. Quelle: `PatternMatchingTests.cs` im Compiler.
- [x] **`Option` und `Result`:** `Some`, `None`, `Ok`, `Err`, `Unwrap`, `UnwrapOr`, `Map`; Abgrenzung zu `none`
  und Exceptions. Quelle: `Socordia.Base/Values` und die Fixtures `option.scs`, `result.scs`.
- [x] **Module und Namespaces:** (Import-Regeln offen, siehe Seite) `module`, `import`, Stern-Import, Zusammenspiel mehrerer Dateien und Assemblies.
- [x] **Umstieg von C#:** Gegenüberstellung der Syntax, Unterschiede im Verhalten (unveränderlich als Standard,
  Destruktoren, Konstruktoren mit `::new`, `match` statt `switch`), was noch fehlt, Zusammenarbeit mit .NET.
- [x] **Testen und Debuggen:** (Debugger-Verhalten nicht geprüft, siehe Seite) MSTest-Template, Debugger in VS Code.
- [x] **Queries:** Beispiele für `any?`, `all?`, `contains?`, `take while`, `skip while`, `collect`. Vorlage:
  `query-quantifiers.scs`.

## Phase 5: Didaktik

**Entschieden:** Schema zuerst für die Grundlagen (Teil 1 und 2), danach prüfen. Beispielprojekt „Bibliotheksverwaltung“.
Interna in ein eigenes Kapitel am Ende. Statuskasten am Seitenanfang. Lösungen nur für Übungen, die der Compiler
kompiliert. Quizze für die Grundlagen-Kapitel.

- [ ] Jede Seite folgt demselben Schema: Wozu, kleinstes Beispiel, Varianten, typische Fehler, Übung, Quiz.
- [x] Beispiele vor Grammatik; EBNF wandert in die Referenz. Alle 25 Blöcke stehen in `src/reference/grammar.md`, die Kapitel verlinken darauf. Einige Sätze vor den Links sind noch nicht umgeschrieben.
- [x] ~~Interna (Metadaten, `get_X`, CIL-Namen, Cilica) nach „Unter der Haube“.~~ Nicht umgesetzt, auf Wunsch.
- [x] Status einheitlich kennzeichnen: stabil, experimentell, geplant. Geplantes gehört in die Proposals. Alle acht Status-Hinweise tragen jetzt eine Kennzeichnung (`4b394fa`); Expression trees ist experimentell, Inline IL geplant.
- [x] Durchgehendes Beispielprojekt „Bibliotheksverwaltung“, das von Teil 2 bis 7 wächst (LiteDB-Umsetzung bleibt offen).
  - [x] Teil 2 ohne Datenbank: `Book` und `List<Book>` in `learn-solution/Bibliothek` (`6d24e60`), Kapitel `the-basics/example-library.md`.
  - [x] Repository-Schnittstelle `IBookRepository` mit In-Memory-Umsetzung (Hinzufügen, Liste) in `learn-solution` (`2b6b579`). Entfernen per Id folgt in `Remove`.
  - [ ] LiteDB-Umsetzung hinter dem Repository (Teil 8 geschrieben, Speichern funktioniert noch nicht). Blockiert: Auch mit `prop`-Eigenschaften liest LiteDB den Titel leer zurück (geprüft 30.12.2026, Stand ohne Cilica-Release mit `CreateProperty`). Vorschlag `Proposals/planned/properties.md`.
  - [x] Teil 3 (Enum `Genre`, Commit `40efa9d`), Teil 4 (`FindById` mit `Option`, Commit `4f4162c`).
  - [x] Teil 5 (Delegate `BookPredicate`, Commit `94257e4`).
  - [x] Teil 6 (Typ-Tag `positive` für die Id, Commit `064a369`).
  - [x] Teil 7 (Mixin `Equality` auf `Book`, Commit `5f3ee98`).
- [ ] Zu jedem Kapitel Übungen und Lösungen in `learn-solution`; leere Dateien füllen. Stand: 19 Kapitel haben eine Übungssektion, 31 nicht. Offen: welche Kapitel Übungen brauchen (vor allem Referenz- und Fortgeschrittenenseiten).
- [x] Quiz `nominal-types.toml` eingebunden. Fehlende Quizze ergänzen: offen.
- [x] Tippfehler beheben (`runned`, `brnch`, `awnser`, `Exercices`, `deduces`). Behoben in `cbf8435`.

## Ungeprüfte Aussagen in den Übungen

Diese Punkte sind geschrieben, aber nicht bestätigt. Sie bleiben markiert, bis sie zur Laufzeit oder mit einem
lauffähigen Projekt gemessen sind. Das Bibliotheksprojekt in `learn-solution` läuft mit `dotnet run`, damit sind Laufzeitfragen messbar. Ein separates
Temp-Konsolenprojekt fiel dagegen auf den C#-Compiler zurück (`CS5001`), Ursache ungeklärt.

- [ ] **Standard-Mixins** (`mixins/standard.md`), Aufgabe 2: Ergibt `Near` bei einem Abstand von 2 mit `Tolerance(3)` `true`?
- [ ] **Type-Tags** (`type-tags.md`), Aufgabe 2: Welche Exception wirft `connect(0)` zur Laufzeit?
- [ ] **System-Makros** (`extended/system-macros.md`), Aufgabe 2: Welche Änderung verlangt der Compiler nach dem Entfernen von `#todo`?
- [ ] **Coming from C#** (`the-basics/coming-from-csharp.md`), Aufgabe 2: Begründung des fehlenden `import` für `List<i32>`.
- [ ] **Preparation** (`the-basics/preparation.md`), Aufgaben 1 und 2: Template-Projekt anlegen und Paketreferenz prüfen.
- [ ] **Diagnostics** (`diagnostics.md`), Aufgabe 2: Bricht ein `.editorconfig` mit `error` den Build?
- [ ] **Mixins definieren** (`mixins/defining.md`), Aufgabe 2: Kompiliert eine zweite Funktion mit anderem Namen im Mixin?
- [ ] **Expression-Trees** (`the-basics/expression-trees.md`): keine Übung, die Lösung braucht `--lang-version experimental`, das Projekt setzt es nicht.
- [ ] **Module** (`the-basics/modules.md`): Aufgabe 2 geprüft (Kompilieren über zwei Dateien), Laufzeit nicht.
- [ ] **Zeiger** (`the-basics/pointers.md`) und **Nominal-Types** (`the-basics/data/nominal-types.md`): keine Übung. Die Lösungen bauen mit dem Projekt-SDK nicht (Ursache für Zeiger ungeklärt, `nominal` ist im ausgelieferten SDK nicht vorhanden).

## Offene Punkte im Compiler

Beim Prüfen der Beispiele gefunden (Debug-Build vom 30.12.2026). Vor der Dokumentation entscheiden, ob der
Compiler oder der Text geändert wird.

- Die Ableitung des Rückgabetyps funktioniert nicht: `func a() { return 2; }` meldet
  „Cannot return a value from a function that returns none“. `functions.md` verspricht die Ableitung.
