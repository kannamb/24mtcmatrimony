import type { Express, Request, Response } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { seedDatabase } from "./seed";
import {
  insertInterestSchema,
  insertMessageSchema, insertReportSchema,
  insertFavouriteSchema,
  type User,
  LOCATIONS,
} from "@shared/schema";
import { z } from "zod";
import { getAdminAuth, isFirebaseAdminReady } from "./firebase-admin";

function safeUser(user: User): Omit<User, "password"> {
  const { password: _pw, ...rest } = user;
  return rest;
}

declare module "express-session" {
  interface SessionData {
    userId?: string;
  }
}

function requireAuth(req: Request, res: Response, next: Function) {
  if (!req.session?.userId) {
    return res.status(401).json({ message: "Not authenticated" });
  }
  next();
}

async function requireAdmin(req: Request, res: Response, next: Function) {
  if (!req.session?.userId) {
    return res.status(401).json({ message: "Not authenticated" });
  }
  const user = await storage.getUser(req.session.userId);
  if (!user || user.role !== "admin") {
    return res.status(403).json({ message: "Admin access required" });
  }
  next();
}

export async function registerRoutes(httpServer: Server, app: Express): Promise<Server> {
  await seedDatabase(storage as any);

  // ---- OTP AUTH ROUTES ----

  // Send OTP to phone number
  app.post("/api/auth/send-otp", async (req, res) => {
    try {
      const { phone } = req.body;
      if (!phone) return res.status(400).json({ message: "Phone number required" });

      const normalized = phone.replace(/\s/g, "");
      if (!/^\+?[0-9]{10,13}$/.test(normalized)) {
        return res.status(400).json({ message: "Invalid phone number format" });
      }

      const otp = await storage.generateOtp(phone);

      // In production, send via SMS. For demo, return in response.
      res.json({
        message: "OTP sent successfully",
        demoOtp: otp, // Remove this in production
        userExists: !!(await storage.getUserByPhone(phone)),
      });
    } catch (e: any) {
      res.status(500).json({ message: e.message });
    }
  });

  // Verify OTP and login (existing user)
  app.post("/api/auth/verify-otp", async (req, res) => {
    try {
      const { phone, otp } = req.body;
      if (!phone || !otp) return res.status(400).json({ message: "Phone and OTP required" });

      const valid = await storage.verifyOtp(phone, otp);
      if (!valid) {
        return res.status(401).json({ message: "Invalid or expired OTP" });
      }

      const user = await storage.getUserByPhone(phone);
      if (!user) {
        return res.status(404).json({ message: "User not found. Please register." });
      }
      if (user.isBlocked) {
        return res.status(403).json({ message: "Account has been blocked" });
      }

      req.session.userId = user.id;
      req.session.save(() => res.json(safeUser(user)));
    } catch (e: any) {
      res.status(500).json({ message: e.message });
    }
  });

  // Register with OTP (new user — OTP already verified via verify-otp-register)
  app.post("/api/auth/register-otp", async (req, res) => {
    try {
      const { phone, otp, name } = req.body;
      if (!phone || !otp || !name) {
        return res.status(400).json({ message: "Phone, OTP and name required" });
      }

      const valid = await storage.verifyOtp(phone, otp);
      if (!valid) {
        return res.status(401).json({ message: "Invalid or expired OTP" });
      }

      const existing = await storage.getUserByPhone(phone);
      if (existing) {
        req.session.userId = existing.id;
        return req.session.save(() => res.json(safeUser(existing)));
      }

      const { password } = req.body;
      const user = await storage.createUser({ phone, name, ...(password ? { password } : {}) });
      req.session.userId = user.id;
      req.session.save(() => res.json(safeUser(user)));
    } catch (e: any) {
      res.status(500).json({ message: e.message });
    }
  });

  // Admin login (username + password for admin only)
  app.post("/api/auth/admin-login", async (req, res) => {
    try {
      const { email: username, password } = req.body;
      if (!username || !password) {
        return res.status(400).json({ message: "Username and password required" });
      }
      const adminUsername = process.env.ADMIN_USERNAME || "admin";
      if (username !== adminUsername) {
        return res.status(401).json({ message: "Invalid admin credentials" });
      }
      const admin = await storage.getAdminUser();
      if (!admin) {
        return res.status(401).json({ message: "Admin account not found" });
      }
      // Use password stored in DB if available, otherwise fall back to env var
      const storedPassword = admin.password || process.env.ADMIN_PASSWORD || "123456";
      if (password !== storedPassword) {
        return res.status(401).json({ message: "Invalid admin credentials" });
      }
      req.session.userId = admin.id;
      req.session.save(() => res.json(safeUser(admin)));
    } catch (e: any) {
      res.status(500).json({ message: e.message });
    }
  });

  // Admin change password
  app.put("/api/admin/change-password", requireAdmin, async (req, res) => {
    try {
      const { currentPassword, newPassword } = req.body;
      if (!currentPassword || !newPassword) {
        return res.status(400).json({ message: "Current and new password are required" });
      }
      if (newPassword.length < 6) {
        return res.status(400).json({ message: "New password must be at least 6 characters" });
      }
      const admin = await storage.getAdminUser();
      if (!admin) return res.status(404).json({ message: "Admin not found" });
      const storedPassword = admin.password || process.env.ADMIN_PASSWORD || "123456";
      if (currentPassword !== storedPassword) {
        return res.status(401).json({ message: "Current password is incorrect" });
      }
      await storage.updateUser(admin.id, { password: newPassword });
      res.json({ success: true, message: "Password changed successfully" });
    } catch (e: any) {
      res.status(500).json({ message: e.message });
    }
  });

  // Login with phone + password (alternative to OTP)
  app.post("/api/auth/login", async (req, res) => {
    try {
      const { phone, password } = req.body;
      if (!phone || !password) {
        return res.status(400).json({ message: "Phone number and password are required" });
      }
      const user = await storage.getUserByPhone(phone.trim());
      if (!user) {
        return res.status(401).json({ message: "No account found with this phone number" });
      }
      if (!user.password) {
        return res.status(401).json({ message: "No password set for this account. Please use OTP login." });
      }
      if (user.password !== password) {
        return res.status(401).json({ message: "Incorrect password" });
      }
      if (user.isBlocked) {
        return res.status(403).json({ message: "Your account has been blocked. Contact support." });
      }
      req.session.userId = user.id;
      const { password: _pw, ...safe } = user;
      req.session.save(() => res.json(safe));
    } catch (e: any) {
      res.status(500).json({ message: e.message });
    }
  });

  // Firebase phone auth — verify Firebase ID token then create/login user
  app.post("/api/auth/firebase-phone", async (req, res) => {
    try {
      const { idToken, phone, name } = req.body;

      let verifiedPhone: string | undefined;

      // If Firebase Admin is ready, verify the ID token to get the phone number
      if (isFirebaseAdminReady() && idToken) {
        try {
          const decoded = await getAdminAuth().verifyIdToken(idToken);
          verifiedPhone = decoded.phone_number;
        } catch (e: any) {
          return res.status(401).json({ message: "Invalid Firebase token: " + e.message });
        }
      }

      // Fall back to phone from body if admin not ready (dev/demo mode)
      const normalized = (verifiedPhone || phone || "").trim();
      if (!normalized) return res.status(400).json({ message: "Phone number required" });

      let user = await storage.getUserByPhone(normalized);

      if (user) {
        if (user.isBlocked) {
          return res.status(403).json({ message: "Account has been blocked" });
        }
        req.session.userId = user.id;
        return req.session.save(() => res.json({ user: safeUser(user!), isNewUser: false }));
      }

      if (!name) {
        return res.status(400).json({ message: "Name required to create new account" });
      }

      user = await storage.createUser({ phone: normalized, name });
      req.session.userId = user.id;
      req.session.save(() => res.json({ user: safeUser(user!), isNewUser: true }));
    } catch (e: any) {
      res.status(500).json({ message: e.message });
    }
  });

  // Logout
  app.post("/api/auth/logout", (req, res) => {
    req.session.destroy(() => {
      res.json({ message: "Logged out" });
    });
  });

  // Get current user
  app.get("/api/auth/me", requireAuth, async (req, res) => {
    const user = await storage.getUser(req.session.userId!);
    if (!user) return res.status(404).json({ message: "User not found" });
    res.json(safeUser(user));
  });

  // ---- CITIES ----

  app.get("/api/cities", async (_req, res) => {
    try {
      const customCities = await storage.getCustomCities();
      const preset = LOCATIONS.filter(l => l !== "Other");
      const merged = Array.from(new Set([...preset, ...customCities])).sort((a, b) => a.localeCompare(b));
      res.json(merged);
    } catch (e: any) {
      res.status(500).json({ message: e.message });
    }
  });

  // ---- PROFILE ROUTES ----

  app.put("/api/profile", requireAuth, async (req, res) => {
    try {
      const updates = req.body;
      const isComplete = updates.name && updates.age && updates.gender &&
        updates.manai && updates.education && updates.location;
      const updated = await storage.updateUser(req.session.userId!, {
        ...updates,
        isProfileComplete: !!isComplete,
        isApproved: !!isComplete,
      });
      if (!updated) return res.status(404).json({ message: "User not found" });
      // Persist custom city so future users see it in the dropdown
      if (updates.location) {
        const presetSet = new Set(LOCATIONS);
        if (!presetSet.has(updates.location)) {
          await storage.addCustomCity(updates.location);
        }
      }
      res.json(safeUser(updated));
    } catch (e: any) {
      res.status(500).json({ message: e.message });
    }
  });

  // Send OTP to new phone number (for changing phone while logged in)
  app.post("/api/auth/send-phone-change-otp", requireAuth, async (req, res) => {
    try {
      const { newPhone } = req.body;
      if (!newPhone) return res.status(400).json({ message: "New phone number required" });
      const existing = await storage.getUserByPhone(newPhone.trim());
      if (existing) return res.status(409).json({ message: "This phone number is already registered" });
      const otp = await storage.generateOtp(newPhone.trim());
      res.json({ message: "OTP sent to new number", demoOtp: otp });
    } catch (e: any) {
      res.status(500).json({ message: e.message });
    }
  });

  // Verify OTP and change phone number
  app.put("/api/auth/change-phone", requireAuth, async (req, res) => {
    try {
      const { newPhone, otp } = req.body;
      if (!newPhone || !otp) return res.status(400).json({ message: "Phone and OTP required" });
      const valid = await storage.verifyOtp(newPhone.trim(), otp);
      if (!valid) return res.status(401).json({ message: "Invalid or expired OTP" });
      const existing = await storage.getUserByPhone(newPhone.trim());
      if (existing) return res.status(409).json({ message: "This phone number is already registered" });
      const updated = await storage.updateUser(req.session.userId!, { phone: newPhone.trim() });
      if (!updated) return res.status(404).json({ message: "User not found" });
      res.json(safeUser(updated));
    } catch (e: any) {
      res.status(500).json({ message: e.message });
    }
  });

  // Change password
  app.put("/api/auth/change-password", requireAuth, async (req, res) => {
    try {
      const { currentPassword, newPassword } = req.body;
      if (!newPassword || newPassword.length < 6) {
        return res.status(400).json({ message: "New password must be at least 6 characters" });
      }
      const user = await storage.getUser(req.session.userId!);
      if (!user) return res.status(404).json({ message: "User not found" });
      if (user.password && user.password !== currentPassword) {
        return res.status(401).json({ message: "Current password is incorrect" });
      }
      const updated = await storage.updateUser(req.session.userId!, { password: newPassword });
      if (!updated) return res.status(404).json({ message: "User not found" });
      res.json(safeUser(updated));
    } catch (e: any) {
      res.status(500).json({ message: e.message });
    }
  });

  app.get("/api/profile/:id", requireAuth, async (req, res) => {
    const user = await storage.getUser(req.params.id);
    if (!user) return res.status(404).json({ message: "User not found" });
    res.json(safeUser(user));
  });

  // Upload a profile photo (base64 data URL)
  app.post("/api/profile/photo", requireAuth, async (req, res) => {
    try {
      const { photoData } = req.body;
      if (!photoData || typeof photoData !== "string") {
        return res.status(400).json({ message: "photoData required" });
      }
      const user = await storage.getUser(req.session.userId!);
      if (!user) return res.status(404).json({ message: "User not found" });
      const current = user.profilePhotos || [];
      if (current.length >= 5) {
        return res.status(400).json({ message: "Maximum 5 photos allowed" });
      }
      const updated = await storage.updateUser(req.session.userId!, {
        profilePhotos: [...current, photoData],
      });
      if (!updated) return res.status(404).json({ message: "User not found" });
      res.json(safeUser(updated));
    } catch (e: any) {
      res.status(500).json({ message: e.message });
    }
  });

  // Remove a profile photo by index
  app.delete("/api/profile/photo/:index", requireAuth, async (req, res) => {
    try {
      const idx = parseInt(req.params.index);
      const user = await storage.getUser(req.session.userId!);
      if (!user) return res.status(404).json({ message: "User not found" });
      const photos = [...(user.profilePhotos || [])];
      if (idx < 0 || idx >= photos.length) {
        return res.status(400).json({ message: "Invalid photo index" });
      }
      photos.splice(idx, 1);
      const updated = await storage.updateUser(req.session.userId!, { profilePhotos: photos });
      if (!updated) return res.status(404).json({ message: "User not found" });
      res.json(safeUser(updated));
    } catch (e: any) {
      res.status(500).json({ message: e.message });
    }
  });

  // ---- BROWSE/SEARCH ROUTES ----

  app.get("/api/profiles", requireAuth, async (req, res) => {
    const { minAge, maxAge, religion, caste, manai, location, education } = req.query;
    const filters: any = {};

    // Enforce opposite gender server-side — users cannot override this
    const currentUser = await storage.getUser(req.session.userId!);
    if (currentUser?.gender === "Male") {
      filters.gender = "Female";
    } else if (currentUser?.gender === "Female") {
      filters.gender = "Male";
    }

    if (minAge) filters.minAge = parseInt(minAge as string);
    if (maxAge) filters.maxAge = parseInt(maxAge as string);
    if (religion) filters.religion = religion as string;
    if (caste) filters.caste = caste as string;
    if (manai) filters.manai = manai as string;
    if (location) filters.location = location as string;
    if (education) filters.education = education as string;

    const users = await storage.getApprovedUsers(Object.keys(filters).length ? filters : undefined);
    const filtered = users.filter(u => u.id !== req.session.userId).map(safeUser);
    res.json(filtered);
  });

  // ---- INTERESTS ROUTES ----

  app.post("/api/interests", requireAuth, async (req, res) => {
    try {
      const { toUserId } = req.body;
      if (!toUserId) return res.status(400).json({ message: "toUserId required" });
      const existing = await storage.getInterest(req.session.userId!, toUserId);
      if (existing) return res.status(409).json({ message: "Interest already sent" });
      const interest = await storage.sendInterest({ fromUserId: req.session.userId!, toUserId });
      res.json(interest);
    } catch (e: any) {
      res.status(500).json({ message: e.message });
    }
  });

  app.get("/api/interests/received", requireAuth, async (req, res) => {
    const interests = await storage.getReceivedInterests(req.session.userId!);
    res.json(interests);
  });

  app.get("/api/interests/sent", requireAuth, async (req, res) => {
    const interests = await storage.getSentInterests(req.session.userId!);
    res.json(interests);
  });

  app.put("/api/interests/:id", requireAuth, async (req, res) => {
    try {
      const { status } = req.body;
      if (!["accepted", "rejected"].includes(status)) {
        return res.status(400).json({ message: "Status must be accepted or rejected" });
      }
      const updated = await storage.updateInterestStatus(req.params.id, status);
      if (!updated) return res.status(404).json({ message: "Interest not found" });

      if (status === "accepted") {
        const existing = await storage.getMatchBetween(updated.fromUserId, updated.toUserId);
        if (!existing) {
          await storage.createMatch({ user1Id: updated.fromUserId, user2Id: updated.toUserId });
        }
      }
      res.json(updated);
    } catch (e: any) {
      res.status(500).json({ message: e.message });
    }
  });

  app.get("/api/interests/check/:toUserId", requireAuth, async (req, res) => {
    const interest = await storage.getInterest(req.session.userId!, req.params.toUserId);
    res.json({ interest: interest || null });
  });

  // ---- MATCHES ROUTES ----

  app.get("/api/matches", requireAuth, async (req, res) => {
    const matches = await storage.getMatchesForUser(req.session.userId!);
    res.json(matches);
  });

  // ---- MESSAGES ROUTES ----

  app.get("/api/messages/:matchId", requireAuth, async (req, res) => {
    const match = await storage.getMatch(req.params.matchId);
    if (!match) return res.status(404).json({ message: "Match not found" });
    if (match.user1Id !== req.session.userId && match.user2Id !== req.session.userId) {
      return res.status(403).json({ message: "Forbidden" });
    }
    await storage.markMessagesRead(req.params.matchId, req.session.userId!);
    const messages = await storage.getMessages(req.params.matchId);
    res.json(messages);
  });

  app.post("/api/messages", requireAuth, async (req, res) => {
    try {
      const { matchId, content } = req.body;
      if (!matchId || !content) return res.status(400).json({ message: "matchId and content required" });
      const match = await storage.getMatch(matchId);
      if (!match) return res.status(404).json({ message: "Match not found" });
      if (match.user1Id !== req.session.userId && match.user2Id !== req.session.userId) {
        return res.status(403).json({ message: "Forbidden" });
      }
      const msg = await storage.sendMessage({ matchId, senderId: req.session.userId!, content });
      const sender = await storage.getUser(req.session.userId!);
      res.json({ ...msg, sender: sender || null });
    } catch (e: any) {
      res.status(500).json({ message: e.message });
    }
  });

  // ---- FAVOURITES ROUTES ----

  app.post("/api/favourites", requireAuth, async (req, res) => {
    try {
      const { favouriteUserId } = req.body;
      if (!favouriteUserId) return res.status(400).json({ message: "favouriteUserId required" });
      const alreadyFav = await storage.isFavourite(req.session.userId!, favouriteUserId);
      if (alreadyFav) return res.status(409).json({ message: "Already in favourites" });
      const fav = await storage.addFavourite({ userId: req.session.userId!, favouriteUserId });
      res.json(fav);
    } catch (e: any) {
      res.status(500).json({ message: e.message });
    }
  });

  app.delete("/api/favourites/:userId", requireAuth, async (req, res) => {
    const removed = await storage.removeFavourite(req.session.userId!, req.params.userId);
    res.json({ removed });
  });

  app.get("/api/favourites", requireAuth, async (req, res) => {
    const favs = await storage.getFavourites(req.session.userId!);
    res.json(favs);
  });

  app.get("/api/favourites/check/:userId", requireAuth, async (req, res) => {
    const isFav = await storage.isFavourite(req.session.userId!, req.params.userId);
    res.json({ isFavourite: isFav });
  });

  // ---- REPORTS ROUTES ----

  app.post("/api/reports", requireAuth, async (req, res) => {
    try {
      const { reportedId, reason, description } = req.body;
      const report = await storage.createReport({
        reporterId: req.session.userId!, reportedId, reason, description,
      });
      res.json(report);
    } catch (e: any) {
      res.status(500).json({ message: e.message });
    }
  });

  // ---- ADMIN ROUTES ----

  app.get("/api/admin/stats", requireAdmin, async (req, res) => {
    const stats = await storage.getStats();
    res.json(stats);
  });

  app.get("/api/admin/users", requireAdmin, async (req, res) => {
    const users = await storage.getAllUsers();
    res.json(users.map(safeUser));
  });

  app.put("/api/admin/users/:id/approve", requireAdmin, async (req, res) => {
    const updated = await storage.updateUser(req.params.id, { isApproved: true, isBlocked: false });
    if (!updated) return res.status(404).json({ message: "User not found" });
    res.json(safeUser(updated));
  });

  app.put("/api/admin/users/:id/block", requireAdmin, async (req, res) => {
    const updated = await storage.updateUser(req.params.id, { isBlocked: true });
    if (!updated) return res.status(404).json({ message: "User not found" });
    res.json(safeUser(updated));
  });

  app.put("/api/admin/users/:id/unblock", requireAdmin, async (req, res) => {
    const updated = await storage.updateUser(req.params.id, { isBlocked: false });
    if (!updated) return res.status(404).json({ message: "User not found" });
    res.json(safeUser(updated));
  });

  app.delete("/api/admin/users/:id", requireAdmin, async (req, res) => {
    const removed = await storage.deleteUser(req.params.id);
    res.json({ removed });
  });

  app.get("/api/admin/reports", requireAdmin, async (req, res) => {
    const reports = await storage.getReports();
    res.json(reports);
  });

  app.put("/api/admin/reports/:id", requireAdmin, async (req, res) => {
    const { status } = req.body;
    const updated = await storage.updateReportStatus(req.params.id, status);
    if (!updated) return res.status(404).json({ message: "Report not found" });
    res.json(updated);
  });

  app.post("/api/admin/notify", requireAdmin, async (req, res) => {
    const { title, message } = req.body;
    if (!title || !message) return res.status(400).json({ message: "Title and message required" });
    res.json({ success: true, message: `Notification sent: "${title}"` });
  });

  app.put("/api/admin/users/:id/plan", requireAdmin, async (req, res) => {
    const { plan } = req.body;
    if (!["free", "silver", "gold"].includes(plan)) {
      return res.status(400).json({ message: "Invalid plan. Must be free, silver, or gold." });
    }
    const updated = await storage.updateUser(req.params.id, { plan });
    if (!updated) return res.status(404).json({ message: "User not found" });
    res.json(safeUser(updated));
  });

  // Admin: verify government document
  app.put("/api/admin/users/:id/verify-doc", requireAdmin, async (req, res) => {
    try {
      const updated = await storage.updateUser(req.params.id, { govtDocVerified: true });
      if (!updated) return res.status(404).json({ message: "User not found" });
      res.json(safeUser(updated));
    } catch (e: any) {
      res.status(500).json({ message: e.message });
    }
  });

  // Admin: reject/un-verify government document
  app.put("/api/admin/users/:id/reject-doc", requireAdmin, async (req, res) => {
    try {
      const updated = await storage.updateUser(req.params.id, { govtDocVerified: false, govtDocUrl: null });
      if (!updated) return res.status(404).json({ message: "User not found" });
      res.json(safeUser(updated));
    } catch (e: any) {
      res.status(500).json({ message: e.message });
    }
  });

  // ---- PLAN / PHONE REVEAL ROUTES ----

  app.post("/api/plan/reveal-phone/:profileId", requireAuth, async (req, res) => {
    const viewerId = req.session.userId!;
    const { profileId } = req.params;

    const viewer = await storage.getUser(viewerId);
    if (!viewer) return res.status(404).json({ message: "User not found" });

    const profile = await storage.getUser(profileId);
    if (!profile) return res.status(404).json({ message: "Profile not found" });

    const plan = viewer.plan ?? "free";
    const viewedIds = viewer.mobileViewedIds ?? [];

    if (plan === "free") {
      return res.status(403).json({
        message: "Upgrade to Silver or Gold to view phone numbers.",
        code: "UPGRADE_REQUIRED",
      });
    }

    // Already viewed — just return phone
    if (viewedIds.includes(profileId)) {
      return res.json({ phone: profile.phone });
    }

    if (plan === "silver") {
      const limit = 10;
      if (viewedIds.length >= limit) {
        return res.status(403).json({
          message: `Silver plan allows viewing ${limit} phone numbers. Upgrade to Gold for unlimited access.`,
          code: "SILVER_LIMIT_REACHED",
          limit,
          used: viewedIds.length,
        });
      }
    }

    // Record the view and return phone
    await storage.recordPhoneView(viewerId, profileId);
    res.json({ phone: profile.phone });
  });

  app.get("/api/plan/status", requireAuth, async (req, res) => {
    const user = await storage.getUser(req.session.userId!);
    if (!user) return res.status(404).json({ message: "User not found" });
    const viewedCount = (user.mobileViewedIds ?? []).length;
    res.json({
      plan: user.plan ?? "free",
      mobileViewedCount: viewedCount,
      mobileViewedIds: user.mobileViewedIds ?? [],
    });
  });

  return httpServer;
}
