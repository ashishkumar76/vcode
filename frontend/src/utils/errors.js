export const getErrorMessage = (error, fallback = "Something went wrong. Please try again.") => {
    if (error?.code === "ERR_NETWORK") return "Cannot reach the VCode server. Check that the API is running and try again.";
    if (error?.code === "ECONNABORTED") return "The server took too long to respond. Please try again.";
    return error?.response?.data?.message || error?.message || fallback;
};

export const isCanceled = (error) => error?.name === "CanceledError" || error?.name === "AbortError" || error?.code === "ERR_CANCELED";
