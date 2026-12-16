import { Strategy } from 'passport-jwt';
interface JwtPayload {
    sub: string;
    email: string;
}
declare const JwtAuthStrategy_base: new (...args: [opt: import("passport-jwt").StrategyOptionsWithRequest] | [opt: import("passport-jwt").StrategyOptionsWithoutRequest]) => Strategy & {
    validate(...args: any[]): unknown;
};
export declare class JwtAuthStrategy extends JwtAuthStrategy_base {
    constructor();
    validate(payload: JwtPayload): Promise<{
        id: string;
        email: string;
    }>;
}
export {};
