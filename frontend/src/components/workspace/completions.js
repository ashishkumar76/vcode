// Autocomplete for the four judge languages: keywords, common library names, member
// names after ".", snippets, and identifiers already used in your code.
// Registered once when the editor bundle loads.

const LANGS = {
    cpp: {
        keywords: [
            "auto", "bool", "break", "case", "char", "class", "const", "constexpr", "continue", "default", "delete", "do",
            "double", "else", "enum", "false", "float", "for", "if", "inline", "int", "long", "namespace", "new", "nullptr",
            "private", "protected", "public", "return", "short", "signed", "sizeof", "static", "struct", "switch", "template",
            "this", "true", "typedef", "typename", "unsigned", "using", "void", "while",
        ],
        types: [
            "string", "vector", "array", "pair", "tuple", "map", "multimap", "set", "multiset", "unordered_map", "unordered_set",
            "queue", "priority_queue", "stack", "deque", "list", "bitset", "size_t", "int64_t", "uint64_t",
        ],
        functions: [
            "cin", "cout", "cerr", "endl", "getline", "sort", "stable_sort", "reverse", "max", "min", "max_element",
            "min_element", "swap", "accumulate", "lower_bound", "upper_bound", "binary_search", "find", "count", "fill",
            "iota", "unique", "next_permutation", "make_pair", "to_string", "stoi", "stoll", "abs", "gcd", "lcm", "pow",
            "sqrt", "memset", "greater", "less", "INT_MAX", "INT_MIN", "LLONG_MAX", "LLONG_MIN", "std",
        ],
        members: [
            "push_back", "emplace_back", "pop_back", "push", "emplace", "pop", "top", "front", "back", "size", "empty",
            "clear", "begin", "end", "rbegin", "rend", "insert", "erase", "find", "count", "resize", "reserve", "assign",
            "substr", "length", "append", "first", "second", "at", "data", "c_str", "push_front", "pop_front",
        ],
        snippets: [
            ["main", "int main() { ... } with fast I/O", "#include <bits/stdc++.h>\nusing namespace std;\n\nint main() {\n\tios::sync_with_stdio(false);\n\tcin.tie(nullptr);\n\n\t$0\n\n\treturn 0;\n}"],
            ["fori", "for loop with an index", "for (int ${1:i} = 0; ${1:i} < ${2:n}; ${1:i}++) {\n\t$0\n}"],
            ["forr", "range-based for loop", "for (auto& ${1:x} : ${2:v}) {\n\t$0\n}"],
            ["while", "while loop", "while (${1:condition}) {\n\t$0\n}"],
            ["if", "if statement", "if (${1:condition}) {\n\t$0\n}"],
            ["readvec", "read n, then n integers", "int ${1:n};\ncin >> ${1:n};\nvector<int> ${2:a}(${1:n});\nfor (auto& x : ${2:a}) cin >> x;\n$0"],
            ["cout", "print a line", "cout << ${1:value} << \"\\n\";"],
        ],
    },
    java: {
        keywords: [
            "abstract", "boolean", "break", "byte", "case", "catch", "char", "class", "continue", "default", "do", "double",
            "else", "enum", "extends", "false", "final", "finally", "float", "for", "if", "implements", "import", "instanceof",
            "int", "interface", "long", "new", "null", "private", "protected", "public", "return", "short", "static", "super",
            "switch", "this", "throw", "throws", "true", "try", "var", "void", "while",
        ],
        types: [
            "String", "Integer", "Long", "Double", "Boolean", "Character", "Object", "Math", "System", "Scanner",
            "BufferedReader", "InputStreamReader", "StringTokenizer", "StringBuilder", "List", "ArrayList", "LinkedList",
            "Map", "HashMap", "TreeMap", "Set", "HashSet", "TreeSet", "Deque", "ArrayDeque", "Queue", "PriorityQueue",
            "Arrays", "Collections", "Comparator", "IOException",
        ],
        functions: [],
        members: [
            "println", "print", "printf", "nextInt", "nextLong", "next", "nextLine", "hasNext", "readLine", "split", "trim",
            "parseInt", "parseLong", "valueOf", "add", "addAll", "get", "set", "put", "getOrDefault", "containsKey",
            "contains", "remove", "size", "isEmpty", "clear", "length", "charAt", "substring", "toCharArray", "equals",
            "append", "toString", "sort", "fill", "asList", "max", "min", "abs", "offer", "poll", "peek", "push", "pop",
            "keySet", "values", "entrySet", "stream", "out", "in",
        ],
        snippets: [
            ["main", "public class Main with a Scanner", "import java.util.*;\n\npublic class Main {\n\tpublic static void main(String[] args) {\n\t\tScanner sc = new Scanner(System.in);\n\t\t$0\n\t}\n}"],
            ["psvm", "public static void main", "public static void main(String[] args) {\n\t$0\n}"],
            ["sout", "System.out.println", "System.out.println(${1});"],
            ["fori", "for loop with an index", "for (int ${1:i} = 0; ${1:i} < ${2:n}; ${1:i}++) {\n\t$0\n}"],
            ["foreach", "enhanced for loop", "for (${1:int} ${2:x} : ${3:items}) {\n\t$0\n}"],
            ["readarr", "read n, then n integers", "int ${1:n} = sc.nextInt();\nint[] ${2:a} = new int[${1:n}];\nfor (int i = 0; i < ${1:n}; i++) ${2:a}[i] = sc.nextInt();\n$0"],
        ],
    },
    python: {
        keywords: [
            "False", "None", "True", "and", "as", "assert", "break", "class", "continue", "def", "del", "elif", "else",
            "except", "finally", "for", "from", "global", "if", "import", "in", "is", "lambda", "nonlocal", "not", "or",
            "pass", "raise", "return", "try", "while", "with", "yield",
        ],
        types: ["int", "str", "float", "bool", "list", "dict", "set", "tuple", "deque", "defaultdict", "Counter", "heapq", "bisect", "math", "sys", "collections"],
        functions: [
            "print", "input", "len", "range", "enumerate", "zip", "map", "filter", "sorted", "reversed", "min", "max", "sum",
            "abs", "any", "all", "ord", "chr", "divmod", "pow", "isinstance", "open",
        ],
        members: [
            "append", "extend", "insert", "pop", "remove", "sort", "reverse", "index", "count", "copy", "clear", "keys",
            "values", "items", "get", "setdefault", "update", "add", "discard", "split", "strip", "join", "replace",
            "startswith", "endswith", "lower", "upper", "isdigit", "appendleft", "popleft", "heappush", "heappop",
            "heapify", "bisect_left", "bisect_right", "stdin", "read", "readline", "readlines", "sqrt", "inf", "gcd",
        ],
        snippets: [
            ["main", "main() reading all of stdin", "import sys\n\n\ndef main():\n\tdata = sys.stdin.read().split()\n\t$0\n\n\nif __name__ == \"__main__\":\n\tmain()"],
            ["def", "function", "def ${1:name}(${2}):\n\t$0"],
            ["fori", "for i in range(n)", "for ${1:i} in range(${2:n}):\n\t$0"],
            ["readints", "read a line of integers", "${1:nums} = list(map(int, input().split()))"],
            ["ifmain", "if __name__ == \"__main__\"", "if __name__ == \"__main__\":\n\t${1:main()}"],
        ],
    },
    javascript: {
        keywords: [
            "async", "await", "break", "case", "catch", "class", "const", "continue", "default", "delete", "do", "else",
            "export", "false", "finally", "for", "function", "if", "import", "in", "instanceof", "let", "new", "null", "of",
            "return", "switch", "this", "throw", "true", "try", "typeof", "undefined", "var", "while",
        ],
        types: ["Array", "Map", "Set", "Object", "String", "Number", "Math", "JSON", "BigInt", "Infinity", "console", "require", "process"],
        functions: ["parseInt", "parseFloat", "isNaN"],
        members: [
            "log", "push", "pop", "shift", "unshift", "slice", "splice", "map", "filter", "reduce", "forEach", "find",
            "findIndex", "includes", "indexOf", "join", "sort", "reverse", "concat", "fill", "length", "split", "trim",
            "keys", "values", "entries", "has", "get", "set", "add", "delete", "size", "max", "min", "abs", "floor",
            "ceil", "round", "from", "readFileSync", "toString", "padStart", "charCodeAt", "fromCharCode",
        ],
        snippets: [
            ["readinput", "read all of stdin as lines", "const lines = require(\"fs\").readFileSync(0, \"utf8\").split(\"\\n\");\n$0"],
            ["readnums", "read all numbers from stdin", "const nums = require(\"fs\").readFileSync(0, \"utf8\").trim().split(/\\s+/).map(Number);\n$0"],
            ["fori", "for loop with an index", "for (let ${1:i} = 0; ${1:i} < ${2:n}; ${1:i}++) {\n\t$0\n}"],
            ["forof", "for...of loop", "for (const ${1:x} of ${2:items}) {\n\t$0\n}"],
            ["log", "console.log", "console.log(${1});"],
            ["fn", "function", "function ${1:name}(${2}) {\n\t$0\n}"],
        ],
    },
};

const IDENT = /[A-Za-z_][A-Za-z0-9_]*/g;

export function registerCompletions(monaco) {
    const { CompletionItemKind: K, CompletionItemInsertTextRule } = monaco.languages;

    Object.entries(LANGS).forEach(([language, spec]) => {
        const known = new Set([...spec.keywords, ...spec.types, ...spec.functions, ...spec.members]);

        monaco.languages.registerCompletionItemProvider(language, {
            triggerCharacters: ["."],
            provideCompletionItems(model, position) {
                const word = model.getWordUntilPosition(position);
                const range = {
                    startLineNumber: position.lineNumber,
                    endLineNumber: position.lineNumber,
                    startColumn: word.startColumn,
                    endColumn: word.endColumn,
                };
                const before = model.getLineContent(position.lineNumber).slice(0, word.startColumn - 1);
                const item = (label, kind, extra = {}) => ({ label, kind, insertText: label, range, ...extra });

                // After "obj." only member names make sense.
                if (/\.\s*$/.test(before)) {
                    return { suggestions: spec.members.map((m) => item(m, K.Method, { sortText: `1${m}` })) };
                }

                // Identifiers you already wrote (variables, functions), excluding the word being typed.
                const docWords = new Set();
                const text = model.getValue();
                for (const match of text.matchAll(IDENT)) {
                    const w = match[0];
                    if (w.length > 1 && w !== word.word && !known.has(w)) docWords.add(w);
                    if (docWords.size > 400) break;
                }

                return {
                    suggestions: [
                        ...[...docWords].map((w) => item(w, K.Variable, { sortText: `0${w}` })),
                        ...spec.snippets.map(([label, detail, body]) =>
                            item(label, K.Snippet, {
                                insertText: body,
                                insertTextRules: CompletionItemInsertTextRule.InsertAsSnippet,
                                detail,
                                documentation: body.replace(/\$\{\d+:?([^}]*)\}|\$\d/g, "$1"),
                                sortText: `2${label}`,
                            })
                        ),
                        ...spec.keywords.map((k) => item(k, K.Keyword, { sortText: `3${k}` })),
                        ...spec.types.map((t) => item(t, K.Class, { sortText: `3${t}` })),
                        ...spec.functions.map((f) => item(f, K.Function, { sortText: `3${f}` })),
                    ],
                };
            },
        });
    });
}
