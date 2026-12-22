const validateCreateThread = (body) => {
    const { title, content } = body || {};

    if (!title || !content) return 'Title and content are required';
    if (typeof title !== 'string' || title.trim().length === 0) {
        return 'Title must be a non-empty string';
    }
    if (title.length > 255) return 'Title must be 255 characters or less';
    if (typeof content !== 'string' || content.trim().length === 0) {
        return 'Content must be a non-empty string';
    }
    return null;
};

const validateUpdateThread = (body) => {
    const { title, content } = body || {};

    if (title === undefined && content === undefined) {
        return 'Provide at least one field to update (title or content)';
    }
    if (title !== undefined && (typeof title !== 'string' || title.trim().length === 0)) {
        return 'Title must be a non-empty string';
    }
    if (content !== undefined && (typeof content !== 'string' || content.trim().length === 0)) {
        return 'Content must be a non-empty string';
    }
    return null;
};

module.exports = { validateCreateThread, validateUpdateThread };