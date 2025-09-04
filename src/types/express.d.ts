import type { Role } from '../utils/roles.js';

declare global {
    namespace Express {
        interface User {
            id: string;
            role: Role;
        }
    }
}
