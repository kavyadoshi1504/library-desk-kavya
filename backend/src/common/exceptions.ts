export class AppException extends Error {
    constructor(readonly status: number, readonly code: string, message: string) {
        super(message);
    }
}
export class ValidationError extends AppException {
    constructor(m: string) {
        super(422, 'VALIDATION_ERROR', m);
    }
}
export class UnauthorizedError extends AppException {
    constructor(m = 'Please sign in to continue.') {
        super(401, 'UNAUTHORIZED', m);
    }
}
export class ForbiddenError extends AppException {
    constructor(m = 'You do not have permission to perform this action.') {
        super(403, 'FORBIDDEN', m);
    }
}
export class NotFoundError extends AppException {
    constructor(m = 'We could not find what you are looking for.') {
        super(404, 'NOT_FOUND', m);
    }
}
export class ConflictError extends AppException {
    constructor(m: string) {
        super(409, 'CONFLICT', m);
    }
}
export class PayloadTooLargeError extends AppException {
    constructor(m: string) {
        super(413, 'PAYLOAD_TOO_LARGE', m);
    }
}
export class UpstreamError extends AppException {
    constructor(m = 'Something went wrong while processing your request. Please try again.') {
        super(502, 'UPSTREAM_FAILED', m);
    }
}