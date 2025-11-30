import { Router } from 'express'
import prisma from '../prisma'
import { createProductSchema, updateProductSchema } from '../validators/product'
import { z } from 'zod'

const router = Router()

router.get('/', async (req, res) => {
  const products = await prisma.product.findMany({ orderBy: { id: 'asc' } })
  res.json(products)
})

router.get('/:id', async (req, res) => {
  const parse = z.coerce.number().safeParse(req.params.id)
  if (!parse.success) return res.status(400).json({ error: 'Invalid id' })
  const product = await prisma.product.findUnique({ where: { id: parse.data } })
  if (!product) return res.status(404).json({ error: 'Product not found' })
  res.json(product)
})

router.post('/', async (req, res) => {
  const result = createProductSchema.safeParse(req.body)
  if (!result.success) return res.status(400).json({ error: result.error.errors })
  const { name, description, price } = result.data
  const product = await prisma.product.create({ data: { name, description, price } })
  res.status(201).json(product)
})

router.put('/:id', async (req, res) => {
  const idParse = z.coerce.number().safeParse(req.params.id)
  if (!idParse.success) return res.status(400).json({ error: 'Invalid id' })
  const bodyParse = updateProductSchema.safeParse(req.body)
  if (!bodyParse.success) return res.status(400).json({ error: bodyParse.error.errors })
  try {
    const product = await prisma.product.update({ where: { id: idParse.data }, data: bodyParse.data })
    res.json(product)
  } catch (err: any) {
    if (err.code === 'P2025') return res.status(404).json({ error: 'Product not found' })
    throw err
  }
})

router.delete('/:id', async (req, res) => {
  const parse = z.coerce.number().safeParse(req.params.id)
  if (!parse.success) return res.status(400).json({ error: 'Invalid id' })
  try {
    await prisma.product.delete({ where: { id: parse.data } })
    res.status(204).send()
  } catch (err: any) {
    if (err.code === 'P2025') return res.status(404).json({ error: 'Product not found' })
    throw err
  }
})

export default router
