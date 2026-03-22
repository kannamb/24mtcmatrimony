import { getFirestoreDb } from "./firebase-admin";
import { randomUUID } from "crypto";
import type {
  User, InsertUser,
  Interest, InsertInterest,
  Match, InsertMatch,
  Message, InsertMessage,
  Report, InsertReport,
  Favourite, InsertFavourite,
} from "@shared/schema";
import type { IStorage } from "./storage";

function db() {
  return getFirestoreDb();
}

function toData<T>(snap: FirebaseFirestore.DocumentSnapshot): T | undefined {
  if (!snap.exists) return undefined;
  const data = snap.data()!;
  for (const key of Object.keys(data)) {
    if (data[key] && typeof data[key].toDate === "function") {
      data[key] = data[key].toDate();
    }
  }
  return { id: snap.id, ...data } as T;
}

function listData<T>(snaps: FirebaseFirestore.QuerySnapshot): T[] {
  return snaps.docs.map(d => {
    const data = d.data();
    for (const key of Object.keys(data)) {
      if (data[key] && typeof data[key].toDate === "function") {
        data[key] = data[key].toDate();
      }
    }
    return { id: d.id, ...data } as T;
  });
}

export class FirestoreStorage implements IStorage {
  // ---- OTP (kept in-memory for speed; OTPs expire in 5 min anyway) ----
  private otps: Map<string, { otp: string; expires: number }> = new Map();

  async generateOtp(phone: string): Promise<string> {
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const normalized = phone.replace(/\s/g, "");
    this.otps.set(normalized, { otp, expires: Date.now() + 5 * 60 * 1000 });
    return otp;
  }

  async verifyOtp(phone: string, otp: string): Promise<boolean> {
    const normalized = phone.replace(/\s/g, "");
    const record = this.otps.get(normalized);
    if (!record) return false;
    if (record.expires < Date.now()) { this.otps.delete(normalized); return false; }
    if (record.otp !== otp) return false;
    this.otps.delete(normalized);
    return true;
  }

  // ---- Users ----
  async getUserByPhone(phone: string): Promise<User | undefined> {
    const normalized = phone.replace(/\s/g, "");
    const snap = await db().collection("users").where("phone", "==", normalized).limit(1).get();
    if (snap.empty) return undefined;
    return toData<User>(snap.docs[0]);
  }

  async getUser(id: string): Promise<User | undefined> {
    const snap = await db().collection("users").doc(id).get();
    return toData<User>(snap);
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
      height: user.height ?? null,
      weight: user.weight ?? null,
      eatingHabits: user.eatingHabits ?? null,
      horoscopeUrl: user.horoscopeUrl ?? null,
      profilePhotos: user.profilePhotos ?? [],
      govtDocUrl: user.govtDocUrl ?? null,
      govtDocVerified: false,
      isApproved: false,
      isBlocked: false,
      isProfileComplete: false,
      role: "user",
      plan: "free",
      mobileViewedIds: [],
      createdAt: new Date(),
    };
    await db().collection("users").doc(id).set(newUser);
    return newUser;
  }

  async updateUser(id: string, updates: Partial<User>): Promise<User | undefined> {
    const ref = db().collection("users").doc(id);
    const snap = await ref.get();
    if (!snap.exists) return undefined;
    await ref.update(updates as any);
    const updated = await ref.get();
    return toData<User>(updated);
  }

  async deleteUser(id: string): Promise<boolean> {
    await db().collection("users").doc(id).delete();
    return true;
  }

  async recordPhoneView(viewerId: string, profileId: string): Promise<User | undefined> {
    const ref = db().collection("users").doc(viewerId);
    const snap = await ref.get();
    if (!snap.exists) return undefined;
    const user = toData<User>(snap)!;
    const existing = user.mobileViewedIds ?? [];
    if (existing.includes(profileId)) return user;
    const updated = [...existing, profileId];
    await ref.update({ mobileViewedIds: updated });
    return { ...user, mobileViewedIds: updated };
  }

  async hasViewedPhone(viewerId: string, profileId: string): Promise<boolean> {
    const user = await this.getUser(viewerId);
    if (!user) return false;
    return (user.mobileViewedIds ?? []).includes(profileId);
  }

  async getApprovedUsers(filters?: {
    gender?: string; minAge?: number; maxAge?: number;
    religion?: string; caste?: string; manai?: string;
    location?: string; education?: string;
  }): Promise<User[]> {
    let query: FirebaseFirestore.Query = db().collection("users")
      .where("isApproved", "==", true)
      .where("isBlocked", "==", false)
      .where("role", "==", "user")
      .where("isProfileComplete", "==", true);

    if (filters?.gender) query = query.where("gender", "==", filters.gender);

    const snap = await query.get();
    let result = listData<User>(snap);

    if (filters) {
      if (filters.minAge != null) result = result.filter(u => (u.age ?? 0) >= filters.minAge!);
      if (filters.maxAge != null) result = result.filter(u => (u.age ?? 999) <= filters.maxAge!);
      if (filters.religion) result = result.filter(u => u.religion === filters.religion);
      if (filters.caste) result = result.filter(u => u.caste === filters.caste);
      if (filters.manai) result = result.filter(u => u.manai === filters.manai);
      if (filters.location) result = result.filter(u => u.location === filters.location);
      if (filters.education) result = result.filter(u => u.education === filters.education);
    }
    return result;
  }

  async getAllUsers(): Promise<User[]> {
    const snap = await db().collection("users").where("role", "!=", "admin").get();
    return listData<User>(snap);
  }

  async getAdminUser(): Promise<User | undefined> {
    const snap = await db().collection("users").where("role", "==", "admin").limit(1).get();
    if (snap.empty) return undefined;
    return toData<User>(snap.docs[0]);
  }

  // ---- Interests ----
  async sendInterest(interest: InsertInterest): Promise<Interest> {
    const id = randomUUID();
    const newInterest: Interest = {
      id,
      fromUserId: interest.fromUserId,
      toUserId: interest.toUserId,
      status: "pending",
      createdAt: new Date(),
    };
    await db().collection("interests").doc(id).set(newInterest);
    return newInterest;
  }

  async getInterest(fromId: string, toId: string): Promise<Interest | undefined> {
    const snap = await db().collection("interests")
      .where("fromUserId", "==", fromId)
      .where("toUserId", "==", toId)
      .limit(1).get();
    if (snap.empty) return undefined;
    return toData<Interest>(snap.docs[0]);
  }

  async getReceivedInterests(userId: string): Promise<(Interest & { fromUser: User })[]> {
    const snap = await db().collection("interests").where("toUserId", "==", userId).get();
    const interests = listData<Interest>(snap);
    const result: (Interest & { fromUser: User })[] = [];
    for (const interest of interests) {
      const fromUser = await this.getUser(interest.fromUserId);
      if (fromUser) result.push({ ...interest, fromUser });
    }
    return result.sort((a, b) => new Date(b.createdAt!).getTime() - new Date(a.createdAt!).getTime());
  }

  async getSentInterests(userId: string): Promise<(Interest & { toUser: User })[]> {
    const snap = await db().collection("interests").where("fromUserId", "==", userId).get();
    const interests = listData<Interest>(snap);
    const result: (Interest & { toUser: User })[] = [];
    for (const interest of interests) {
      const toUser = await this.getUser(interest.toUserId);
      if (toUser) result.push({ ...interest, toUser });
    }
    return result;
  }

  async updateInterestStatus(id: string, status: string): Promise<Interest | undefined> {
    const ref = db().collection("interests").doc(id);
    const snap = await ref.get();
    if (!snap.exists) return undefined;
    await ref.update({ status });
    const updated = await ref.get();
    return toData<Interest>(updated);
  }

  // ---- Matches ----
  async createMatch(match: InsertMatch): Promise<Match> {
    const id = randomUUID();
    const newMatch: Match = {
      id,
      user1Id: match.user1Id,
      user2Id: match.user2Id,
      createdAt: new Date(),
    };
    await db().collection("matches").doc(id).set(newMatch);
    return newMatch;
  }

  async getMatchesForUser(userId: string): Promise<(Match & { otherUser: User })[]> {
    const [snap1, snap2] = await Promise.all([
      db().collection("matches").where("user1Id", "==", userId).get(),
      db().collection("matches").where("user2Id", "==", userId).get(),
    ]);
    const allMatches = [...listData<Match>(snap1), ...listData<Match>(snap2)];
    const result: (Match & { otherUser: User })[] = [];
    for (const match of allMatches) {
      const otherId = match.user1Id === userId ? match.user2Id : match.user1Id;
      const otherUser = await this.getUser(otherId);
      if (otherUser) result.push({ ...match, otherUser });
    }
    return result.sort((a, b) => new Date(b.createdAt!).getTime() - new Date(a.createdAt!).getTime());
  }

  async getMatch(id: string): Promise<Match | undefined> {
    const snap = await db().collection("matches").doc(id).get();
    return toData<Match>(snap);
  }

  async getMatchBetween(user1Id: string, user2Id: string): Promise<Match | undefined> {
    const [snap1, snap2] = await Promise.all([
      db().collection("matches").where("user1Id", "==", user1Id).where("user2Id", "==", user2Id).limit(1).get(),
      db().collection("matches").where("user1Id", "==", user2Id).where("user2Id", "==", user1Id).limit(1).get(),
    ]);
    if (!snap1.empty) return toData<Match>(snap1.docs[0]);
    if (!snap2.empty) return toData<Match>(snap2.docs[0]);
    return undefined;
  }

  // ---- Messages ----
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
    await db().collection("messages").doc(id).set(newMsg);
    return newMsg;
  }

  async getMessages(matchId: string): Promise<(Message & { sender: User })[]> {
    const snap = await db().collection("messages").where("matchId", "==", matchId).get();
    const messages = listData<Message>(snap);
    const result: (Message & { sender: User })[] = [];
    for (const msg of messages) {
      const sender = await this.getUser(msg.senderId);
      if (sender) result.push({ ...msg, sender });
    }
    return result.sort((a, b) => new Date(a.createdAt!).getTime() - new Date(b.createdAt!).getTime());
  }

  async markMessagesRead(matchId: string, userId: string): Promise<void> {
    const snap = await db().collection("messages")
      .where("matchId", "==", matchId)
      .where("senderId", "!=", userId)
      .where("isRead", "==", false)
      .get();
    const batch = db().batch();
    snap.docs.forEach(doc => batch.update(doc.ref, { isRead: true }));
    if (!snap.empty) await batch.commit();
  }

  // ---- Reports ----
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
    await db().collection("reports").doc(id).set(newReport);
    return newReport;
  }

  async getReports(): Promise<(Report & { reporter: User; reported: User })[]> {
    const snap = await db().collection("reports").get();
    const reports = listData<Report>(snap);
    const result: (Report & { reporter: User; reported: User })[] = [];
    for (const report of reports) {
      const [reporter, reported] = await Promise.all([
        this.getUser(report.reporterId),
        this.getUser(report.reportedId),
      ]);
      if (reporter && reported) result.push({ ...report, reporter, reported });
    }
    return result.sort((a, b) => new Date(b.createdAt!).getTime() - new Date(a.createdAt!).getTime());
  }

  async updateReportStatus(id: string, status: string): Promise<Report | undefined> {
    const ref = db().collection("reports").doc(id);
    const snap = await ref.get();
    if (!snap.exists) return undefined;
    await ref.update({ status });
    return toData<Report>(await ref.get());
  }

  // ---- Favourites ----
  async addFavourite(fav: InsertFavourite): Promise<Favourite> {
    const id = randomUUID();
    const newFav: Favourite = {
      id,
      userId: fav.userId,
      favouriteUserId: fav.favouriteUserId,
      createdAt: new Date(),
    };
    await db().collection("favourites").doc(id).set(newFav);
    return newFav;
  }

  async removeFavourite(userId: string, favUserId: string): Promise<boolean> {
    const snap = await db().collection("favourites")
      .where("userId", "==", userId)
      .where("favouriteUserId", "==", favUserId)
      .limit(1).get();
    if (snap.empty) return false;
    await snap.docs[0].ref.delete();
    return true;
  }

  async getFavourites(userId: string): Promise<(Favourite & { user: User })[]> {
    const snap = await db().collection("favourites").where("userId", "==", userId).get();
    const favs = listData<Favourite>(snap);
    const result: (Favourite & { user: User })[] = [];
    for (const fav of favs) {
      const user = await this.getUser(fav.favouriteUserId);
      if (user) result.push({ ...fav, user });
    }
    return result;
  }

  async isFavourite(userId: string, favUserId: string): Promise<boolean> {
    const snap = await db().collection("favourites")
      .where("userId", "==", userId)
      .where("favouriteUserId", "==", favUserId)
      .limit(1).get();
    return !snap.empty;
  }

  // ---- Stats ----
  async getStats() {
    const snap = await db().collection("users").where("role", "!=", "admin").get();
    const allUsers = listData<User>(snap);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const [matchesSnap, messagesSnap] = await Promise.all([
      db().collection("matches").get(),
      db().collection("messages").get(),
    ]);
    return {
      totalUsers: allUsers.length,
      activeUsers: allUsers.filter(u => u.isApproved && !u.isBlocked).length,
      newToday: allUsers.filter(u => u.createdAt && new Date(u.createdAt) >= today).length,
      pendingApproval: allUsers.filter(u => !u.isApproved && !u.isBlocked).length,
      totalMatches: matchesSnap.size,
      totalMessages: messagesSnap.size,
    };
  }

  // ---- Custom Cities ----
  async addCustomCity(city: string): Promise<void> {
    const trimmed = city.trim();
    if (!trimmed) return;
    const docId = trimmed.toLowerCase().replace(/[^a-z0-9]/g, "_");
    await db().collection("customCities").doc(docId).set({ name: trimmed }, { merge: true });
  }

  async getCustomCities(): Promise<string[]> {
    const snap = await db().collection("customCities").orderBy("name").get();
    return snap.docs.map(d => d.data().name as string);
  }

  // ---- Seed helper (no-op for Firestore — seed separately) ----
  seedUser(_user: User) {}
  seedInterest(_interest: Interest) {}
  seedMatch(_match: Match) {}
  seedMessage(_msg: Message) {}
}
