const swaggerUi = require('swagger-ui-express');

const swaggerDocument = {
    openapi: '3.0.0',
    info: {
        title: 'Q&A Forum API',
        version: '1.0.0',
        description:
            'RESTful API for a Simple Q&A Forum. Supports JWT authentication and ' +
            'CRUD for discussion threads with ownership-based authorization ' +
            '(users can only update/delete their own threads).',
    },
    servers: [{ url: 'http://localhost:3000', description: 'Local development server' }],
    tags: [
        { name: 'Auth', description: 'Registration & login' },
        { name: 'Users', description: 'User profiles' },
        { name: 'Threads', description: 'Discussion threads (CRUD)' },
    ],
    components: {
        securitySchemes: {
            bearerAuth: {
                type: 'http',
                scheme: 'bearer',
                bearerFormat: 'JWT',
                description: 'Paste the JWT token returned by POST /api/auth/login',
            },
        },
        schemas: {
            RegisterRequest: {
                type: 'object',
                required: ['username', 'email', 'password'],
                properties: {
                    username: { type: 'string', minLength: 3, example: 'johndoe' },
                    email: { type: 'string', example: 'johndoe@example.com' },
                    password: { type: 'string', minLength: 6, example: 'secret123' },
                },
            },
            LoginRequest: {
                type: 'object',
                required: ['email', 'password'],
                properties: {
                    email: { type: 'string', example: 'johndoe@example.com' },
                    password: { type: 'string', example: 'secret123' },
                },
            },
            ThreadRequest: {
                type: 'object',
                required: ['title', 'content'],
                properties: {
                    title: { type: 'string', example: 'How do I set up environment variables in Node.js?' },
                    content: { type: 'string', example: 'I am new to backend development and confused about how to hide my API keys.' },
                },
            },
            ThreadUpdateRequest: {
                type: 'object',
                description: 'Provide at least one field to update (title and/or content)',
                properties: {
                    title: { type: 'string', maxLength: 255, example: 'Updated: How do I use dotenv correctly?' },
                    content: { type: 'string', example: 'Edited content after clarifying the question.' },
                },
            },
            User: {
                type: 'object',
                properties: {
                    id: { type: 'string', example: 'U001' },
                    username: { type: 'string', example: 'johndoe' },
                    email: { type: 'string', example: 'johndoe@example.com' },
                    created_at: { type: 'string', example: '2026-04-20T10:00:00Z' },
                },
            },
            Thread: {
                type: 'object',
                properties: {
                    id: { type: 'string', example: 'T101' },
                    user_id: { type: 'string', example: 'U001' },
                    username: { type: 'string', example: 'johndoe' },
                    title: { type: 'string' },
                    content: { type: 'string' },
                    created_at: { type: 'string' },
                    updated_at: { type: 'string' },
                },
            },
            Error: {
                type: 'object',
                properties: {
                    error: { type: 'string', example: 'Invalid email or password' },
                },
            },
        },
    },
    paths: {
        /* ---------- AUTH ---------- */
        '/api/auth/register': {
            post: {
                tags: ['Auth'],
                summary: 'Register a new user',
                description: 'Password is hashed with bcrypt before being stored in the database.',
                requestBody: {
                    required: true,
                    content: { 'application/json': { schema: { $ref: '#/components/schemas/RegisterRequest' } } },
                },
                responses: {
                    201: { description: 'User registered successfully' },
                    400: { description: 'Missing fields, invalid email format, or email already registered', content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } } },
                    500: { description: 'Internal server error', content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } } },
                },
            },
        },
        '/api/auth/login': {
            post: {
                tags: ['Auth'],
                summary: 'Log in a user',
                description: 'Returns a JWT token used for authenticated endpoints.',
                requestBody: {
                    required: true,
                    content: { 'application/json': { schema: { $ref: '#/components/schemas/LoginRequest' } } },
                },
                responses: {
                    200: { description: 'Login successful, returns JWT token' },
                    400: { description: 'Missing email or password', content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } } },
                    401: { description: 'Invalid email or password', content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } } },
                    500: { description: 'Internal server error', content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } } },
                },
            },
        },

        /* ---------- USERS ---------- */
        '/api/users/{id}': {
            get: {
                tags: ['Users'],
                summary: "View a user's public profile",
                parameters: [
                    { in: 'path', name: 'id', required: true, description: 'User ID', schema: { type: 'string', example: 'U001' } },
                ],
                responses: {
                    200: { description: 'User profile found' },
                    404: { description: 'User not found', content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } } },
                    500: { description: 'Internal server error', content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } } },
                },
            },
        },

        /* ---------- THREADS ---------- */
        '/api/threads': {
            post: {
                tags: ['Threads'],
                summary: 'Create a new thread/question',
                security: [{ bearerAuth: [] }],
                requestBody: {
                    required: true,
                    content: { 'application/json': { schema: { $ref: '#/components/schemas/ThreadRequest' } } },
                },
                responses: {
                    201: { description: 'Thread created' },
                    400: { description: 'Title or content missing', content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } } },
                    401: { description: 'No token or invalid token', content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } } },
                    500: { description: 'Internal server error', content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } } },
                },
            },
            get: {
                tags: ['Threads'],
                summary: 'List all threads from all users',
                description: 'Public endpoint — no authentication required.',
                responses: {
                    200: { description: 'Array of all threads (with author username)' },
                    500: { description: 'Internal server error', content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } } },
                },
            },
        },
        '/api/threads/my-threads': {
            get: {
                tags: ['Threads'],
                summary: 'List threads of the logged-in user',
                security: [{ bearerAuth: [] }],
                responses: {
                    200: { description: 'Array of threads created by the current user' },
                    401: { description: 'No token or invalid token', content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } } },
                    500: { description: 'Internal server error', content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } } },
                },
            },
        },
        '/api/threads/{id}': {
            get: {
                tags: ['Threads'],
                summary: 'View details of a specific thread',
                parameters: [
                    { in: 'path', name: 'id', required: true, description: 'Thread ID', schema: { type: 'string', example: 'T101' } },
                ],
                responses: {
                    200: { description: 'Thread details' },
                    404: { description: 'Thread not found', content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } } },
                    500: { description: 'Internal server error', content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } } },
                },
            },
            put: {
                tags: ['Threads'],
                summary: 'Update a thread (creator only)',
                security: [{ bearerAuth: [] }],
                parameters: [
                    { in: 'path', name: 'id', required: true, description: 'Thread ID', schema: { type: 'string', example: 'T101' } },
                ],
                requestBody: {
                    required: true,
                    content: {
                        'application/json': {
                            schema: { $ref: '#/components/schemas/ThreadUpdateRequest' },
                        },
                    },
                },
                responses: {
                    200: { description: 'Thread updated' },
                    400: { description: 'Invalid input', content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } } },
                    401: { description: 'No token or invalid token', content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } } },
                    403: { description: 'Forbidden — not the thread creator', content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } } },
                    404: { description: 'Thread not found', content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } } },
                    500: { description: 'Internal server error', content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } } },
                },
            },
            delete: {
                tags: ['Threads'],
                summary: 'Delete a thread (creator only)',
                security: [{ bearerAuth: [] }],
                parameters: [
                    { in: 'path', name: 'id', required: true, description: 'Thread ID', schema: { type: 'string', example: 'T101' } },
                ],
                responses: {
                    200: { description: 'Thread deleted' },
                    401: { description: 'No token or invalid token', content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } } },
                    403: { description: 'Forbidden — not the thread creator', content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } } },
                    404: { description: 'Thread not found', content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } } },
                    500: { description: 'Internal server error', content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } } },
                },
            },
        },
    },
};

module.exports = { swaggerUi, swaggerDocument };