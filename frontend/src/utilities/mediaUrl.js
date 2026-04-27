const apiBaseUrl = process.env.REACT_APP_baseURL || "";

export const getMediaUrl = (url) => {
    if (!url) return "";
    if (url.startsWith("blob:") || url.startsWith("data:") || url.startsWith("http://") || url.startsWith("https://")) {
        return url;
    }
    if (url.startsWith("/")) {
        return `${apiBaseUrl}${url}`;
    }
    return url;
};
