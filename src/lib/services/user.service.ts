// User Service - Database operations for user management
import { db } from '../db';
import { v4 as uuidv4 } from 'uuid';

export interface CreateUserInput {
  email: string;
  name?: string;
  avatarUrl?: string;
}

export interface UpdateUserInput {
  name?: string;
  avatarUrl?: string;
}

export interface UserSettingsInput {
  theme?: 'dark' | 'light' | 'system';
  fontSize?: 'small' | 'medium' | 'large';
  animationsEnabled?: boolean;
  soundEnabled?: boolean;
}

// Default user for demo/local development
const DEFAULT_USER_ID = 'default-user-id';
const DEFAULT_USER_EMAIL = 'demo@squib.ai';

export const userService = {
  // Get or create default demo user
  async getOrCreateDefaultUser() {
    let user = await db.user.findUnique({
      where: { id: DEFAULT_USER_ID },
      include: { settings: true },
    });

    if (!user) {
      user = await db.user.create({
        data: {
          id: DEFAULT_USER_ID,
          email: DEFAULT_USER_EMAIL,
          name: 'Demo User',
          settings: {
            create: {
              id: uuidv4(),
              theme: 'dark',
              fontSize: 'medium',
              animationsEnabled: true,
              soundEnabled: false,
            },
          },
        },
        include: { settings: true },
      });
    }

    return user;
  },

  // Get user by ID
  async getById(id: string) {
    return db.user.findUnique({
      where: { id },
      include: { settings: true },
    });
  },

  // Get user by email
  async getByEmail(email: string) {
    return db.user.findUnique({
      where: { email },
      include: { settings: true },
    });
  },

  // Create new user
  async create(input: CreateUserInput) {
    return db.user.create({
      data: {
        id: uuidv4(),
        ...input,
        settings: {
          create: {
            id: uuidv4(),
            theme: 'dark',
            fontSize: 'medium',
            animationsEnabled: true,
            soundEnabled: false,
          },
        },
      },
      include: { settings: true },
    });
  },

  // Update user
  async update(id: string, input: UpdateUserInput) {
    return db.user.update({
      where: { id },
      data: input,
      include: { settings: true },
    });
  },

  // Update user settings
  async updateSettings(userId: string, input: UserSettingsInput) {
    return db.userSettings.upsert({
      where: { userId },
      update: input,
      create: {
        id: uuidv4(),
        userId,
        ...input,
      },
    });
  },

  // Get user settings
  async getSettings(userId: string) {
    return db.userSettings.findUnique({
      where: { userId },
    });
  },

  // Delete user and all associated data
  async delete(id: string) {
    return db.user.delete({
      where: { id },
    });
  },
};

export default userService;
