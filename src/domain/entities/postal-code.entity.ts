export interface PostalCodeLocation {
    postalCode: string;
    latitude: number;
    longitude: number;
    street?: string;
    neighborhood?: string;
    city?: string;
    state?: string;
}
