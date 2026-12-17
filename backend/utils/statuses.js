export const PENDING_STATUSES = ["SUBMITTED", "RUNNING"];

export const isPending = (status) => PENDING_STATUSES.includes(status);

export const SUPPORTED_LANGUAGES = ["cpp", "java", "python", "javascript"];

export const DIFFICULTIES = ["Easy", "Medium", "Hard"];
