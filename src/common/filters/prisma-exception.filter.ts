import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpStatus,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { Response } from 'express';

@Catch(Prisma.PrismaClientKnownRequestError)
export class PrismaExceptionFilter implements ExceptionFilter {
  catch(
    exception: Prisma.PrismaClientKnownRequestError,
    host: ArgumentsHost,
  ): void {
    const response = host.switchToHttp().getResponse<Response>();
    const mappedError = this.mapError(exception.code);
    response.status(mappedError.status).json({
      statusCode: mappedError.status,
      message: mappedError.message,
    });
  }

  private mapError(code: string): { status: number; message: string } {
    switch (code) {
      case 'P2002':
        return {
          status: HttpStatus.CONFLICT,
          message: 'A record with the supplied unique value already exists.',
        };
      case 'P2003':
        return {
          status: HttpStatus.BAD_REQUEST,
          message: 'A referenced record does not exist.',
        };
      case 'P2014':
      case 'P2017':
        return {
          status: HttpStatus.CONFLICT,
          message: 'The requested change conflicts with related records.',
        };
      case 'P2025':
        return {
          status: HttpStatus.NOT_FOUND,
          message: 'The requested record was not found.',
        };
      default:
        return {
          status: HttpStatus.INTERNAL_SERVER_ERROR,
          message: 'A database operation failed.',
        };
    }
  }
}
