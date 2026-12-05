import { Strategy } from 'passport-local';
import { AuthService } from '../auth.service.js';
import { UserResponseDto } from '../../users/dto/user-response.dto.js';
declare const LocalAuthStrategy_base: new (...args: [] | [options: import("passport-local").IStrategyOptionsWithRequest] | [options: import("passport-local").IStrategyOptions]) => Strategy & {
    validate(...args: any[]): unknown;
};
export declare class LocalAuthStrategy extends LocalAuthStrategy_base {
    private readonly authService;
    constructor(authService: AuthService);
    validate(email: string, password: string): Promise<UserResponseDto>;
}
export {};
