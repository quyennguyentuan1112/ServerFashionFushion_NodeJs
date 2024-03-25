import { AppError } from '@/config/appError'
import { STAFF_ROLE } from '@/config/constants'
import prisma from '@/libs/prisma'
import { IDeleteUser, IGetStaffDetail } from '@/schema/staff.schema'
import { ICreateStaff, IStaffLogin } from '@/schema/staff.schema'
import { createJSONToken } from '@/utils/jwt'
import { resultTemplate } from '@/utils/result-template'
import { compare, hash } from 'bcryptjs'
import { NextFunction, Request, Response } from 'express'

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
    return res.status(200).json(resultTemplate('SUCCESS', 'SUCCESS', { token: token, staff }))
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


export const deleteUser = async (req: Request, res: Response, next: NextFunction) => {
  const {user_id} = req.query as IDeleteUser
  try {
    const user = await prisma.user.findFirst({
      where: {
        id: parseInt(user_id)
      }
    })
    if (!user) {
      throw new AppError('BAD_REQUEST', 'USER_NOT_FOUND')
    }
    await prisma.user.delete({
      where: {
        id: parseInt(user_id)
      }
    })
    return res.status(200).json(resultTemplate('SUCCESS', 'SUCCESS'))
  } catch (error: any) {
    next(error)
  }
}

export const getAllStaff = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const staffs = await prisma.staff.findMany()
    return res.status(200).json(resultTemplate('SUCCESS', 'SUCCESS', staffs))
  } catch (error: any) {
    next(error)
  }
}

export const getStaffDetail = async (req: Request, res: Response, next: NextFunction) => {
  const {staff_id} = req.query as IGetStaffDetail
  try {
    const staff = await prisma.staff.findFirst({
      where: {
        id: parseInt(staff_id)
      },
    })
    if (!staff) {
      throw new AppError("BAD_REQUEST", "STAFF_NOT_FOUND")
    }
    return res.status(200).json(resultTemplate('SUCCESS', 'SUCCESS', staff))
  } catch (error: any) {
    next(error)
  }
}
