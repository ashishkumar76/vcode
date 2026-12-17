// End-to-end API tests against a running VCode backend + Judge0.
//
//   1. Point DATABASE_URL at a disposable TEST database (this suite creates users and data).
//   2. Run migrations + seed, start the API (`npm run dev`).
//   3. API_URL=http://localhost:5000/api npm run test:integration
//
// The suite promotes one test account to ADMIN directly through Prisma.

import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import prisma from "../../lib/prisma.js";

const API = (process.env.API_URL || "http://localhost:5000/api").replace(/\/+$/, "");
const RUN_ID = Date.now().toString(36);
const JUDGE_TIMEOUT_MS = Number(process.env.JUDGE_TIMEOUT_MS || 90000);

class Client {
    constructor() { this.cookie = ""; }
    async request(method, path, body, { raw } = {}) {
        const headers = { Accept: "application/json" };
        if (this.cookie) headers.Cookie = this.cookie;
        if (body !== undefined) headers["Content-Type"] = "application/json";
        const res = await fetch(`${API}${path}`, { method, headers, body: raw ?? (body !== undefined ? JSON.stringify(body) : undefined) });
        const setCookie = res.headers.get("set-cookie");
        if (setCookie) {
            const value = setCookie.split(";")[0];
            this.cookie = value.endsWith("=") ? "" : value;
            this.lastSetCookie = setCookie;
        }
        const data = await res.json().catch(() => null);
        return { status: res.status, data };
    }
    get(p) { return this.request("GET", p); }
    post(p, b) { return this.request("POST", p, b ?? {}); }
    put(p, b) { return this.request("PUT", p, b); }
    patch(p, b) { return this.request("PATCH", p, b); }
    del(p) { return this.request("DELETE", p); }
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const pollUntilDone = async (client, path) => {
    const started = Date.now();
    for (;;) {
        const { status, data } = await client.get(path);
        assert.equal(status, 200, JSON.stringify(data));
        if (!["RUNNING", "SUBMITTED"].includes(data.submission.status)) return data.submission;
        if (Date.now() - started > JUDGE_TIMEOUT_MS) throw new Error(`Timed out polling ${path}`);
        await sleep(700);
    }
};

const TWO_SUM = {
    cpp: `#include <bits/stdc++.h>
using namespace std;

int main() {
    int n;
    cin >> n;

    vector<int> nums(n);

    for (int i = 0; i < n; i++) {
        cin >> nums[i];
    }

    int target;
    cin >> target;

    unordered_map<int, int> mp;

    for (int i = 0; i < n; i++) {
        int complement = target - nums[i];

        if (mp.find(complement) != mp.end()) {
            cout << mp[complement] << " " << i;
            return 0;
        }

        mp[nums[i]] = i;
    }

    return 0;
}`,
    java: `import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        int[] nums = new int[n];
        for (int i = 0; i < n; i++) nums[i] = sc.nextInt();
        int target = sc.nextInt();
        Map<Integer, Integer> seen = new HashMap<>();
        for (int i = 0; i < n; i++) {
            Integer j = seen.get(target - nums[i]);
            if (j != null) { System.out.println(j + " " + i); return; }
            seen.put(nums[i], i);
        }
    }
}`,
    python: `import sys

def main():
    data = sys.stdin.read().split()
    n = int(data[0])
    nums = list(map(int, data[1:1 + n]))
    target = int(data[1 + n])
    seen = {}
    for i, x in enumerate(nums):
        if target - x in seen:
            print(seen[target - x], i)
            return
        seen[x] = i

main()`,
    javascript: `const data = require("fs").readFileSync(0, "utf8").trim().split(/\\s+/).map(Number);
const n = data[0];
const nums = data.slice(1, 1 + n);
const target = data[1 + n];
const seen = new Map();
for (let i = 0; i < n; i++) {
    if (seen.has(target - nums[i])) {
        console.log(seen.get(target - nums[i]) + " " + i);
        break;
    }
    seen.set(nums[i], i);
}`,
};

const user = new Client();
const other = new Client();
const admin = new Client();
const anon = new Client();
const creds = {
    user: { name: "Test User", email: `user-${RUN_ID}@vcode.test`, password: "password123" },
    other: { name: "Other User", email: `other-${RUN_ID}@vcode.test`, password: "password123" },
    admin: { name: "Test Admin", email: `admin-${RUN_ID}@vcode.test`, password: "password123" },
};
let twoSum;
const ids = {};

before(async () => {
    const health = await anon.get("/health");
    assert.equal(health.status, 200, `API not reachable at ${API}`);
});

after(async () => {
    await prisma.$disconnect();
});

test("auth: signup ignores role, validates input, rejects duplicates", async () => {
    const res = await anon.post("/auth/signup", { ...creds.user, role: "ADMIN" });
    assert.equal(res.status, 201);
    assert.equal(res.data.user.role, "USER");
    assert.equal(res.data.user.passwordHash, undefined);

    assert.equal((await anon.post("/auth/signup", creds.user)).status, 409);
    assert.equal((await anon.post("/auth/signup", { name: "x", email: "bad", password: "short" })).status, 400);
    assert.equal((await anon.post("/auth/signup", creds.other)).status, 201);
    assert.equal((await anon.post("/auth/signup", creds.admin)).status, 201);
});

test("auth: login sets an HttpOnly cookie; wrong password is 401", async () => {
    assert.equal((await anon.post("/auth/login", { email: creds.user.email, password: "wrongpass1" })).status, 401);
    assert.equal((await anon.post("/auth/login", { email: "nobody@vcode.test", password: "whatever1" })).status, 401);

    const res = await user.post("/auth/login", { email: creds.user.email, password: creds.user.password });
    assert.equal(res.status, 200);
    assert.match(user.lastSetCookie, /HttpOnly/i);
    assert.ok(!JSON.stringify(res.data).includes("vcode_access_token"), "token must not be in the JSON body");

    assert.equal((await other.post("/auth/login", { email: creds.other.email, password: creds.other.password })).status, 200);

    const me = await user.get("/auth/me");
    assert.equal(me.status, 200);
    assert.equal(me.data.user.email, creds.user.email);
});

test("auth: protected and admin endpoints are enforced", async () => {
    assert.equal((await anon.get("/auth/me")).status, 401);
    assert.equal((await anon.get("/submissions")).status, 401);
    assert.equal((await anon.get("/profile/me")).status, 401);
    assert.equal((await user.get("/admin/dashboard")).status, 403);
    assert.equal((await user.get("/admin/users")).status, 403);
    assert.equal((await user.post("/problems", { title: "Nope", difficulty: "Easy", topic: "Array" })).status, 403);

    await prisma.user.update({ where: { email: creds.admin.email }, data: { role: "ADMIN" } });
    assert.equal((await admin.post("/auth/login", { email: creds.admin.email, password: creds.admin.password })).status, 200);
    assert.equal((await admin.get("/admin/dashboard")).status, 200);
});

test("problems: list, filters, pagination, meta and detail without hidden cases", async () => {
    const list = await anon.get("/problems?limit=5&page=1");
    assert.equal(list.status, 200);
    assert.ok(list.data.problems.length <= 5);
    assert.ok(list.data.pagination.total >= 1);

    const easy = await anon.get("/problems?difficulty=Easy&limit=100");
    assert.ok(easy.data.problems.every((p) => p.difficulty === "Easy"));

    const search = await anon.get("/problems?search=two%20sum");
    assert.ok(search.data.problems.some((p) => p.slug === "two-sum"));

    assert.equal((await anon.get("/problems?difficulty=Impossible")).status, 400);

    const meta = await anon.get("/problems/meta");
    assert.equal(meta.status, 200);
    assert.ok(Array.isArray(meta.data.meta.topics));

    const detail = await anon.get("/problems/two-sum");
    assert.equal(detail.status, 200);
    twoSum = detail.data.problem;
    assert.ok(twoSum.sampleTestCases.length >= 1);
    assert.ok(twoSum.totalTestCases >= twoSum.sampleTestCases.length);
    const hidden = await prisma.problemTestCase.findMany({ where: { problemId: twoSum.id, isHidden: true } });
    const body = JSON.stringify(detail.data);
    for (const tc of hidden) assert.equal(body.includes(JSON.stringify(tc.input).slice(1, -1)), false, "hidden input leaked");

    assert.equal((await anon.get("/problems/does-not-exist")).status, 404);
});

test("run code: custom stdin in all four languages (not counted as submissions)", async () => {
    for (const language of Object.keys(TWO_SUM)) {
        const res = await user.post("/submissions/run", {
            problemId: twoSum.id, language, sourceCode: TWO_SUM[language], stdin: "4\n2 7 11 15\n9\n",
        });
        assert.equal(res.status, 201, JSON.stringify(res.data));
        assert.equal(res.data.submission.judgeToken, undefined);
        const done = await pollUntilDone(user, `/submissions/${res.data.submission.id}/status`);
        assert.equal(done.status, "ACCEPTED", `${language}: ${done.stderr || done.compileOutput}`);
        assert.equal(done.stdout.trim(), "0 1", language);
    }
});

test("run-batch: several inputs in one request, outputs per input", async () => {
    const inputs = ["4\n2 7 11 15\n9\n", "3\n3 2 4\n6\n", "2\n3 3\n6\n"];
    const res = await user.post("/submissions/run-batch", { problemId: twoSum.id, language: "python", sourceCode: TWO_SUM.python, inputs });
    assert.equal(res.status, 201, JSON.stringify(res.data));
    assert.equal(res.data.runs.length, 3);
    const outputs = [];
    for (const run of res.data.runs) {
        assert.equal(run.judgeToken, undefined);
        const done = await pollUntilDone(user, `/submissions/${run.id}/status`);
        assert.equal(done.status, "ACCEPTED");
        outputs.push(done.stdout.trim());
    }
    assert.deepEqual(outputs, ["0 1", "1 2", "0 1"]);

    assert.equal((await user.post("/submissions/run-batch", { problemId: twoSum.id, language: "python", sourceCode: "print(1)", inputs: [] })).status, 400);
    assert.equal((await user.post("/submissions/run-batch", { problemId: twoSum.id, language: "python", sourceCode: "print(1)", inputs: Array(7).fill("1") })).status, 400);
    assert.equal((await anon.post("/submissions/run-batch", { problemId: twoSum.id, language: "python", sourceCode: "print(1)", inputs: ["1"] })).status, 401);
});

test("submit: accepted in all four languages", async () => {
    for (const language of Object.keys(TWO_SUM)) {
        const res = await user.post("/submissions/submit", { problemId: twoSum.id, language, sourceCode: TWO_SUM[language] });
        assert.equal(res.status, 201, JSON.stringify(res.data));
        const done = await pollUntilDone(user, `/submissions/${res.data.submission.id}/judge-status`);
        assert.equal(done.status, "ACCEPTED", `${language}: ${JSON.stringify(done.firstFailedTest)} ${done.compileOutput || ""}`);
        assert.equal(done.passedTestCases, done.totalTestCases);
        assert.ok(done.totalTestCases >= 1);
        ids[`accepted_${language}`] = done.id;
    }
});

test("submit: wrong answer, compilation error, runtime error, time limit", async () => {
    const cases = [
        ["python", "print('0 1')", "WRONG_ANSWER"],
        ["cpp", "int main( { return 0; }", "COMPILATION_ERROR"],
        ["python", "raise ValueError('boom')", "RUNTIME_ERROR"],
        ["javascript", "while (true) {}", "TIME_LIMIT_EXCEEDED"],
    ];

    for (const [language, sourceCode, expected] of cases) {
        const res = await user.post("/submissions/submit", { problemId: twoSum.id, language, sourceCode });
        assert.equal(res.status, 201);
        const done = await pollUntilDone(user, `/submissions/${res.data.submission.id}/judge-status`);
        assert.equal(done.status, expected, `${expected}: got ${done.status}`);
        assert.ok(done.passedTestCases < done.totalTestCases);
        for (const r of done.testCaseResults.filter((t) => t.isHidden)) {
            assert.equal(r.input, undefined);
            assert.equal(r.expectedOutput, undefined);
            assert.equal(r.stdout, undefined);
            assert.equal(r.stderr, undefined);
        }
        if (expected === "COMPILATION_ERROR") assert.ok(done.compileOutput);
        ids[`failed_${expected}`] = done.id;
    }
});

test("history and detail: only own judged submissions, IDOR blocked", async () => {
    const history = await user.get(`/submissions?problemId=${twoSum.id}&limit=50`);
    assert.equal(history.status, 200);
    assert.equal(history.data.pagination.total, 8, "4 accepted + 4 failed; runs excluded");
    assert.ok(history.data.submissions.every((s) => s.problem.slug === "two-sum"));

    const filtered = await user.get("/submissions?status=ACCEPTED");
    assert.ok(filtered.data.submissions.every((s) => s.status === "ACCEPTED"));

    const mine = await user.get(`/submissions/${ids.accepted_cpp}`);
    assert.equal(mine.status, 200);
    assert.equal(mine.data.submission.sourceCode, TWO_SUM.cpp);

    assert.equal((await other.get(`/submissions/${ids.accepted_cpp}`)).status, 404);
    assert.equal((await other.get(`/submissions/${ids.accepted_cpp}/judge-status`)).status, 404);
    assert.equal((await other.get(`/submissions/${ids.accepted_cpp}/status`)).status, 404);
    assert.equal((await user.get("/submissions/abc")).status, 400);
});

test("profile: statistics count unique solved problems", async () => {
    const res = await user.get("/profile/me");
    assert.equal(res.status, 200);
    const { stats } = res.data.profile;
    assert.equal(stats.totalSubmissions, 8);
    assert.equal(stats.acceptedSubmissions, 4);
    assert.equal(stats.solvedProblems, 1, "four accepted submissions on one problem = one solved problem");
    assert.equal(stats.solvedByDifficulty.easy, 1);
    assert.equal(stats.acceptanceRate, 50);
    assert.ok(stats.streak.current >= 1);
    assert.ok(res.data.profile.activity.length >= 1);

    const solved = await user.get("/problems?status=solved");
    assert.deepEqual(solved.data.problems.map((p) => p.slug), ["two-sum"]);
});

test("admin: user management with self and admin protection", async () => {
    const list = await admin.get(`/admin/users?search=${encodeURIComponent(creds.other.email)}`);
    assert.equal(list.status, 200);
    const otherUser = list.data.users[0];
    const adminUser = (await admin.get(`/admin/users?search=${encodeURIComponent(creds.admin.email)}`)).data.users[0];

    assert.equal((await admin.patch(`/admin/users/${adminUser.id}/status`, { isActive: false })).status, 400);
    assert.equal((await admin.patch(`/admin/users/${otherUser.id}/status`, { isActive: "no" })).status, 400);

    const off = await admin.patch(`/admin/users/${otherUser.id}/status`, { isActive: false });
    assert.equal(off.status, 200);
    assert.equal(off.data.user.isActive, false);

    assert.equal((await other.get("/auth/me")).status, 403, "existing session of a deactivated user is rejected");
    const relogin = await new Client().post("/auth/login", { email: creds.other.email, password: creds.other.password });
    assert.equal(relogin.status, 403);

    const on = await admin.patch(`/admin/users/${otherUser.id}/status`, { isActive: true });
    assert.equal(on.data.user.isActive, true);
    assert.equal((await other.post("/auth/login", { email: creds.other.email, password: creds.other.password })).status, 200);

    const dash = await admin.get("/admin/dashboard");
    assert.ok(dash.data.dashboard.overview.totalSubmissions >= 8);
    assert.ok(dash.data.dashboard.overview.totalRuns >= 4);
});

test("admin: problem and test-case management", async () => {
    const title = `Echo Number ${RUN_ID}`;
    const created = await admin.post("/problems", {
        title, difficulty: "Easy", topic: "Math", description: "Read one integer and print it back.",
        examples: [{ input: "5", output: "5" }], constraints: ["-100 <= n <= 100"], hints: "Just print it.", tags: ["Math"],
        timeLimitMs: 1000, memoryLimitKb: 64000,
    });
    assert.equal(created.status, 201, JSON.stringify(created.data));
    const problem = created.data.problem;
    assert.equal(problem.timeLimitMs, 1000);
    assert.equal((await admin.post("/problems", { title, difficulty: "Easy", topic: "Math" })).status, 409);

    const updated = await admin.put(`/problems/${problem.id}`, { title, difficulty: "Medium", topic: "Math", tags: ["Math", "IO"] });
    assert.equal(updated.data.problem.difficulty, "Medium");
    assert.equal(updated.data.problem.slug, problem.slug);

    const visible = await admin.post(`/problems/${problem.id}/test-cases`, { input: "5\n", expectedOutput: "5", isHidden: false });
    const hidden = await admin.post(`/problems/${problem.id}/test-cases`, { input: "-42\n", expectedOutput: "-42", isHidden: true });
    assert.equal(visible.status, 201);
    assert.equal(hidden.data.testCase.order, 2);
    assert.equal((await admin.post(`/problems/${problem.id}/test-cases`, { input: "1", expectedOutput: "1", order: 2 })).status, 409);

    const editedCase = await admin.put(`/problems/${problem.id}/test-cases/${visible.data.testCase.id}`, { expectedOutput: "5" });
    assert.equal(editedCase.status, 200);

    const pub = await anon.get(`/problems/${problem.slug}`);
    assert.equal(pub.data.problem.sampleTestCases.length, 1);
    assert.ok(!JSON.stringify(pub.data).includes("-42"));
    assert.equal(pub.data.problem.totalTestCases, 2);

    const tcList = await admin.get(`/problems/${problem.id}/test-cases`);
    assert.equal(tcList.data.count, 2);
    assert.equal((await user.get(`/problems/${problem.id}/test-cases`)).status, 403);

    const sub = await user.post("/submissions/submit", { problemId: problem.id, language: "python", sourceCode: "print(int(input()))" });
    const done = await pollUntilDone(user, `/submissions/${sub.data.submission.id}/judge-status`);
    assert.equal(done.status, "ACCEPTED");

    assert.equal((await admin.del(`/problems/${problem.id}/test-cases/${hidden.data.testCase.id}`)).status, 409, "used test case is protected");
    const fresh = await admin.post(`/problems/${problem.id}/test-cases`, { input: "7\n", expectedOutput: "7", isHidden: true });
    assert.equal((await admin.del(`/problems/${problem.id}/test-cases/${fresh.data.testCase.id}`)).status, 200);

    assert.equal((await admin.del(`/problems/${problem.id}`)).status, 409, "problem with judged submissions is protected");
    assert.equal((await admin.del(`/problems/${twoSum.id}`)).status, 409);

    const throwaway = await admin.post("/problems", { title: `Throwaway ${RUN_ID}`, difficulty: "Hard", topic: "Misc" });
    assert.equal((await admin.del(`/problems/${throwaway.data.problem.id}`)).status, 200);

    const one = await admin.get(`/admin/problems/${problem.id}`);
    assert.equal(one.status, 200);
    assert.equal(one.data.problem.memoryLimitKb, 64000);
    assert.equal((await user.get(`/admin/problems/${problem.id}`)).status, 403);

    const popular = await anon.get("/problems?sort=popular&limit=3");
    assert.equal(popular.status, 200);
    assert.equal(popular.data.problems.length, 3);

    const adminList = await admin.get(`/admin/problems?search=${encodeURIComponent(title)}`);
    assert.equal(adminList.data.problems[0].testCaseCount, 2);
    assert.equal(adminList.data.problems[0].hiddenTestCaseCount, 1);
});

test("discussions: create, search, reply, ownership rules", async () => {
    assert.equal((await anon.post("/discussions", { title: "Hello there", content: "Anonymous post body" })).status, 401);

    const post = await user.post("/discussions", { title: `Hash map vs sorting ${RUN_ID}`, content: "Which approach do you prefer for Two Sum and why?", problemId: twoSum.id });
    assert.equal(post.status, 201);
    const id = post.data.discussion.id;

    const list = await anon.get(`/discussions?search=${RUN_ID}`);
    assert.equal(list.data.discussions.length, 1);
    assert.equal(list.data.discussions[0].problem.slug, "two-sum");

    const byProblem = await anon.get(`/discussions?problemId=${twoSum.id}`);
    assert.ok(byProblem.data.discussions.some((d) => d.id === id));

    const reply = await other.post(`/discussions/${id}/replies`, { content: "Hash map, O(n)." });
    assert.equal(reply.status, 201);

    const detail = await anon.get(`/discussions/${id}`);
    assert.equal(detail.data.discussion.replies.length, 1);
    assert.equal(detail.data.discussion.author.email, undefined);

    assert.equal((await other.del(`/discussions/${id}`)).status, 403);
    assert.equal((await user.del(`/discussions/replies/${reply.data.reply.id}`)).status, 403);
    assert.equal((await other.del(`/discussions/replies/${reply.data.reply.id}`)).status, 200);
    assert.equal((await admin.del(`/discussions/${id}`)).status, 200);
    assert.equal((await anon.get(`/discussions/${id}`)).status, 404);
});

test("platform stats, error handling and logout", async () => {
    const stats = await anon.get("/stats");
    assert.equal(stats.status, 200);
    assert.ok(stats.data.stats.totalProblems >= 1);
    assert.equal(stats.data.stats.supportedLanguages, 4);

    assert.equal((await anon.get("/nope")).status, 404);
    const bad = await user.request("POST", "/submissions/run", undefined, { raw: "{not json" });
    assert.equal(bad.status, 400);
    assert.equal((await user.post("/submissions/run", { problemId: twoSum.id, language: "ruby", sourceCode: "puts 1" })).status, 400);
    assert.equal((await user.post("/submissions/submit", { problemId: 999999, language: "python", sourceCode: "print(1)" })).status, 404);

    assert.equal((await user.post("/auth/logout")).status, 200);
    assert.equal((await user.get("/auth/me")).status, 401);
});
