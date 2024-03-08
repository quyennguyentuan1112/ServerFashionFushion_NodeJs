import { STAFF_ROLE } from '@/config/constants'
import { AppError } from '@/config/appError'
import { NextFunction, Request, Response } from 'express'
import * as userSchema from '@/schema/user.schema'
// import { ICreateUser, ICreateStaff, IUserLogin, IStaffLogin, ICreateRecipientInformation, IUpdateRecipientInformation, IRemoveRecipientInformation } from '@/schema/user.schema'
import prisma from '@/libs/prisma'
import { resultTemplate } from '@/utils/result-template'
import { createJSONToken } from '@/utils/jwt'
import { Boolean } from '@sinclair/typebox'

export const createUser = async (req: Request, res: Response, next: NextFunction) => {
    const { name, email, password, phone_number }: userSchema.ICreateUser = req.body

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
    const { name, email, password, phone_number, role }: userSchema.ICreateStaff = req.body
    if (req.admin?.role != 'admin') {
        throw new AppError('BAD_REQUEST', 'UNAUTHORIZED')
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

export const userLogin = async (req: Request, res: Response, next: NextFunction) => {
    const userLoginInfo: userSchema.IUserLogin = req.body
    try {
        const user = await prisma.user.findUnique({
            where: {
                email: userLoginInfo.email,
                password: userLoginInfo.password,
            },
        });
        if (!user) {
            throw new AppError('NOT_FOUND', 'ACCOUNT_NOT_FOUND')
        }
        const token = createJSONToken(user.id);
        return res.status(200).json(resultTemplate('SUCCESS', 'SUCCESS', {token : token}))
    } catch (error: any) {
        next(error)
    }
}

export const staffLogin = async (req: Request, res: Response, next: NextFunction) => {
    const staffLoginInfo: userSchema.IStaffLogin = req.body
    try {
        const staff = await prisma.staff.findUnique({
            where: {
                email: staffLoginInfo.email,
                password: staffLoginInfo.password,
            },
        });
        if (!staff) {
            throw new AppError('NOT_FOUND', 'ACCOUNT_NOT_FOUND')
        }
        const token = createJSONToken(staff.id);
        return res.status(200).json(resultTemplate('SUCCESS', 'SUCCESS', {token : token}))
    } catch (error: any) {
        next(error)
    }
}

export const createRecipientInformation = async (req: Request, res: Response, next: NextFunction) => {
    const recipientInfo : userSchema.ICreateRecipientInformation = req.body;
    const user = req.user;
    try {
        const recipientExist = await prisma.recipient_information.findFirst({
            where: {
                user_id: user?.id
            }
        })
        const defaultRecipient: boolean = recipientExist ? false : true
        const result = await prisma.recipient_information.create({
            data: {
                name: recipientInfo.name,
                phone_number: recipientInfo.phone_number,
                address: recipientInfo.address,
                user_id: user?.id,
                default_recipient: defaultRecipient
            }
        })
        return res.status(200).json(resultTemplate('SUCCESS', 'SUCCESS', result))
    } catch (error: any) {
        next(error)
    }
}

export const updateRecipientInformation = async (req: Request, res: Response, next: NextFunction) => {
    const newInfomation : userSchema.IUpdateRecipientInformation = req.body;
    const user = req.user;
    try {
        const recipientInfo = await prisma.recipient_information.findFirst({
            where: {
                user_id: user?.id,
                id: newInfomation.id,
            }
        })
        if (!recipientInfo) {
            throw new AppError('BAD_REQUEST', 'THIS_IS_NOT_YOURS')
        }
        // if (newInfomation.default_recipient && user) {
        //     await prisma.recipient_information.update({
        //         where: {
        //             user_id: user?.id,
        //         },
        //         data: {
        //             default_recipient: false
        //         }
        //     })
        // }
        const result = await prisma.recipient_information.update({
            where: {
                id: newInfomation.id
            },
            data: {
                name: recipientInfo.name,
                phone_number: recipientInfo.phone_number,
                address: recipientInfo.address,
                default_recipient: recipientInfo.default_recipient,
            }
        })
        return res.status(200).json(resultTemplate('SUCCESS', 'SUCCESS', result))
    } catch (error: any) {
        next(error)
    }
}

export const removeRecipientInformation  = async (req: Request, res: Response, next: NextFunction) => {
    const {id}  = req.query as userSchema.IRemoveRecipientInformation;
    const user = req.user;
    try {
        const recipientInfo = await prisma.recipient_information.findFirst({
            where: {
                user_id: user?.id,
                id: parseInt(id),
            }
        })
        if (!recipientInfo) {
            throw new AppError('BAD_REQUEST', 'THIS_IS_NOT_YOURS')
        }
        await prisma.recipient_information.delete({
            where: {
                id: parseInt(id)
            }
        })
        return res.status(200).json(resultTemplate('SUCCESS', 'SUCCESS'))
    } catch (error: any) {
        next(error)
    }
}
