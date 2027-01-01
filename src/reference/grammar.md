# Grammar reference

The grammar of the language in EBNF notation. Each entry names the chapter where the construct is explained.

## Chapter extended/conditional.md

```ebnf
<if_statement> ::= "if" <condition> "{" <trueBody> "}" ("else" "{" <falseBody> "}")?
```

## Chapter extended/oop/classes.md

```ebnf
<inheritances> ::= <typename> "," <inheritances> | <typename>
<field> ::= <modifiers> "let" "mut"? <name> (":" <typename> ("=" <expression>)? | "=" <expression>) ";"

<function_body> ::= "{" <statements> "}"

<get_block> ::= "get" (<function_body> | ";")
<set_block> ::= "set" (<function_body> | ";")
<get_and_set_block> ::= <get_block> <set_block>

<property> ::= <modifiers> "prop" <name> ":" <typename> ("=>" <expression> ";" | "{" (<get_block> | <get_and_set_block> | <set_block>) "}")

<class_members> ::= <field> | <property> | <function> | <constructor> | <destructor> | <finalizer>
<!-- The body of a class also accepts <function>, the same as an implement block. -->
<class_body> ::= "{" <class_members>* "}"
<class_declaration> ::= <modifiers> "class" <name> ("(" <parameters> ")")? (":" <inheritances>)? <includes_clause>? (<class_body> | ";")
```

## Chapter extended/oop/constructors.md

```ebnf
<constructor> ::= <modifiers> "constructor" "(" <parameters> ")" <function_body>
<destructor>  ::= <modifiers> "destructor" <function_body>
<finalizer>   ::= <modifiers> "finalizer" <function_body>
```

## Chapter extended/oop/constructors.md

```ebnf
<primary_parameter> ::= "mut"? <name> ":" <typename>
<primary_constructor> ::= "(" (<primary_parameter> ("," <primary_parameter>)*)? ")"
```

## Chapter extended/oop/implement.md

```ebnf
<typeOrTypeRange> ::= <typename> | <typename> ".." <typeOrTypeRange> | <typename> "," <typeOrTypeTange>
<implement> ::= "implement" <typeOrTypeRange> (<functionBlock> | <includes_clause> (<functionBlock> | ";"))
```

## Chapter extended/oop/implement.md

```ebnf
<indexer> ::= "func" "this" "(" <parameters> ")" "->" <typename> "{" <get_block> "}"
```

## Chapter extended/oop/interfaces.md

```ebnf
<interface_list> ::= <name> "," <interface_list> | <name>
<interface_declaration> ::= <modifiers> "interface" <name> (":" <interface_list>)? "{" <declarations> "}"
```

## Chapter extended/unions.md

```ebnf
<union_declaration> ::= <modifier>* "union" <name> "(" <type> ("," <type>)* ")" ";"
```

## Chapter mixins/reference.md

```ebnf
<mixin_parameter>    ::= <name> ":" <type> ("=" <constant>)?
<mixin_parameters>   ::= <mixin_parameter> "," <mixin_parameters> | <mixin_parameter>
<mixin_target>       ::= "class" | "struct" | "union" | "enum" | "interface"
<mixin_target_list>  ::= <mixin_target> "," <mixin_target_list> | <mixin_target>
<mixin_requirement>  ::= <typename_list> ";"
                       | "func" <name> "(" <parameters> ")" ("->" <type>)? ";"
                       | "prop" <name> ":" <type> ("{" <any_token>* "}")? ";"
                       | "let" <name> ":" <type> ";"
<mixin_requirement_list> ::= <mixin_requirement> ("," <mixin_requirement>)* ";"
<mixin_member>       ::= <attribute> | "implements" <typename_list> ";" | <implement_block>
                       | <field> | <property> | <function> | <mixin_rule>
                       | <mixin_doc> | <mixin_logic>

<mixin_type_parameters> ::= "<" <name> ("," <name>)* ">"

<mixin_declaration>  ::= <modifiers> "mixin" <name> <mixin_type_parameters>?
                         ("(" <mixin_parameters> ")")?
                         ("for" <mixin_target_list>)? ("requires" <mixin_requirement_list>)*
                         ("includes" <mixin_list>)?
                         "{" <mixin_member>* "}"

<mixin_reference>    ::= <name> ("<" <typename_list> ">")? ("(" <arguments> ")")?
<mixin_list>         ::= <mixin_reference> "," <mixin_list> | <mixin_reference>
<includes_clause>    ::= "includes" <mixin_list>

<mixin_rule>         ::= "$rule" "(" <name> "," <rule_selector> ("," <rule_selector>)* ")" "{" <any_token>* "}"
<rule_selector>      ::= <typename> | "*:" <typename> | "?" <mixin_target> | "*[]" | "*"
<field_code>         ::= "$code" "(" <name> "," <expression> ")"
<mixin_doc>          ::= "$doc" "(" <string> ")"
<mixin_logic>        ::= "$let" <name> "=" <expression> ";"
                       | "$const" <name> "=" <expression> ";"
                       | ("$if" | "$when") <expression> "{" <any_token>* "}"
                       | "$else" ("if" | "when")? <expression>? "{" <any_token>* "}"
                       | "$init" <parameters>? "{" <any_token>* "}"
                       | "$factory" <name> <parameters>? "{" <any_token>* "}"
                       | "$" <loop_kind> <loop_options>? "{" <any_token>* "}"
                       | "$" <transform> "(" <expression> ("," <expression>)* ")"
                       | <quote_call>
                       | <script_logic>
<quote>              ::= "$quote" ("(" <quote_parameters> ")")? "{" <any_token>* "}"
<quote_parameters>   ::= <quote_parameter> "," <quote_parameters> | <quote_parameter>
<quote_parameter>    ::= <name> ":" <type>
<quote_call>         ::= "$splice" "(" <name> ("," <expression>)* ")"
<script_logic>       ::= "$set" <name> "=" <expression> ";"
                       | "$for" <name> "in" <expression> "{" <any_token>* "}"
                       | "$" <name> "(" <expression> ("," <expression>)* ")"
                       | "$" <name>
                       | "$(" <expression> ")"
<loop_kind>          ::= "fields" | "properties" | "methods" | "parameters" | "constructors"
                       | "indexers" | "attributes" | "constants"
<loop_options>       ::= "(" (<string> | <loop_option> ("," <loop_option>)*) ")"
<loop_option>        ::= ("where" | "order" | "descending" | "separator") ":" <expression>

<placeholder>        ::= "$field" | "$property" | "$name" | "$type" | "$memberType" | "$kind" | "$index"
                       | "$count" | "$first" | "$last" | "$isStatic" | "$isReadOnly" | "$isMutable" | "$attributes"
                       | "$attributeText" | "$arguments" | "$value" | "$elementType"
                       | "$" <name> ("|" <transform> ("(" <arguments> ")")?)?
```

## Chapter the-basics/control_flow_conditional.md

```ebnf
<if_statement> ::= "if" <condition> "{" <trueBody> "}" ("else" "{" <falseBody> "}")?
```

## Chapter the-basics/control_flow_loops.md

```ebnf
<while_loop> ::= "while" <condition> "{" <body> "}"
```

## Chapter the-basics/control_flow_loops.md

```ebnf
<do-while> ::= "do" <statements> "while" <condition> ";"
```

## Chapter the-basics/control_flow_loops.md

```ebnf
<for_loop> ::= "for" <name> (":" <type>)? "in" (<range> | <expression>) <body-statement>
```

## Chapter the-basics/control_flow_loops.md

```ebnf
<label> ::= <name> ":"
<labeled_loop> ::= <label> "while" <condition> "{" <body> "}"
<jump> ::= ("break" | "continue") [<name>] ";"
```

## Chapter the-basics/data/enums.md

```ebnf
<enum_value> ::= <number>
<enum_member> ::= <name> ("=" <enum_value>)?
<enum_declaration> ::= <modifiers> "enum" <name> "{" (<enum_member> ("," <enum_member>)* ","?)? "}"
```

## Chapter the-basics/data/ranges.md

```ebnf
<type_alias> ::= "using" <identifier> "as" <identifier> ";"
```

## Chapter the-basics/data/structs.md

```ebnf
<struct_value> ::= "let" <name> ":" <typename> ";"
<struct_declaration> ::= <modifier>? "struct" <name> (<primary_constructor>)? (("{" <struct_value>* "}") | ";")
```

## Chapter the-basics/data/unit-types.md

```ebnf
<unit_def> ::= "unit" <name> "of" <primitiveType> ";"
```

## Chapter the-basics/delegates-and-lambdas.md

```ebnf
<delegateDecl> .= <modifiers> "delegate" <signature> ";"
```

## Chapter the-basics/functions.md

```ebnf
<parameter> ::= "out"? <name> ":" <typename> ("=" <expression>)?
<params_parameter> ::= "..." (<name> ":" <typename> | <typename>)
<parameter_list> ::= <parameter> ("," <parameter>)* ("," <params_parameter>)? | <params_parameter>
<type_parameter> ::= <name> ("=" <typename>)?
<type_parameters> ::= "<" <type_parameter> ("," <type_parameter>)* ">"
<type_constraint> ::= <name> ":" <typename>
<function_definition> ::= <modifier>* "func" <name> <type_parameters>? "(" <parameter_list>? ")"
                          ("->" <typename>)? ("where" <type_constraint> ("," <type_constraint>)*)?
                          ("{" <body> "}" | "=>" <expression> ";")
```

## Chapter the-basics/iterators.md

```ebnf
<yield_statement> ::= "yield" ("return" <expression> | "break") ";"
```

## Chapter the-basics/type-tags.md

```ebnf
<tag_declaration> ::= "tag" <name> <type_parameters>? "(" <name> ":" <typename> ")" "where" <expression> ";"
```

## Chapter the-basics/variables/arrays.md

```ebnf
<array_type> ::= <typename> "[" ","* "]"
<array_entry> ::= <expression> | ".." <expression>
<expression_list> ::= <array_entry> "," <expression_list> | <array_entry>
<array_expression> ::= "[" (<expression_list>)? "]"
```

## Chapter the-basics/variables/README.md

```ebnf
<name> ::= [a-zA-Z_][a-zA-Z0-9_]*
<expression> ::= <literal> | ...
<variable_declaration> ::= "let" "mut"? <name> (":" <typename>)? = <expression> ";"
<destructuring_declaration> ::= "let" "mut"? "(" <name> ("," <name>)+ ")" "=" <expression> ";"
```

## Chapter the-basics/variables/README.md

```ebnf
<assignment> ::= <name> "=" <expression> ";"
```
