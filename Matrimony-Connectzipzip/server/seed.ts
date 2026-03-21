import { MemStorage } from "./storage";
import { isFirebaseAdminReady } from "./firebase-admin";
import type { IStorage } from "./storage";
import type { User, Interest, Match, Message } from "@shared/schema";

export async function seedDatabase(storageIn: IStorage) {
  if (isFirebaseAdminReady()) {
    console.log("[seed] FirestoreStorage detected — ensuring admin user exists");
    const existing = await storageIn.getAdminUser();
    if (!existing) {
      const adminUser = await storageIn.createUser({
        phone: "+910000000000",
        name: "Admin",
        password: process.env.ADMIN_PASSWORD || "admin@123",
        email: "admin@24manai.com",
      } as any);
      await storageIn.updateUser(adminUser.id, {
        role: "admin",
        plan: "gold",
        isApproved: true,
        isBlocked: false,
      });
      console.log("[seed] Admin user created in Firestore");
    } else {
      console.log("[seed] Admin user already exists in Firestore");
    }
    return;
  }
  const storage = storageIn as MemStorage;
  const existing = await storage.getAllUsers();
  if (existing.length > 0) return;

  const now = new Date();
  const yesterday = new Date(now.getTime() - 86400000);
  const twoDaysAgo = new Date(now.getTime() - 2 * 86400000);

  const users: User[] = [
    {
      id: "user-admin-1",
      phone: "+918000000000",
      email: "admin@24manai.com",
      password: "admin123",
      name: "Admin",
      age: null, gender: null, dateOfBirth: null, manai: null,
      religion: null, caste: null, subcaste: null, education: null,
      occupation: null, salary: null, location: null, about: null,
      height: null, weight: null, eatingHabits: null,
      horoscopeUrl: null, profilePhotos: [],
      govtDocUrl: null, govtDocVerified: false,
      isApproved: true, isBlocked: false, isProfileComplete: false,
      role: "admin", plan: "gold", mobileViewedIds: [], createdAt: twoDaysAgo,
    },
    {
      id: "user-1",
      phone: "+919876543210",
      email: "karthik@example.com",
      name: "Karthik TC",
      password: null,
      age: 30, gender: "Male", dateOfBirth: "1994-03-15",
      manai: "Kandadai Manai",
      religion: "Hindu", caste: "24 Manai Telugu Chettiar", subcaste: "",
      education: "MBA", occupation: "Business Manager", salary: "₹10–20 LPA",
      location: "Chennai", height: "5'10\"", weight: "75 kg", eatingHabits: "Vegetarian",
      about: "Family-oriented businessman from a traditional Telugu Chettiar family. Love music and cricket. Looking for a cultured and educated life partner from our community.",
      horoscopeUrl: null, profilePhotos: ["/images/profile-m1.jpg"],
      govtDocUrl: "aadhaar-user-1.pdf", govtDocVerified: true,
      isApproved: true, isBlocked: false, isProfileComplete: true,
      role: "user", plan: "free", mobileViewedIds: [], createdAt: twoDaysAgo,
    },
    {
      id: "user-2",
      phone: "+919876543211",
      email: "anu@example.com",
      name: "Anu TC",
      password: null,
      age: 25, gender: "Female", dateOfBirth: "1999-07-20",
      manai: "Parameswarar Manai",
      religion: "Hindu", caste: "24 Manai Telugu Chettiar", subcaste: "",
      education: "B.E / B.Tech", occupation: "Software Engineer", salary: "₹5–10 LPA",
      location: "Chennai", height: "5'4\"", weight: "55 kg", eatingHabits: "Vegetarian",
      about: "Software engineer with a passion for Bharatanatyam and classical music. From a respected Telugu Chettiar family. Looking for a well-educated and family-oriented partner.",
      horoscopeUrl: null, profilePhotos: ["/images/profile-f1.jpg"],
      govtDocUrl: "aadhaar-user-2.pdf", govtDocVerified: true,
      isApproved: true, isBlocked: false, isProfileComplete: true,
      role: "user", plan: "free", mobileViewedIds: [], createdAt: twoDaysAgo,
    },
    {
      id: "user-3",
      phone: "+919876543212",
      email: "pravin@example.com",
      name: "Pravin TC",
      password: null,
      age: 29, gender: "Male", dateOfBirth: "1995-11-10",
      manai: "Pillaiyar Manai",
      religion: "Hindu", caste: "24 Manai Telugu Chettiar", subcaste: "",
      education: "B.E / B.Tech", occupation: "Civil Engineer", salary: "₹5–10 LPA",
      location: "Bangalore", height: "5'8\"", weight: "70 kg", eatingHabits: "Occasionally Non-Veg",
      about: "Civil engineer working in Bangalore. Traditional values with a modern outlook. Enjoy reading, travel and family time. Seeking a compatible partner from our community.",
      horoscopeUrl: null, profilePhotos: ["/images/profile-m2.jpg"],
      govtDocUrl: "aadhaar-user-3.pdf", govtDocVerified: false,
      isApproved: true, isBlocked: false, isProfileComplete: true,
      role: "user", plan: "free", mobileViewedIds: [], createdAt: yesterday,
    },
    {
      id: "user-4",
      phone: "+919876543213",
      email: "varshini@example.com",
      name: "Varshini TC",
      password: null,
      age: 26, gender: "Female", dateOfBirth: "1998-05-18",
      manai: "Murugan Manai",
      religion: "Hindu", caste: "24 Manai Telugu Chettiar", subcaste: "",
      education: "B.E / B.Tech", occupation: "IT Professional", salary: "₹5–10 LPA",
      location: "Bangalore", height: "5'3\"", weight: "55 kg", eatingHabits: "Vegetarian",
      about: "IT professional passionate about technology and culture. Active participant in community events. Looking for a well-settled and responsible life partner.",
      horoscopeUrl: null, profilePhotos: ["/images/profile-f2.jpg"],
      govtDocUrl: null, govtDocVerified: false,
      isApproved: true, isBlocked: false, isProfileComplete: true,
      role: "user", plan: "free", mobileViewedIds: [], createdAt: yesterday,
    },
    {
      id: "user-5",
      phone: "+919876543214",
      email: "rajan@example.com",
      name: "Rajan TC",
      password: null,
      age: 32, gender: "Male", dateOfBirth: "1992-09-25",
      manai: "Thirumala Manai",
      religion: "Hindu", caste: "24 Manai Telugu Chettiar", subcaste: "",
      education: "MBA", occupation: "Business Owner", salary: "₹20–50 LPA",
      location: "Coimbatore", height: "5'11\"", weight: "80 kg", eatingHabits: "Non-Vegetarian",
      about: "Running a successful textile export business in Coimbatore. Strong community ties and traditional upbringing. Looking for an educated partner who values family and traditions.",
      horoscopeUrl: null, profilePhotos: ["/images/profile-m3.jpg"],
      govtDocUrl: "aadhaar-user-5.pdf", govtDocVerified: true,
      isApproved: true, isBlocked: false, isProfileComplete: true,
      role: "user", plan: "free", mobileViewedIds: [], createdAt: yesterday,
    },
    {
      id: "user-6",
      phone: "+919876543215",
      email: "meena@example.com",
      name: "Meena TC",
      password: null,
      age: 24, gender: "Female", dateOfBirth: "2000-02-14",
      manai: "Periyanayagi Manai",
      religion: "Hindu", caste: "24 Manai Telugu Chettiar", subcaste: "",
      education: "B.Com", occupation: "CA Student", salary: "Below ₹2 LPA",
      location: "Chennai", height: "5'2\"", weight: "50 kg", eatingHabits: "Vegetarian",
      about: "Pursuing Chartered Accountancy. Love Kolam, cooking and cultural activities. A traditional girl with ambition. Seeking a kind and responsible partner from our community.",
      horoscopeUrl: null, profilePhotos: ["/images/profile-f3.jpg"],
      govtDocUrl: "aadhaar-user-6.pdf", govtDocVerified: false,
      isApproved: true, isBlocked: false, isProfileComplete: true,
      role: "user", plan: "free", mobileViewedIds: [], createdAt: now,
    },
    {
      id: "user-7",
      phone: "+919876543216",
      email: "selvam@example.com",
      name: "Selvam TC",
      password: null,
      age: 27, gender: "Male", dateOfBirth: "1997-08-30",
      manai: "Kailasam Manai",
      religion: "Hindu", caste: "24 Manai Telugu Chettiar", subcaste: "",
      education: "M.Sc", occupation: "Bank Officer", salary: "₹5–10 LPA",
      location: "Madurai", height: "5'7\"", weight: "65 kg", eatingHabits: "Vegetarian",
      about: "Bank officer with stable career. Deeply rooted in our Telugu Chettiar traditions. Looking for a homely and educated life partner.",
      horoscopeUrl: null, profilePhotos: ["/images/profile-m4.jpg"],
      govtDocUrl: "aadhaar-user-7.pdf", govtDocVerified: true,
      isApproved: true, isBlocked: false, isProfileComplete: true,
      role: "user", plan: "gold", mobileViewedIds: [], createdAt: now,
    },
    {
      id: "user-8",
      phone: "+919999999999",
      email: "demo@24manai.com",
      name: "Demo User",
      password: null,
      age: 28, gender: "Male", dateOfBirth: "1996-06-01",
      manai: "Sivan Manai",
      religion: "Hindu", caste: "24 Manai Telugu Chettiar", subcaste: "",
      education: "B.E / B.Tech", occupation: "Software Developer", salary: "₹10–20 LPA",
      location: "Chennai", height: "5'9\"", weight: "70 kg", eatingHabits: "Eggetarian",
      about: "Demo account for testing the 24 Manai Telugu Chettiar Matrimony app.",
      horoscopeUrl: null, profilePhotos: ["/images/profile-m5.jpg"],
      govtDocUrl: "aadhaar-user-8.pdf", govtDocVerified: true,
      isApproved: true, isBlocked: false, isProfileComplete: true,
      role: "user", plan: "gold", mobileViewedIds: [], createdAt: now,
    },
    {
      id: "user-raja",
      phone: "+919443294367",
      email: null,
      name: "Raja TC",
      password: "123456",
      age: 30, gender: "Male", dateOfBirth: "1994-06-15",
      manai: "8 Veedu",
      religion: "Hindu", caste: "24 Manai Telugu Chettiar", subcaste: "",
      education: "B.E / B.Tech", occupation: "Business Manager", salary: "₹10–20 LPA",
      location: "Chennai", height: "5'9\"", weight: "72 kg", eatingHabits: "Vegetarian",
      about: "A sincere and family-oriented person from the 24 Manai Telugu Chettiar community. I value tradition, respect elders and believe in building a happy family. Looking for a compatible, educated and cultured life partner from our community.",
      horoscopeUrl: null, profilePhotos: [],
      govtDocUrl: null, govtDocVerified: false,
      isApproved: true, isBlocked: false, isProfileComplete: true,
      role: "user", plan: "free", mobileViewedIds: [], createdAt: now,
    },
    {
      id: "user-9",
      phone: "+919876543218",
      email: "pending@example.com",
      name: "Lakshmi TC",
      password: null,
      age: 23, gender: "Female", dateOfBirth: "2001-12-05",
      manai: "Vishnu Manai",
      religion: "Hindu", caste: "24 Manai Telugu Chettiar", subcaste: "",
      education: "B.Sc", occupation: "Graphic Designer", salary: "₹2–5 LPA",
      location: "Tiruchirappalli", height: "5'1\"", weight: "48 kg", eatingHabits: "Vegetarian",
      about: "Creative designer with a passion for arts and crafts. Looking for a supportive partner who appreciates both tradition and creativity.",
      horoscopeUrl: null, profilePhotos: [],
      govtDocUrl: "aadhaar-user-9.pdf", govtDocVerified: false,
      isApproved: false, isBlocked: false, isProfileComplete: true,
      role: "user", plan: "free", mobileViewedIds: [], createdAt: now,
    },
  ];

  for (const user of users) {
    storage.seedUser(user);
  }

  const interestData: Interest[] = [
    { id: "interest-1", fromUserId: "user-8", toUserId: "user-1", status: "pending", createdAt: yesterday },
    { id: "interest-2", fromUserId: "user-2", toUserId: "user-8", status: "accepted", createdAt: twoDaysAgo },
    { id: "interest-3", fromUserId: "user-8", toUserId: "user-3", status: "rejected", createdAt: twoDaysAgo },
    { id: "interest-4", fromUserId: "user-4", toUserId: "user-8", status: "pending", createdAt: now },
  ];

  for (const interest of interestData) {
    storage.seedInterest(interest);
  }

  storage.seedMatch({ id: "match-1", user1Id: "user-8", user2Id: "user-2", createdAt: twoDaysAgo });

  const messageData: Message[] = [
    { id: "msg-1", matchId: "match-1", senderId: "user-2", content: "Vanakkam! I noticed we matched. Would love to know more about you!", isRead: true, createdAt: new Date(twoDaysAgo.getTime() + 3600000) },
    { id: "msg-2", matchId: "match-1", senderId: "user-8", content: "Vanakkam Anu! Thanks for connecting. Your profile is very impressive. Which Manai are you from?", isRead: true, createdAt: new Date(twoDaysAgo.getTime() + 7200000) },
    { id: "msg-3", matchId: "match-1", senderId: "user-2", content: "I'm from Parameswarar Manai. Which Manai are you from? Also, tell me about your work!", isRead: true, createdAt: new Date(yesterday.getTime() + 3600000) },
    { id: "msg-4", matchId: "match-1", senderId: "user-8", content: "I'm from Sivan Manai! I work as a software developer in Chennai. Would love to continue this conversation.", isRead: false, createdAt: new Date(yesterday.getTime() + 7200000) },
  ];

  for (const msg of messageData) {
    storage.seedMessage(msg);
  }
}
