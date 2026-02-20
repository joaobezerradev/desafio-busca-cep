import { Transform } from 'class-transformer';
import { IsNotEmpty, IsNumber, IsPositive, IsString, Max } from 'class-validator';

export class SearchByRadiusDto {
    @IsString()
    @IsNotEmpty({ message: 'cep is required' })
    cep: string;

    @Transform(({ value }) => (value === '' || value === undefined ? NaN : Number(value)))
    @IsNumber({ allowNaN: false }, { message: 'raioKm must be a positive number' })
    @IsPositive({ message: 'raioKm must be a positive number' })
    @Max(Number.MAX_SAFE_INTEGER)
    raioKm: number;
}
