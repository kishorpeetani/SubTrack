export const validateBody = (requiredFields = []) => (req, res, next) => {
    const missing = requiredFields.filter((field) => !(field in req.body));

    if (missing.length) {
        return res.status(400).json({
            success: false,
            message: `Missing required fields: ${missing.join(', ')}`,
        });
    }

    next();
};

export const validateParams = (validators = {}) => (req, res, next) => {
    const errors = [];

    Object.entries(validators).forEach(([key, validator]) => {
        const value = req.params[key];
        if (!validator(value)) {
            errors.push(key);
        }
    });

    if (errors.length) {
        return res.status(400).json({
            success: false,
            message: `Invalid route params: ${errors.join(', ')}`,
        });
    }

    next();
};
