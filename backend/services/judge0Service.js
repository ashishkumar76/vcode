// Judge0 CE integration (the only place that talks to Judge0).
// Credentials stay on the server; the frontend never sees tokens or keys.
//
// Changes compared with the original integration:
// * base64_encoded=true for both requests, so non-UTF-8 program output no
//   longer makes Judge0 reject the result.
// * Per-problem time and memory limits.
// * Output comparison is done by VCode (see utils/outputCompare.js) instead of
//   sending expected_output, so the comparison rule is explicit and testable.
// * Memory-limit detection and optional RapidAPI headers.

import env from "../config/env.js";

const { baseUrl, languageIds } = env.judge0;

export const DEFAULT_TIME_LIMIT_MS = 2000;
export const DEFAULT_MEMORY_LIMIT_KB = 128000;

const encode = (value) => Buffer.from(String(value ?? ""), "utf8").toString("base64");

const decode = (value) => {
    if (value === null || value === undefined) return null;
    return Buffer.from(String(value), "base64").toString("utf8");
};

const getHeaders = () => {
    const headers = { "Content-Type": "application/json", Accept: "application/json" };

    if (env.judge0.authToken) headers["X-Auth-Token"] = env.judge0.authToken;

    if (env.judge0.rapidApiKey) {
        headers["X-RapidAPI-Key"] = env.judge0.rapidApiKey;
        if (env.judge0.rapidApiHost) headers["X-RapidAPI-Host"] = env.judge0.rapidApiHost;
    }

    return headers;
};

export class Judge0Error extends Error {
    constructor(message, status) {
        super(message);
        this.name = "Judge0Error";
        this.status = status;
    }
}

const judge0Request = async (path, options = {}) => {
    let response;

    try {
        response = await fetch(`${baseUrl}${path}`, {
            ...options,
            headers: { ...getHeaders(), ...(options.headers || {}) },
            signal: AbortSignal.timeout(env.judge0.requestTimeoutMs),
        });
    } catch (error) {
        throw new Judge0Error(`Judge0 is unreachable: ${error.message}`);
    }

    const data = await response.json().catch(() => null);

    if (!response.ok) {
        throw new Judge0Error(
            data?.error || data?.message || `Judge0 request failed with status ${response.status}`,
            response.status
        );
    }

    return data;
};

export const isSupportedLanguage = (language) => Boolean(languageIds[language]);

// Create one Judge0 execution and return its token.
export const createJudge0Submission = async ({
    language,
    sourceCode,
    stdin = "",
    timeLimitMs = DEFAULT_TIME_LIMIT_MS,
    memoryLimitKb = DEFAULT_MEMORY_LIMIT_KB,
}) => {
    const languageId = languageIds[language];
    if (!languageId) throw new Judge0Error("Unsupported programming language.");

    const cpuSeconds = Math.max(0.5, timeLimitMs / 1000);

    const payload = {
        source_code: encode(sourceCode),
        language_id: languageId,
        stdin: encode(stdin),

        cpu_time_limit: cpuSeconds,
        cpu_extra_time: 0.5,
        wall_time_limit: Math.min(20, cpuSeconds * 2.5),
        memory_limit: memoryLimitKb,
        max_file_size: 1024,
        enable_network: false,
    };

    const data = await judge0Request("/submissions/?base64_encoded=true&wait=false", {
        method: "POST",
        body: JSON.stringify(payload),
    });

    if (!data?.token) throw new Judge0Error("Judge0 did not return a submission token.");

    return { token: data.token };
};

// Retrieve and decode one execution result.
export const getJudge0Submission = async (token) => {
    const params = new URLSearchParams({
        base64_encoded: "true",
        fields: "token,stdout,stderr,compile_output,message,status,time,memory",
    });

    const data = await judge0Request(`/submissions/${encodeURIComponent(token)}?${params}`, { method: "GET" });

    return {
        token: data?.token,
        status: data?.status ?? null,
        stdout: decode(data?.stdout),
        stderr: decode(data?.stderr),
        compileOutput: decode(data?.compile_output),
        message: decode(data?.message),
        time: data?.time,
        memory: data?.memory,
    };
};

// Judge0 status ids: https://ce.judge0.com/statuses
//  1 In Queue, 2 Processing, 3 Accepted, 4 Wrong Answer, 5 TLE,
//  6 Compilation Error, 7-12 Runtime Error (SIGSEGV, SIGXFSZ, SIGFPE, SIGABRT, NZEC, Other),
//  13 Internal Error, 14 Exec Format Error.
export const isJudge0Pending = (statusId) => statusId === 1 || statusId === 2;

export const mapJudge0Status = (statusId, { memoryKb, memoryLimitKb } = {}) => {
    if (isJudge0Pending(statusId)) return "RUNNING";

    switch (statusId) {
        case 3: return "ACCEPTED";
        case 4: return "WRONG_ANSWER";
        case 5: return "TIME_LIMIT_EXCEEDED";
        case 6: return "COMPILATION_ERROR";
        case 7: case 8: case 9: case 10: case 11: case 12: case 14:
            // Judge0 reports memory exhaustion as a runtime signal. Treat a
            // crash at (or within 5% of) the memory limit as MLE.
            if (memoryKb != null && memoryLimitKb && memoryKb >= memoryLimitKb * 0.95) {
                return "MEMORY_LIMIT_EXCEEDED";
            }
            return "RUNTIME_ERROR";
        case 13:
        default:
            return "INTERNAL_ERROR";
    }
};

// Convert a decoded Judge0 result into the fields we store.
export const toExecutionFields = (result, { memoryLimitKb } = {}) => {
    const runtimeMs = result.time == null ? null : Math.round(Number(result.time) * 1000);
    const memoryKb = result.memory == null ? null : Math.round(Number(result.memory));

    return {
        status: mapJudge0Status(result.status?.id, { memoryKb, memoryLimitKb }),
        stdout: result.stdout ?? null,
        stderr: result.stderr ?? (result.status?.id >= 7 ? result.message : null) ?? null,
        compileOutput: result.compileOutput ?? null,
        runtimeMs: Number.isFinite(runtimeMs) ? runtimeMs : null,
        memoryKb: Number.isFinite(memoryKb) ? memoryKb : null,
    };
};
