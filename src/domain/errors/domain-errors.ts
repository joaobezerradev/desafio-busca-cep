export class DomainError extends Error {
    constructor(
        public readonly code: string,
        message: string,
    ) {
        super(message);
        this.name = 'DomainError';
    }
}

export class InvalidPostalCodeError extends DomainError {
    constructor() {
        super('INVALID_POSTAL_CODE', 'CEP inválido');
    }
}

export class InvalidRadiusError extends DomainError {
    constructor() {
        super('INVALID_RADIUS', 'raioKm inválido');
    }
}

export class OriginNotFoundError extends DomainError {
    constructor() {
        super('ORIGIN_NOT_FOUND', 'CEP inexistente na base');
    }
}
