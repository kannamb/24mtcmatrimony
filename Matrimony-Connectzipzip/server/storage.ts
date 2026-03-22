import {
  type User, type InsertUser,
  type Interest, type InsertInterest,
  type Match, type InsertMatch,
  type Message, type InsertMessage,
  type Report, type InsertReport,
  type Favourite, type InsertFavourite,
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Auth
  getUserByPhone(phone: string): Promise<User | undefined>;
  getUser(id: string): Promise<User | undefined>;
  createUser(user: Partial<InsertUser> & { phone: string; name: string }): Promise<User>;
  updateUser(id: string, updates: Partial<User>): Promise<User | undefined>;
  deleteUser(id: string): Promise<boolean>;

  // Plan / phone view tracking
  recordPhoneView(viewerId: string, profileId: string): Promise<User | undefined>;
  hasViewedPhone(viewerId: string, profileId: string): Promise<boolean>;

  // OTP
  generateOtp(phone: string): Promise<string>;
  verifyOtp(phone: string, otp: string): Promise<boolean>;

  // Profile browsing
  getApprovedUsers(filters?: {
    gender?: string;
    minAge?: number;
    maxAge?: number;
    religion?: string;
    caste?: string;
    manai?: string;
    location?: string;
    education?: string;
  }): Promise<User[]>;
  getAllUsers(): Promise<User[]>;

  // Interests
  sendInterest(interest: InsertInterest): Promise<Interest>;
  getInterest(fromId: string, toId: string): Promise<Interest | undefined>;
  getReceivedInterests(userId: string): Promise<(Interest & { fromUser: User })[]>;
  getSentInterests(userId: string): Promise<(Interest & { toUser: User })[]>;
  updateInterestStatus(id: string, status: string): Promise<Interest | undefined>;

  // Matches
  createMatch(match: InsertMatch): Promise<Match>;
  getMatchesForUser(userId: string): Promise<(Match & { otherUser: User })[]>;
  getMatch(id: string): Promise<Match | undefined>;
  getMatchBetween(user1Id: string, user2Id: string): Promise<Match | undefined>;

  // Messages
  sendMessage(msg: InsertMessage): Promise<Message>;
  getMessages(matchId: string): Promise<(Message & { sender: User })[]>;
  markMessagesRead(matchId: string, userId: string): Promise<void>;

  // Reports
  createReport(report: InsertReport): Promise<Report>;
  getReports(): Promise<(Report & { reporter: User; reported: User })[]>;
  updateReportStatus(id: string, status: string): Promise<Report | undefined>;

  // Favourites
  addFavourite(fav: InsertFavourite): Promise<Favourite>;
  removeFavourite(userId: string, favUserId: string): Promise<boolean>;
  getFavourites(userId: string): Promise<(Favourite & { user: User })[]>;
  isFavourite(userId: string, favUserId: string): Promise<boolean>;

  // Custom cities
  addCustomCity(city: string): Promise<void>;
  getCustomCities(): Promise<string[]>;

  // Admin
  getAdminUser(): Promise<User | undefined>;

  // Admin stats
  getStats(): Promise<{
    totalUsers: number;
    activeUsers: number;
    newToday: number;
    pendingApproval: number;
    totalMatches: number;
    totalMessages: number;
  }>;
}

interface OtpRecord {
  otp: string;
  expires: number;
}

export class MemStorage implements IStorage {
  private users: Map<string, User> = new Map();
  private interests: Map<string, Interest> = new Map();
  private matches: Map<string, Match> = new Map();
  private messages: Map<string, Message> = new Map();
  private reports: Map<string, Report> = new Map();
  private favourites: Map<string, Favourite> = new Map();
  private otps: Map<string, OtpRecord> = new Map();
  private customCities: Set<string> = new Set();

  async addCustomCity(city: string): Promise<void> {
    this.customCities.add(city.trim());
  }

  async getCustomCities(): Promise<string[]> {
    return Array.from(this.customCities);
  }

  async getUserByPhone(phone: string): Promise<User | undefined> {
    const normalized = phone.replace(/\s/g, "");
    return Array.from(this.users.values()).find(u => u.phone?.replace(/\s/g, "") === normalized);
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async generateOtp(phone: string): Promise<string> {
    const now = Date.now();
    for (const [key, record] of this.otps.entries()) {
      if (record.expires < now) this.otps.delete(key);
    }
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    this.otps.set(phone.replace(/\s/g, ""), {
      otp,
      expires: now + 5 * 60 * 1000,
    });
    return otp;
  }

  async verifyOtp(phone: string, otp: string): Promise<boolean> {
    const normalized = phone.replace(/\s/g, "");
    const record = this.otps.get(normalized);
    if (!record) return false;
    if (record.expires < Date.now()) {
      this.otps.delete(normalized);
      return false;
    }
    if (record.otp !== otp) return false;
    this.otps.delete(normalized);
    return true;
  }

  async createUser(user: Partial<InsertUser> & { phone: string; name: string }): Promise<User> {
    const id = randomUUID();
    const newUser: User = {
      id,
      phone: user.phone,
      name: user.name,
      password: user.password ?? null,
      email: user.email ?? null,
      age: user.age ?? null,
      gender: user.gender ?? null,
      dateOfBirth: user.dateOfBirth ?? null,
      manai: user.manai ?? null,
      religion: user.religion ?? "Hindu",
      caste: user.caste ?? "24 Manai Telugu Chettiar",
      subcaste: user.subcaste ?? null,
      education: user.education ?? null,
      occupation: user.occupation ?? null,
      salary: user.salary ?? null,
      location: user.location ?? null,
      about: user.about ?? null,
      horoscopeUrl: user.horoscopeUrl ?? null,
      profilePhotos: user.profilePhotos ?? [],
      isApproved: false,
      isBlocked: false,
      isProfileComplete: false,
      role: "user",
      plan: "free",
      mobileViewedIds: [],
      createdAt: new Date(),
    };
    this.users.set(id, newUser);
    return newUser;
  }

  async recordPhoneView(viewerId: string, profileId: string): Promise<User | undefined> {
    const viewer = this.users.get(viewerId);
    if (!viewer) return undefined;
    const existing = viewer.mobileViewedIds ?? [];
    if (existing.includes(profileId)) return viewer;
    const updated = { ...viewer, mobileViewedIds: [...existing, profileId] };
    this.users.set(viewerId, updated);
    return updated;
  }

  async hasViewedPhone(viewerId: string, profileId: string): Promise<boolean> {
    const viewer = this.users.get(viewerId);
    if (!viewer) return false;
    return (viewer.mobileViewedIds ?? []).includes(profileId);
  }

  async updateUser(id: string, updates: Partial<User>): Promise<User | undefined> {
    const user = this.users.get(id);
    if (!user) return undefined;
    const updated = { ...user, ...updates };
    this.users.set(id, updated);
    return updated;
  }

  async deleteUser(id: string): Promise<boolean> {
    return this.users.delete(id);
  }

  async getApprovedUsers(filters?: {
    gender?: string;
    minAge?: number;
    maxAge?: number;
    religion?: string;
    caste?: string;
    manai?: string;
    location?: string;
    education?: string;
  }): Promise<User[]> {
    let result = Array.from(this.users.values()).filter(u =>
      u.isApproved && !u.isBlocked && u.role === "user" && u.isProfileComplete
    );
    if (filters) {
      if (filters.gender) result = result.filter(u => u.gender === filters.gender);
      if (filters.minAge) result = result.filter(u => (u.age ?? 0) >= filters.minAge!);
      if (filters.maxAge) result = result.filter(u => (u.age ?? 999) <= filters.maxAge!);
      if (filters.religion) result = result.filter(u => u.religion === filters.religion);
      if (filters.caste) result = result.filter(u => u.caste === filters.caste);
      if (filters.manai) result = result.filter(u => u.manai === filters.manai);
      if (filters.location) result = result.filter(u => u.location === filters.location);
      if (filters.education) result = result.filter(u => u.education === filters.education);
    }
    return result;
  }

  async getAllUsers(): Promise<User[]> {
    return Array.from(this.users.values()).filter(u => u.role !== "admin");
  }

  async sendInterest(interest: InsertInterest): Promise<Interest> {
    const id = randomUUID();
    const newInterest: Interest = {
      id,
      fromUserId: interest.fromUserId,
      toUserId: interest.toUserId,
      status: "pending",
      createdAt: new Date(),
    };
    this.interests.set(id, newInterest);
    return newInterest;
  }

  async getInterest(fromId: string, toId: string): Promise<Interest | undefined> {
    return Array.from(this.interests.values()).find(
      i => i.fromUserId === fromId && i.toUserId === toId
    );
  }

  async getReceivedInterests(userId: string): Promise<(Interest & { fromUser: User })[]> {
    const result: (Interest & { fromUser: User })[] = [];
    for (const interest of this.interests.values()) {
      if (interest.toUserId === userId) {
        const fromUser = this.users.get(interest.fromUserId);
        if (fromUser) result.push({ ...interest, fromUser });
      }
    }
    return result.sort((a, b) => new Date(b.createdAt!).getTime() - new Date(a.createdAt!).getTime());
  }

  async getSentInterests(userId: string): Promise<(Interest & { toUser: User })[]> {
    const result: (Interest & { toUser: User })[] = [];
    for (const interest of this.interests.values()) {
      if (interest.fromUserId === userId) {
        const toUser = this.users.get(interest.toUserId);
        if (toUser) result.push({ ...interest, toUser });
      }
    }
    return result;
  }

  async updateInterestStatus(id: string, status: string): Promise<Interest | undefined> {
    const interest = this.interests.get(id);
    if (!interest) return undefined;
    const updated = { ...interest, status };
    this.interests.set(id, updated);
    return updated;
  }

  async createMatch(match: InsertMatch): Promise<Match> {
    const id = randomUUID();
    const newMatch: Match = {
      id,
      user1Id: match.user1Id,
      user2Id: match.user2Id,
      createdAt: new Date(),
    };
    this.matches.set(id, newMatch);
    return newMatch;
  }

  async getMatchesForUser(userId: string): Promise<(Match & { otherUser: User })[]> {
    const result: (Match & { otherUser: User })[] = [];
    for (const match of this.matches.values()) {
      if (match.user1Id === userId || match.user2Id === userId) {
        const otherId = match.user1Id === userId ? match.user2Id : match.user1Id;
        const otherUser = this.users.get(otherId);
        if (otherUser) result.push({ ...match, otherUser });
      }
    }
    return result.sort((a, b) => new Date(b.createdAt!).getTime() - new Date(a.createdAt!).getTime());
  }

  async getMatch(id: string): Promise<Match | undefined> {
    return this.matches.get(id);
  }

  async getMatchBetween(user1Id: string, user2Id: string): Promise<Match | undefined> {
    return Array.from(this.matches.values()).find(
      m => (m.user1Id === user1Id && m.user2Id === user2Id) ||
           (m.user1Id === user2Id && m.user2Id === user1Id)
    );
  }

  async sendMessage(msg: InsertMessage): Promise<Message> {
    const id = randomUUID();
    const newMsg: Message = {
      id,
      matchId: msg.matchId,
      senderId: msg.senderId,
      content: msg.content,
      isRead: false,
      createdAt: new Date(),
    };
    this.messages.set(id, newMsg);
    return newMsg;
  }

  async getMessages(matchId: string): Promise<(Message & { sender: User })[]> {
    const result: (Message & { sender: User })[] = [];
    for (const msg of this.messages.values()) {
      if (msg.matchId === matchId) {
        const sender = this.users.get(msg.senderId);
        if (sender) result.push({ ...msg, sender });
      }
    }
    return result.sort((a, b) => new Date(a.createdAt!).getTime() - new Date(b.createdAt!).getTime());
  }

  async markMessagesRead(matchId: string, userId: string): Promise<void> {
    for (const [id, msg] of this.messages.entries()) {
      if (msg.matchId === matchId && msg.senderId !== userId) {
        this.messages.set(id, { ...msg, isRead: true });
      }
    }
  }

  async createReport(report: InsertReport): Promise<Report> {
    const id = randomUUID();
    const newReport: Report = {
      id,
      reporterId: report.reporterId,
      reportedId: report.reportedId,
      reason: report.reason,
      description: report.description ?? null,
      status: "pending",
      createdAt: new Date(),
    };
    this.reports.set(id, newReport);
    return newReport;
  }

  async getReports(): Promise<(Report & { reporter: User; reported: User })[]> {
    const result: (Report & { reporter: User; reported: User })[] = [];
    for (const report of this.reports.values()) {
      const reporter = this.users.get(report.reporterId);
      const reported = this.users.get(report.reportedId);
      if (reporter && reported) result.push({ ...report, reporter, reported });
    }
    return result.sort((a, b) => new Date(b.createdAt!).getTime() - new Date(a.createdAt!).getTime());
  }

  async updateReportStatus(id: string, status: string): Promise<Report | undefined> {
    const report = this.reports.get(id);
    if (!report) return undefined;
    const updated = { ...report, status };
    this.reports.set(id, updated);
    return updated;
  }

  async addFavourite(fav: InsertFavourite): Promise<Favourite> {
    const id = randomUUID();
    const newFav: Favourite = {
      id,
      userId: fav.userId,
      favouriteUserId: fav.favouriteUserId,
      createdAt: new Date(),
    };
    this.favourites.set(id, newFav);
    return newFav;
  }

  async removeFavourite(userId: string, favUserId: string): Promise<boolean> {
    for (const [id, fav] of this.favourites.entries()) {
      if (fav.userId === userId && fav.favouriteUserId === favUserId) {
        this.favourites.delete(id);
        return true;
      }
    }
    return false;
  }

  async getFavourites(userId: string): Promise<(Favourite & { user: User })[]> {
    const result: (Favourite & { user: User })[] = [];
    for (const fav of this.favourites.values()) {
      if (fav.userId === userId) {
        const user = this.users.get(fav.favouriteUserId);
        if (user) result.push({ ...fav, user });
      }
    }
    return result;
  }

  async isFavourite(userId: string, favUserId: string): Promise<boolean> {
    return Array.from(this.favourites.values()).some(
      f => f.userId === userId && f.favouriteUserId === favUserId
    );
  }

  async getAdminUser(): Promise<User | undefined> {
    return Array.from(this.users.values()).find(u => u.role === "admin");
  }

  async getStats() {
    const allUsers = Array.from(this.users.values()).filter(u => u.role !== "admin");
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return {
      totalUsers: allUsers.length,
      activeUsers: allUsers.filter(u => u.isApproved && !u.isBlocked).length,
      newToday: allUsers.filter(u => new Date(u.createdAt!) >= today).length,
      pendingApproval: allUsers.filter(u => !u.isApproved && !u.isBlocked).length,
      totalMatches: this.matches.size,
      totalMessages: this.messages.size,
    };
  }

  seedUser(user: User) { this.users.set(user.id, user); }
  seedInterest(interest: Interest) { this.interests.set(interest.id, interest); }
  seedMatch(match: Match) { this.matches.set(match.id, match); }
  seedMessage(msg: Message) { this.messages.set(msg.id, msg); }
}

import { isFirebaseAdminReady } from "./firebase-admin";
import { FirestoreStorage } from "./firestore-storage";

function createStorage(): IStorage {
  if (isFirebaseAdminReady()) {
    console.log("[storage] Using FirestoreStorage (Firebase)");
    return new FirestoreStorage();
  }
  console.log("[storage] Using MemStorage (in-memory)");
  return new MemStorage();
}

export const storage = createStorage();
