import { Router } from 'express'
import prisma from '../prisma'
import { createUserSchema, updateUserSchema } from '../validators/user'
import { z } from 'zod'

const router = Router()

router.get('/', async (req, res) => {
  const users = await prisma.user.findMany({ orderBy: { id: 'asc' } })
  res.json(users)
})

router.get('/:id', async (req, res) => {
  const parse = z.coerce.number().safeParse(req.params.id)
  if (!parse.success) return res.status(400).json({ error: 'Invalid id' })
  const user = await prisma.user.findUnique({ where: { id: parse.data } })
  if (!user) return res.status(404).json({ error: 'User not found' })
  res.json(user)
})

router.post('/', async (req, res) => {
  const result = createUserSchema.safeParse(req.body)
  if (!result.success) return res.status(400).json({ error: result.error.errors })
  const { name, email } = result.data
  try {
    const user = await prisma.user.create({ data: { name, email } })
    res.status(201).json(user)
  } catch (err: any) {
    if (err.code === 'P2002') return res.status(409).json({ error: 'Email already exists' })
    throw err
  }
})

router.put('/:id', async (req, res) => {
  const idParse = z.coerce.number().safeParse(req.params.id)
  if (!idParse.success) return res.status(400).json({ error: 'Invalid id' })
  const bodyParse = updateUserSchema.safeParse(req.body)
  if (!bodyParse.success) return res.status(400).json({ error: bodyParse.error.errors })
  try {
    const user = await prisma.user.update({ where: { id: idParse.data }, data: bodyParse.data })
    res.json(user)
  } catch (err: any) {
    if (err.code === 'P2025') return res.status(404).json({ error: 'User not found' })
    if (err.code === 'P2002') return res.status(409).json({ error: 'Email already exists' })
    throw err
  }
})

router.delete('/:id', async (req, res) => {
  const parse = z.coerce.number().safeParse(req.params.id)
  if (!parse.success) return res.status(400).json({ error: 'Invalid id' })
  try {
    await prisma.user.delete({ where: { id: parse.data } })
    res.status(204).send()
  } catch (err: any) {
    if (err.code === 'P2025') return res.status(404).json({ error: 'User not found' })
    throw err
  }
})

export default router
