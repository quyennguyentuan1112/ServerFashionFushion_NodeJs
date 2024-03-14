import { STAFF_ROLE } from '@/config/constants'
import { AppError } from '@/config/appError'
import { NextFunction, Request, Response } from 'express'
import { hash, compare } from 'bcryptjs'

import {
  ICreateUser,
  ICreateStaff,
  IUserLogin,
  IStaffLogin,
  ICreateRecipientInformation,
  IUpdateRecipientInformation,
  IRemoveRecipientInformation
} from '@/schema/user.schema'
import prisma from '@/libs/prisma'
import { resultTemplate } from '@/utils/result-template'
import { createJSONToken } from '@/utils/jwt'
import { session } from '@/neo4j/configDbNeo4j'

export const createUser = async (req: Request, res: Response, next: NextFunction) => {
  const { name, email, password, phone_number }: ICreateUser = req.body

  try {
    const existingEmail = await prisma.user.findFirst({
      where: {
        email: email
      }
    })
    if (existingEmail) {
      throw new AppError('BAD_REQUEST', 'EMAIL_EXISTED')
    }
    const existingPhoneNumber = await prisma.user.findFirst({
      where: {
        phone_number: phone_number
      }
    })
    if (existingPhoneNumber) {
      throw new AppError('BAD_REQUEST', 'PHONE_NUMBER_EXISTED')
    }
    const hashedPw = await hash(password, 12)

    const newUser = await prisma.user.create({
      data: {
        name: name || null,
        email: email,
        password: hashedPw,
        phone_number: phone_number
      }
    })
    await session.run('MERGE (u:User {id: $id, email: $email})', { id: newUser.id, email: newUser.email })

    return res.status(200).json(resultTemplate('SUCCESS', 'SUCCESS', newUser))
  } catch (error: any) {
    next(error)
  }
}

export const createStaff = async (req: Request, res: Response, next: NextFunction) => {
  const { name, email, password, phone_number, role }: ICreateStaff = req.body
  try {
    if (role && STAFF_ROLE.includes(role) === false) {
      throw new AppError('BAD_REQUEST', 'INVALID_STAFF_ROLE')
    }
    const existingEmail = await prisma.staff.findFirst({
      where: {
        email: email
      }
    })
    if (existingEmail) {
      throw new AppError('BAD_REQUEST', 'EMAIL_EXISTED')
    }
    const existingPhoneNumber = await prisma.staff.findFirst({
      where: {
        phone_number: phone_number
      }
    })
    if (existingPhoneNumber) {
      throw new AppError('BAD_REQUEST', 'PHONE_NUMBER_EXISTED')
    }
    const hashedPw = await hash(password, 12)

    await prisma.staff.create({
      data: {
        name: name,
        email: email,
        password: hashedPw,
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
  const { email, password }: IUserLogin = req.body
  try {
    const user = await prisma.user.findUnique({
      where: {
        email: email
      }
    })

    if (!user) {
      throw new AppError('NOT_FOUND', 'ACCOUNT_NOT_FOUND')
    }
    const isPassword = await compare(password, user.password)

    if (!isPassword) {
      throw new AppError('BAD_REQUEST', 'INCORRECT_PASSWORD')
    }

    const token = createJSONToken(user.id)
    return res
      .status(200)
      .json(
        resultTemplate('SUCCESS', 'SUCCESS', {
          token: token,
          user: { id: user.id, name: user.name, email: user.email, phone_number: user.phone_number }
        })
      )
  } catch (error: any) {
    next(error)
  }
}

export const staffLogin = async (req: Request, res: Response, next: NextFunction) => {
  const staffLoginInfo: IStaffLogin = req.body
  try {
    const staff = await prisma.staff.findUnique({
      where: {
        email: staffLoginInfo.email
      }
    })
    if (!staff) {
      throw new AppError('NOT_FOUND', 'ACCOUNT_NOT_FOUND')
    }
    const isPassword = await compare(staffLoginInfo.password, staff.password)
    if (!isPassword) {
      throw new AppError('BAD_REQUEST', 'INCORRECT_PASSWORD')
    }
    const token = createJSONToken(staff.id)
    return res.status(200).json(resultTemplate('SUCCESS', 'SUCCESS', { token: token }))
  } catch (error: any) {
    next(error)
  }
}

export const createRecipientInformation = async (req: Request, res: Response, next: NextFunction) => {
  const recipientInfo: ICreateRecipientInformation = req.body
  const user = req.user
  try {
    if (!user) throw new AppError('BAD_REQUEST', 'UNAUTHORIZED')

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

export const getRecipientOfUser = async (req: Request, res: Response, next: NextFunction) => {
  const user = req.user
  try {
    const recipient = await prisma.recipient_information.findMany({
      where: {
        user_id: user?.id
      }
    })
    res.status(200).json(resultTemplate('SUCCESS', 'SUCCESS', recipient))
  } catch (error: any) {
    next(error)
  }
}

export const updateRecipientInformation = async (req: Request, res: Response, next: NextFunction) => {
  const newInfomation: IUpdateRecipientInformation = req.body
  const user = req.user
  try {
    const recipientInfo = await prisma.recipient_information.findFirst({
      where: {
        user_id: user?.id,
        id: newInfomation.id_recipient
      }
    })

    if (!recipientInfo) {
      throw new AppError('BAD_REQUEST', 'THIS_IS_NOT_YOURS')
    }

    if (newInfomation.default_recipient) {
      await prisma.recipient_information.updateMany({
        where: {
          user_id: user?.id,
          default_recipient: true
        },
        data: {
          default_recipient: false
        }
      })
    }
    const result = await prisma.recipient_information.update({
      where: {
        id: newInfomation.id_recipient
      },
      data: {
        name: newInfomation.name,
        phone_number: newInfomation.phone_number,
        address: newInfomation.address,
        default_recipient: newInfomation.default_recipient
      }
    })
    return res.status(200).json(resultTemplate('SUCCESS', 'SUCCESS', result))
  } catch (error: any) {
    next(error)
  }
}

export const removeRecipientInformation = async (req: Request, res: Response, next: NextFunction) => {
  const { id_recipient } = req.query as IRemoveRecipientInformation
  const user = req.user
  try {
    const recipientInfo = await prisma.recipient_information.findFirst({
      where: {
        user_id: user?.id,
        id: parseInt(id_recipient)
      }
    })
    if (!recipientInfo) {
      throw new AppError('BAD_REQUEST', 'THIS_IS_NOT_YOURS')
    }
    await prisma.recipient_information.delete({
      where: {
        id: parseInt(id_recipient)
      }
    })
    return res.status(200).json(resultTemplate('SUCCESS', 'SUCCESS'))
  } catch (error: any) {
    next(error)
  }
}
