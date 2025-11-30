"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const prisma_1 = __importDefault(require("../prisma"));
const user_1 = require("../validators/user");
const zod_1 = require("zod");
const router = (0, express_1.Router)();
router.get('/', async (req, res) => {
    const users = await prisma_1.default.user.findMany({ orderBy: { id: 'asc' } });
    res.json(users);
});
router.get('/:id', async (req, res) => {
    const parse = zod_1.z.coerce.number().safeParse(req.params.id);
    if (!parse.success)
        return res.status(400).json({ error: 'Invalid id' });
    const user = await prisma_1.default.user.findUnique({ where: { id: parse.data } });
    if (!user)
        return res.status(404).json({ error: 'User not found' });
    res.json(user);
});
router.post('/', async (req, res) => {
    const result = user_1.createUserSchema.safeParse(req.body);
    if (!result.success)
        return res.status(400).json({ error: result.error.errors });
    const { name, email } = result.data;
    try {
        const user = await prisma_1.default.user.create({ data: { name, email } });
        res.status(201).json(user);
    }
    catch (err) {
        if (err.code === 'P2002')
            return res.status(409).json({ error: 'Email already exists' });
        throw err;
    }
});
router.put('/:id', async (req, res) => {
    const idParse = zod_1.z.coerce.number().safeParse(req.params.id);
    if (!idParse.success)
        return res.status(400).json({ error: 'Invalid id' });
    const bodyParse = user_1.updateUserSchema.safeParse(req.body);
    if (!bodyParse.success)
        return res.status(400).json({ error: bodyParse.error.errors });
    try {
        const user = await prisma_1.default.user.update({ where: { id: idParse.data }, data: bodyParse.data });
        res.json(user);
    }
    catch (err) {
        if (err.code === 'P2025')
            return res.status(404).json({ error: 'User not found' });
        if (err.code === 'P2002')
            return res.status(409).json({ error: 'Email already exists' });
        throw err;
    }
});
router.delete('/:id', async (req, res) => {
    const parse = zod_1.z.coerce.number().safeParse(req.params.id);
    if (!parse.success)
        return res.status(400).json({ error: 'Invalid id' });
    try {
        await prisma_1.default.user.delete({ where: { id: parse.data } });
        res.status(204).send();
    }
    catch (err) {
        if (err.code === 'P2025')
            return res.status(404).json({ error: 'User not found' });
        throw err;
    }
});
exports.default = router;
