import {
    ExceptionFilter,
    Catch,
    ArgumentsHost,
    HttpStatus,
} from '@nestjs/common';
import { Response } from 'express';
import {
    DomainError,
    InvalidPostalCodeError,
    InvalidRadiusError,
    OriginNotFoundError,
} from '../../domain/errors';

const ERROR_STATUS_MAP: Record<string, HttpStatus> = {
    [new InvalidPostalCodeError().code]: HttpStatus.BAD_REQUEST,
    [new InvalidRadiusError().code]: HttpStatus.BAD_REQUEST,
    [new OriginNotFoundError().code]: HttpStatus.NOT_FOUND,
};

@Catch(DomainError)
export class DomainExceptionFilter implements ExceptionFilter {
    catch(exception: DomainError, host: ArgumentsHost) {
        const response = host.switchToHttp().getResponse<Response>();
        const status = ERROR_STATUS_MAP[exception.code] ?? HttpStatus.INTERNAL_SERVER_ERROR;
        response.status(status).json({
            code: exception.code,
            message: exception.message,
        });
    }
}
