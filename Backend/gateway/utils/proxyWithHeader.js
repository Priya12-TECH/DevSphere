import proxy from "express-http-proxy";

export const proxyWithHeader = (serviceUrl) => {
    return proxy(serviceUrl, {
        proxyReqOptDecorator: (proxyReqOpts, req) => {
            if (req.user) {
                proxyReqOpts.headers["x-user-id"] = req.user?._id || req.user?.id;
            }
            return proxyReqOpts;
        },
        proxyErrorHandler: (err, res, next) => {
            return res.status(503).json({
                message: `Service at ${serviceUrl} is currently unavailable (${err.code || err.message}). Please ensure the service is running.`,
            });
        }
    });
};