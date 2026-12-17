import ApiError from "../utils/ApiError.js";

const formatIssues = (issues) =>
    issues.map((issue) => ({ path: issue.path.join("."), message: issue.message }));

// validate(schema)           -> validates req.body and replaces it with parsed data
// validate(schema, "query")  -> stores parsed data in req.validatedQuery (Express 5 query is read-only)
// validate(schema, "params") -> stores parsed data in req.validatedParams
const validate = (schema, source = "body") => (req, res, next) => {
    const result = schema.safeParse(req[source] ?? {});

    if (!result.success) {
        const issues = formatIssues(result.error.issues);
        return next(ApiError.badRequest(issues[0]?.message || "Invalid request", issues));
    }

    if (source === "body") req.body = result.data;
    else if (source === "query") req.validatedQuery = result.data;
    else if (source === "params") req.validatedParams = result.data;

    next();
};

export default validate;
