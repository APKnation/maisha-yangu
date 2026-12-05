var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var AuthService_1;
import { Injectable, UnauthorizedException, Logger, } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UsersService } from '../users/users.service.js';
import { UserResponseDto } from '../users/dto/user-response.dto.js';
let AuthService = AuthService_1 = class AuthService {
    usersService;
    jwtService;
    logger = new Logger(AuthService_1.name);
    constructor(usersService, jwtService) {
        this.usersService = usersService;
        this.jwtService = jwtService;
    }
    async register(createUserDto) {
        const user = await this.usersService.create(createUserDto);
        const accessToken = this.signToken(user.id, user.email);
        this.logger.log(`User registered: ${user.id}`);
        return { user, accessToken };
    }
    async login(email, password) {
        const user = await this.usersService.findByEmail(email);
        if (!user) {
            throw new UnauthorizedException('Invalid email or password.');
        }
        const passwordValid = await this.usersService.validatePassword(password, user.password);
        if (!passwordValid) {
            throw new UnauthorizedException('Invalid email or password.');
        }
        const userResponse = new UserResponseDto({
            id: user.id,
            email: user.email,
            name: user.name,
            createdAt: user.createdAt,
        });
        const accessToken = this.signToken(user.id, user.email);
        this.logger.log(`User logged in: ${user.id}`);
        return { user: userResponse, accessToken };
    }
    async validateUser(email, password) {
        const user = await this.usersService.findByEmail(email);
        if (!user) {
            throw new UnauthorizedException('Invalid email or password.');
        }
        const passwordValid = await this.usersService.validatePassword(password, user.password);
        if (!passwordValid) {
            throw new UnauthorizedException('Invalid email or password.');
        }
        return new UserResponseDto({
            id: user.id,
            email: user.email,
            name: user.name,
            createdAt: user.createdAt,
        });
    }
    signToken(userId, email) {
        const payload = { sub: userId, email };
        return this.jwtService.sign(payload);
    }
};
AuthService = AuthService_1 = __decorate([
    Injectable(),
    __metadata("design:paramtypes", [UsersService,
        JwtService])
], AuthService);
export { AuthService };
//# sourceMappingURL=auth.service.js.map