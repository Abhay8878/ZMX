import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../entities/user.entity.js';


// Custom repository layer for the User entity.
// Keeps complex / reusable queries separated from the service.

@Injectable()
export class UserRepository {
    constructor(
        @InjectRepository(User)
        private readonly repo: Repository<User>,
    ) { }

    // Find all active users 
    async findAllActive(): Promise<User[]> {
        return this.repo.find({ where: { isActive: true } });
    }

    // Find a user by ID 
    async findById(id: string): Promise<User | null> {
        return this.repo.findOneBy({ id });
    }

    // Find a user by email 
    async findByEmail(email: string): Promise<User | null> {
        return this.repo.findOneBy({ email });
    }

    // Create and save a new user 
    async createUser(data: Partial<User>): Promise<User> {
        const user = this.repo.create(data);
        return this.repo.save(user);
    }

    // Update an existing user 
    async updateUser(id: string, data: Partial<User>): Promise<User | null> {
        await this.repo.update(id, data);
        return this.findById(id);
    }

    // Soft-delete: mark user as inactive 
    async deactivateUser(id: string): Promise<void> {
        await this.repo.update(id, { isActive: false });
    }
}
