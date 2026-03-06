import {
    Injectable,
    NotFoundException,
    ConflictException,
} from '@nestjs/common';
import { UserRepository } from '../repositories/user.repository.js';
import { CreateUserDto } from '../dtos/create-user.dto.js';
import { UpdateUserDto } from '../dtos/update-user.dto.js';
import { User } from '../entities/user.entity.js';

// Business-logic layer for User operations.
// The controller delegates to this service, and this service  delegates raw queries to the repository.

@Injectable()
export class UserService {
    constructor(private readonly userRepository: UserRepository) { }

    // Return all active users 
    async findAll(): Promise<User[]> {
        return this.userRepository.findAllActive();
    }

    // Return a single user or throw 404 
    async findOne(id: string): Promise<User> {
        const user = await this.userRepository.findById(id);
        if (!user) {
            throw new NotFoundException(`User with ID "${id}" not found`);
        }
        return user;
    }

    // Create a new user; throws 409 if email already taken 
    async create(dto: CreateUserDto): Promise<User> {
        const existing = await this.userRepository.findByEmail(dto.email);
        if (existing) {
            throw new ConflictException(
                `Email "${dto.email}" is already registered`,
            );
        }
        return this.userRepository.createUser(dto);
    }

    // Partially update a user 
    async update(id: string, dto: UpdateUserDto): Promise<User> {
        await this.findOne(id); // ensure exists
        const updated = await this.userRepository.updateUser(id, dto);
        return updated!;
    }

    // Soft-delete (deactivate) a user 
    async remove(id: string): Promise<void> {
        await this.findOne(id); // ensure exists
        await this.userRepository.deactivateUser(id);
    }
}
