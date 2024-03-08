import { STAFF_ROLE } from '@/config/constants'
import { AppError } from '@/config/appError'
import { NextFunction, Request, Response } from 'express'
import { ICreateUser, ICreateStaff } from '@/schema/user.schema'
import prisma from '@/libs/prisma'
import { resultTemplate } from '@/utils/result-template'

export const createUser = async (req: Request, res: Response, next: NextFunction) => {
    const { name, email, password, phone_number }: ICreateUser = req.body

    try {
        const existingEmail = await prisma.user.findFirst({
            where: {
                email: email
            }
        });
        if (existingEmail) {
            throw new AppError('BAD_REQUEST', 'PHONENUMBER_EXISTED')
        }
        const existingPhoneNumber = await prisma.user.findFirst({
            where: {
                phone_number: phone_number
            }
        });
        if (existingPhoneNumber) {
            throw new AppError('BAD_REQUEST', 'EMAIL_EXISTED')
        }
        await prisma.user.create({
            data: {
                name: name || null,
                email: email,
                password: password,
                phone_number: phone_number
            }
        })

        return res.status(200).json(resultTemplate('SUCCESS', 'SUCCESS'))
    } catch (error: any) {
        next(error)
    }
}

export const createStaff = async (req: Request, res: Response, next: NextFunction) => {
    const { name, email, password, phone_number, role }: ICreateStaff = req.body
    if (req.admin?.role != 'admin') {
        throw new AppError('BAD_REQUEST', 'NOT_ADMIN_ACCOUNT')
    }
    try {
        if (role && STAFF_ROLE.includes(role) === false) {
            throw new AppError('BAD_REQUEST', 'INVALID_STAFF_ROLE')
        }
        const existingEmail = await prisma.staff.findFirst({
            where: {
                email: email
            }
        });
        if (existingEmail) {
            throw new AppError('BAD_REQUEST', 'EMAIL_EXISTED')
        }
        const existingPhoneNumber = await prisma.staff.findFirst({
            where: {
                phone_number: phone_number
            }
        });
        if (existingPhoneNumber) {
            throw new AppError('BAD_REQUEST', 'PHONENUMBER_EXISTED')
        }
        await prisma.staff.create({
            data: {
                name: name,
                email: email,
                password: password,
                phone_number: phone_number,
                role: role
            }
        })
        return res.status(200).json(resultTemplate('SUCCESS', 'SUCCESS'))
    } catch (error: any) {
        next(error)
    }
}
