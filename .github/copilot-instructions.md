# Hinweise für Beiträge (auch für KI-Agenten)

## Code-Stil

- **Jede Klasse in eine eigene Datei.** Jede Klasse und jeder eigene Typ (auch `record`, `struct`, `enum`, `interface`)
  bekommt eine eigene Quelldatei mit passendem Namen; keine Sammeldateien mit mehreren Typen.

## Qdrant-Pflege

- **Qdrant aktuell halten.** Wenn eine Änderung in `learn` für die Dokumentation relevant ist (neue oder geänderte
  Kapitel, Diagnosen, Syntax, Entfernungen), wird der Qdrant-Eintrag zur geänderten Datei im selben Schritt aktualisiert.
  Die Einträge liegen in der Collection `socordia` und tragen `repo`, `path` und `type` als Metadaten.
