export const buildPagination = ({ page, limit, total }) => ({
    page,
    limit,
    total,
    totalPages: Math.max(1, Math.ceil(total / limit)),
});

export const toSkip = (page, limit) => (page - 1) * limit;
