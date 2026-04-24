import { Injectable, NotFoundException } from '@nestjs/common';
import { randomUUID } from 'node:crypto';

export interface User {
  id: string;
  email?: string;
  displayName?: string;
  isGuest: boolean;
  hasCompletedProfile: boolean;
  createdAt: string;
}

@Injectable()
export class UsersService {
  private readonly users = new Map<string, User>();

  createGuestUser(): User {
    const id = randomUUID();
    const user: User = {
      id,
      isGuest: true,
      hasCompletedProfile: false,
      createdAt: new Date().toISOString(),
    };
    this.users.set(id, user);
    return user;
  }

  createUser(email: string, displayName: string): User {
    const user = this.createGuestUser();
    return this.completeGuestProfile(user.id, email, displayName);
  }

  completeGuestProfile(id: string, email: string, displayName: string): User {
    const existingUser = this.findById(id);
    const updatedUser: User = {
      ...existingUser,
      email,
      displayName,
      isGuest: false,
      hasCompletedProfile: true,
    };
    this.users.set(id, updatedUser);
    return updatedUser;
  }

  findOrCreateGuestUserById(id: string): User {
    const existingUser = this.users.get(id);
    if (existingUser) {
      return existingUser;
    }

    const user: User = {
      id,
      isGuest: true,
      hasCompletedProfile: false,
      createdAt: new Date().toISOString(),
    };
    this.users.set(id, user);
    return user;
  }

  findAll(): User[] {
    return Array.from(this.users.values());
  }

  findById(id: string): User {
    const user = this.users.get(id);
    if (!user) {
      throw new NotFoundException(`User with id "${id}" was not found`);
    }
    return user;
  }
}
