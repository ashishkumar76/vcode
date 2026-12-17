// Starter templates. All VCode problems read stdin and write stdout.
// Java must use a public class named Main (a Judge0 requirement).
export const STARTER_CODE = {
    cpp: `#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    // Read input from stdin and print the answer to stdout.

    return 0;
}
`,
    java: `import java.util.*;
import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));

        // Read input from stdin and print the answer to stdout.
    }
}
`,
    python: `import sys


def main():
    data = sys.stdin.read().split()
    # Read input from stdin and print the answer to stdout.


if __name__ == "__main__":
    main()
`,
    javascript: `const input = require("fs").readFileSync(0, "utf8");
const lines = input.split("\\n");

// Read input from stdin and print the answer to stdout.
`,
};
