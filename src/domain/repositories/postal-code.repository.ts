export namespace PostalCodeRepository {
    export type Coordinates = {
        latitude: number;
        longitude: number;
    };
    export type SearchByRadiusParams = {
        originPostalCode: string;
        radiusKm: number;
    };
    export type GetByPostalCodeParams = {
        postalCode: string;
    };
}
export interface IPostalCodeRepository {
    findWithinRadius(params: PostalCodeRepository.SearchByRadiusParams): Promise<string[]>;
    exists(params: PostalCodeRepository.GetByPostalCodeParams): Promise<boolean>;
    getCoordinates(params: PostalCodeRepository.GetByPostalCodeParams): Promise<PostalCodeRepository.Coordinates | null>;
}
