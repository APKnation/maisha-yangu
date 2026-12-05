var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
var UsersService_1;
import { Injectable, NotFoundException, ConflictException, Logger, } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcryptjs';
import { User } from './user.entity.js';
import { UserResponseDto } from './dto/user-response.dto.js';
const SALT_ROUNDS = 10;
let UsersService = UsersService_1 = class UsersService {
    userRepository;
    logger = new Logger(UsersService_1.name);
    constructor(userRepository) {
        this.userRepository = userRepository;
    }
    async create(createUserDto) {
        const existing = await this.userRepository.findOne({
            where: { email: createUserDto.email },
        });
        if (existing) {
            throw new ConflictException('A user with this email already exists.');
        }
        const passwordHash = await bcrypt.hash(createUserDto.password, SALT_ROUNDS);
        const user = this.userRepository.create({
            email: createUserDto.email,
            name: createUserDto.name,
            password: passwordHash,
        });
        const saved = await this.userRepository.save(user);
        this.logger.log(`User created: ${saved.id}`);
        return new UserResponseDto({
            id: saved.id,
            email: saved.email,
            name: saved.name,
            createdAt: saved.createdAt,
        });
    }
    async findByEmail(email) {
        return this.userRepository.findOne({ where: { email } });
    }
    async findById(id) {
        return this.userRepository.findOne({ where: { id } });
    }
    async validatePassword(plainPassword, hashedPassword) {
        return bcrypt.compare(plainPassword, hashedPassword);
    }
    async findOne(id) {
        const user = await this.findById(id);
        if (!user) {
            throw new NotFoundException(`User with ID "${id}" not found.`);
        }
        return new UserResponseDto({
            id: user.id,
            email: user.email,
            name: user.name,
            createdAt: user.createdAt,
        });
    }
};
UsersService = UsersService_1 = __decorate([
    Injectable(),
    __param(0, InjectRepository(User)),
    __metadata("design:paramtypes", [Repository])
], UsersService);
export { UsersService };
//# sourceMappingURL=users.service.js.map