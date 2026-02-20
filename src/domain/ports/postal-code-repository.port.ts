import { PostalCodeLocation } from '../entities/postal-code.entity';

export interface SearchByRadiusParams {
  originPostalCode: string;
  radiusKm: number;
}

export interface IPostalCodeRepository {
  findWithinRadius(params: SearchByRadiusParams): Promise<string[]>;
  exists(postalCode: string): Promise<boolean>;
  getCoordinates(postalCode: string): Promise<{ lat: number; lon: number } | null>;
}
