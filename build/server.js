"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const helmet_1 = __importDefault(require("helmet"));
const cors_1 = __importDefault(require("cors"));
const express_rate_limit_1 = __importDefault(require("express-rate-limit"));
const pino_http_1 = __importDefault(require("pino-http"));
const dotenv_1 = __importDefault(require("dotenv"));
const prisma_1 = __importDefault(require("./prisma"));
const logger_1 = __importDefault(require("./logger"));
const users_1 = __importDefault(require("./routes/users"));
const products_1 = __importDefault(require("./routes/products"));
dotenv_1.default.config();
const app = (0, express_1.default)();
// Middleware
app.use((0, helmet_1.default)());
app.use(express_1.default.json());
// CORS - only allow configured origins
const allowed = (process.env.ALLOWED_ORIGINS || '').split(',').map(s => s.trim()).filter(Boolean);
app.use((0, cors_1.default)({
    origin: (origin, cb) => {
        if (!origin)
            return cb(null, true);
        if (allowed.length === 0)
            return cb(new Error('No origins configured'));
        if (allowed.includes(origin))
            return cb(null, true);
        cb(new Error('Origin not allowed'));
    }
}));
// Logging
app.use((0, pino_http_1.default)({ logger: logger_1.default }));
// Rate limiting for API routes
const apiLimiter = (0, express_rate_limit_1.default)({
    windowMs: 15 * 60 * 1000,
    max: 100,
    standardHeaders: true,
    legacyHeaders: false
});
app.use('/api', apiLimiter);
// Routes
app.use('/api/users', users_1.default);
app.use('/api/products', products_1.default);
// health
app.get('/health', (req, res) => res.json({ ok: true }));
const port = Number(process.env.PORT || 4000);
const server = app.listen(port, () => {
    logger_1.default.info({ port }, 'Server listening');
});
// Graceful shutdown
const shutdown = async (signal) => {
    try {
        logger_1.default.info({ signal }, 'Shutdown initiated');
        server.close(async (err) => {
            if (err) {
                logger_1.default.error({ err }, 'Error closing server');
                process.exit(1);
            }
            try {
                await prisma_1.default.$disconnect();
                logger_1.default.info('Prisma disconnected');
            }
            catch (e) {
                logger_1.default.error({ e }, 'Error disconnecting Prisma');
            }
            // give logger a moment to flush
            setTimeout(() => process.exit(0), 200);
        });
    }
    catch (e) {
        logger_1.default.error({ e }, 'Shutdown failed');
        process.exit(1);
    }
};
process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
// catch unhandled rejections & exceptions
process.on('unhandledRejection', (reason) => {
    logger_1.default.error({ reason }, 'unhandledRejection');
});
process.on('uncaughtException', (err) => {
    logger_1.default.error({ err }, 'uncaughtException');
    // try to shutdown gracefully
    shutdown('uncaughtException');
});
