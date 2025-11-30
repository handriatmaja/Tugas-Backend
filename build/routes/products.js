"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const prisma_1 = __importDefault(require("../prisma"));
const product_1 = require("../validators/product");
const zod_1 = require("zod");
const router = (0, express_1.Router)();
router.get('/', async (req, res) => {
    const products = await prisma_1.default.product.findMany({ orderBy: { id: 'asc' } });
    res.json(products);
});
router.get('/:id', async (req, res) => {
    const parse = zod_1.z.coerce.number().safeParse(req.params.id);
    if (!parse.success)
        return res.status(400).json({ error: 'Invalid id' });
    const product = await prisma_1.default.product.findUnique({ where: { id: parse.data } });
    if (!product)
        return res.status(404).json({ error: 'Product not found' });
    res.json(product);
});
router.post('/', async (req, res) => {
    const result = product_1.createProductSchema.safeParse(req.body);
    if (!result.success)
        return res.status(400).json({ error: result.error.errors });
    const { name, description, price } = result.data;
    const product = await prisma_1.default.product.create({ data: { name, description, price } });
    res.status(201).json(product);
});
router.put('/:id', async (req, res) => {
    const idParse = zod_1.z.coerce.number().safeParse(req.params.id);
    if (!idParse.success)
        return res.status(400).json({ error: 'Invalid id' });
    const bodyParse = product_1.updateProductSchema.safeParse(req.body);
    if (!bodyParse.success)
        return res.status(400).json({ error: bodyParse.error.errors });
    try {
        const product = await prisma_1.default.product.update({ where: { id: idParse.data }, data: bodyParse.data });
        res.json(product);
    }
    catch (err) {
        if (err.code === 'P2025')
            return res.status(404).json({ error: 'Product not found' });
        throw err;
    }
});
router.delete('/:id', async (req, res) => {
    const parse = zod_1.z.coerce.number().safeParse(req.params.id);
    if (!parse.success)
        return res.status(400).json({ error: 'Invalid id' });
    try {
        await prisma_1.default.product.delete({ where: { id: parse.data } });
        res.status(204).send();
    }
    catch (err) {
        if (err.code === 'P2025')
            return res.status(404).json({ error: 'Product not found' });
        throw err;
    }
});
exports.default = router;
