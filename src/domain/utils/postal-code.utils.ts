export function normalizePostalCode(raw: string): string {
    const digits = raw.replace(/\D/g, '');
    if (digits.length !== 8) return '';
    return `${digits.slice(0, 5)}-${digits.slice(5)}`;
}
