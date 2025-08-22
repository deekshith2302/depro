import { User } from '../types';

const USERS_STORAGE_KEY = 'mindscope_users';
const CURRENT_USER_KEY = 'mindscope_current_user';

export class AuthService {
  private static instance: AuthService;

  static getInstance(): AuthService {
    if (!AuthService.instance) {
      AuthService.instance = new AuthService();
    }
    return AuthService.instance;
  }

  private getUsers(): User[] {
    try {
      const stored = localStorage.getItem(USERS_STORAGE_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch (error) {
      console.error('Error loading users:', error);
      return [];
    }
  }

  private saveUsers(users: User[]): void {
    try {
      localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));
    } catch (error) {
      console.error('Error saving users:', error);
    }
  }

  private generateUserId(): string {
    return `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  private hashPassword(password: string): string {
    // Simple hash function for demo purposes
    // In production, use proper password hashing like bcrypt
    let hash = 0;
    for (let i = 0; i < password.length; i++) {
      const char = password.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash; // Convert to 32-bit integer
    }
    return hash.toString();
  }

  async register(userData: {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    dateOfBirth: string;
    gender: 'male' | 'female' | 'other' | 'prefer-not-to-say';
  }): Promise<{ success: boolean; message: string; user?: User }> {
    try {
      const users = this.getUsers();
      
      // Check if user already exists
      const existingUser = users.find(user => user.email.toLowerCase() === userData.email.toLowerCase());
      if (existingUser) {
        return { success: false, message: 'An account with this email already exists' };
      }

      // Validate email format
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(userData.email)) {
        return { success: false, message: 'Please enter a valid email address' };
      }

      // Validate password strength
      if (userData.password.length < 6) {
        return { success: false, message: 'Password must be at least 6 characters long' };
      }

      const newUser: User = {
        id: this.generateUserId(),
        email: userData.email.toLowerCase(),
        password: this.hashPassword(userData.password),
        firstName: userData.firstName,
        lastName: userData.lastName,
        dateOfBirth: userData.dateOfBirth,
        gender: userData.gender,
        createdAt: Date.now(),
        lastLogin: Date.now(),
        assessmentHistory: []
      };

      users.push(newUser);
      this.saveUsers(users);

      // Auto-login after registration
      const userForStorage = { ...newUser };
      delete (userForStorage as any).password; // Don't store password in current user
      localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(userForStorage));

      return { success: true, message: 'Account created successfully', user: userForStorage };
    } catch (error) {
      console.error('Registration error:', error);
      return { success: false, message: 'An error occurred during registration' };
    }
  }

  async login(email: string, password: string): Promise<{ success: boolean; message: string; user?: User }> {
    try {
      const users = this.getUsers();
      const user = users.find(u => u.email.toLowerCase() === email.toLowerCase());

      if (!user) {
        return { success: false, message: 'Invalid email or password' };
      }

      const hashedPassword = this.hashPassword(password);
      if (user.password !== hashedPassword) {
        return { success: false, message: 'Invalid email or password' };
      }

      // Update last login
      user.lastLogin = Date.now();
      this.saveUsers(users);

      // Store current user (without password)
      const userForStorage = { ...user };
      delete (userForStorage as any).password;
      localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(userForStorage));

      return { success: true, message: 'Login successful', user: userForStorage };
    } catch (error) {
      console.error('Login error:', error);
      return { success: false, message: 'An error occurred during login' };
    }
  }

  logout(): void {
    localStorage.removeItem(CURRENT_USER_KEY);
  }

  getCurrentUser(): User | null {
    try {
      const stored = localStorage.getItem(CURRENT_USER_KEY);
      return stored ? JSON.parse(stored) : null;
    } catch (error) {
      console.error('Error getting current user:', error);
      return null;
    }
  }

  isAuthenticated(): boolean {
    return this.getCurrentUser() !== null;
  }

  updateUserAssessmentHistory(userId: string, assessmentId: string): void {
    try {
      const users = this.getUsers();
      const userIndex = users.findIndex(u => u.id === userId);
      
      if (userIndex !== -1) {
        users[userIndex].assessmentHistory.push(assessmentId);
        this.saveUsers(users);

        // Update current user if it's the same user
        const currentUser = this.getCurrentUser();
        if (currentUser && currentUser.id === userId) {
          currentUser.assessmentHistory.push(assessmentId);
          localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(currentUser));
        }
      }
    } catch (error) {
      console.error('Error updating user assessment history:', error);
    }
  }
}