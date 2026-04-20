import { z } from 'zod'

export const userShchema = z.object({
    name: z.string().min(1, 'name is required'),
    email: z.string().email('Email must be valid'),
    password: z.string().min(6, 'password mut be atleast 6 charecters').max(8, 'password mut be atleast 6 charecters')
})