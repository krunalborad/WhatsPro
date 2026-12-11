import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();
const rnd = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;
const pick = (a) => a[rnd(0, a.length - 1)];
const DAY = 864e5, now = Date.now();

const NAMES = ["Aarav Singh","Ishita Verma","Kabir Joshi","Ananya Rao","Vivaan Shah","Diya Nair","Arjun Kulkarni","Meera Iyer","Rohit Desai","Pooja Bansal","Karan Malhotra","Tanvi Pillai","Siddharth Jain","Riya Chopra","Aditya Menon","Kavya Reddy","Nikhil Bhatt","Shreya Ghosh","Manish Tiwari","Simran Kaur","Varun Agarwal","Aisha Khan","Harsh Patel","Nisha Thakur","Yash Mehra","Pallavi Naik","Dev Sharma","Anjali Mishra","Rahul Saxena","Sanya Arora","Vikram Rathore","Bhavna Shetty","Gaurav Pandey","Kritika Sen","Mohit Yadav","Tara Fernandes","Ayaan Qureshi","Jhanvi Gill","Omkar Patil","Lavanya Das"];
const QUESTIONS = ["Do you have facial for tomorrow?","What are your bridal packages?","Can I book an appointment?","What are your timings?","How much is a haircut?","Do you do hair spa?","Where are you located?","Is keratin treatment available?","Can I get a manicure today?","Do you offer wedding makeup?"];
const REPLIES = ["Yes! We have availability at 4 PM. Would you like to book it?","Our bridal packages start at ₹12,000 and include makeup, hair and draping.","Sure! Which day and time suits you?","We're open 10 AM to 8 PM, Monday to Saturday.","A haircut starts at ₹500. Want me to book a slot?"];
const TYPES = [["TEXT",65],["IMAGE",20],["DOCUMENT",10],["OTHER",5]];
const typeOf = () => { let r = rnd(1, 100), s = 0; for (const [t, w] of TYPES) { s += w; if (r <= s) return t; } return "TEXT"; };
const phone = (i) => `91${"9" + String(100000000 + i * 7919)}`;

async function main() {
  await prisma.business.deleteMany();
  const biz = await prisma.business.create({
    data: {
      name: "StyleAura Salon", plan: "FREE", waNumber: "+91 98765 43210", monthlyGoal: 2000,
      knowledge: `StyleAura Salon, Mumbai. Open Mon-Sat 10 AM - 8 PM, closed Sunday.
Services & prices: Haircut from Rs 500, Hair spa Rs 1,500, Keratin treatment from Rs 4,500, Facial from Rs 1,200, Manicure Rs 600, Pedicure Rs 800.
Bridal makeup packages from Rs 12,000 (makeup + hair + draping), trial session Rs 2,000.
Appointments are booked in 1-hour slots. Payment: UPI, cards, cash. Address: 2nd Floor, Linking Road, Bandra West, Mumbai.`,
      users: { create: { email: "rohan@styleaura.in", name: "Rohan Mehta", passwordHash: await bcrypt.hash("demo1234", 10) } },
    },
  });
  const bid = biz.id;

  await prisma.automation.createMany({ data: [
    { businessId: bid, name: "Welcome greeting", trigger: "FIRST_MESSAGE", keywords: [], reply: "Hi {{name}}! 👋 Welcome to StyleAura Salon. How can we help you today?", hits: 412 },
    { businessId: bid, name: "Price list", keywords: ["price", "cost", "rate", "how much"], reply: "Haircut ₹500 • Hair spa ₹1,500 • Facial ₹1,200 • Keratin from ₹4,500. Want to book?", hits: 286 },
    { businessId: bid, name: "Timings & location", keywords: ["timing", "hours", "open", "location", "address"], reply: "We're open Mon–Sat, 10 AM–8 PM at Linking Road, Bandra West 📍", hits: 198 },
    { businessId: bid, name: "Bridal packages", keywords: ["bridal", "wedding"], reply: "Bridal packages start at ₹12,000 (makeup + hair + draping) 💍 Reply 'book' for a free consult!", hits: 143 },
  ] });
  await prisma.template.createMany({ data: [
    { businessId: bid, name: "Diwali offer", category: "MARKETING", body: "Hi {{name}}! ✨ Diwali special: 20% off on facials & hair spa this week at StyleAura. Reply BOOK to reserve a slot." },
    { businessId: bid, name: "Appointment reminder", category: "UTILITY", body: "Hi {{name}}, a reminder of your appointment at StyleAura tomorrow. Reply YES to confirm." },
    { businessId: bid, name: "Feedback request", category: "UTILITY", body: "Thanks for visiting StyleAura, {{name}}! How was your experience? Reply with a rating 1-5." },
    { businessId: bid, name: "Bridal consult", category: "MARKETING", body: "Planning your big day, {{name}}? 💍 Book a free bridal consultation this month." },
  ] });
  await prisma.campaign.create({ data: { businessId: bid, name: "Monsoon hair care", body: "Hi {{name}}! Monsoon hair spa offer inside 🌧️", status: "DONE", total: 36, sent: 35, failed: 1, createdAt: new Date(now - 12 * DAY) } });

  // contacts + 60 days of conversations (so "vs last month" comparisons have data)
  const msgs = [], convs = [];
  for (let i = 0; i < NAMES.length; i++) {
    const created = new Date(now - rnd(0, 59) * DAY - rnd(0, DAY));
    const contact = await prisma.contact.create({ data: { businessId: bid, name: NAMES[i], phone: phone(i), tags: [pick(["lead", "regular", "vip", "bridal"])], optedIn: Math.random() > 0.1, createdAt: created } });
    const n = rnd(2, 7), times = Array.from({ length: n }, () => created.getTime() + rnd(0, Math.max(1, now - created.getTime() - 3600e3))).sort();
    const conv = await prisma.conversation.create({ data: { businessId: bid, contactId: contact.id, lastMessageAt: new Date(times[n - 1]), lastMessageText: "Thanks!", unread: i < 7 ? 1 : 0, starred: i % 11 === 0 } });
    for (const t of times) {
      const type = typeOf();
      msgs.push({ businessId: bid, conversationId: conv.id, direction: "IN", type, body: type === "TEXT" ? pick(QUESTIONS) : `[${type.toLowerCase()}]`, status: "DELIVERED", createdAt: new Date(t) });
      const ms = rnd(15000, 70000);
      msgs.push({ businessId: bid, conversationId: conv.id, direction: "OUT", body: pick(REPLIES), automated: Math.random() < 0.7, status: "READ", responseMs: ms, createdAt: new Date(t + ms) });
    }
  }

  // the five "hero" chats you see at the top of the dashboard
  const hero = [
    ["Priya Sharma", 2, "Do you have facial for tomorrow?"], ["Rahul Mehta", 5, "What are your bridal packages?"], ["Neha Gupta", 8, "Thanks! 😊"],
    ["Amit Patel", 12, "Can I book an appointment?"], ["Sneha Kapoor", 15, "Perfect, see you tomorrow!"],
  ];
  for (let i = 0; i < hero.length; i++) {
    const [name, mins, text] = hero[i], at = now - mins * 60e3;
    const contact = await prisma.contact.create({ data: { businessId: bid, name, phone: phone(100 + i), tags: ["lead"], createdAt: new Date(now - (i + 1) * DAY) } });
    const conv = await prisma.conversation.create({ data: { businessId: bid, contactId: contact.id, lastMessageAt: new Date(at), lastMessageText: text, unread: 1 } });
    if (i === 0) {
      const chat = [["IN", "Do you have facial for tomorrow?", false, 5], ["OUT", "Yes! We have availability at 4 PM. Would you like to book it?", false, 4], ["IN", "Yes, please. 😊", false, 3], ["OUT", "Booking confirmation message", true, 2]];
      chat.forEach(([direction, body, automated, m]) => msgs.push({ businessId: bid, conversationId: conv.id, direction, body, automated, status: "DELIVERED", createdAt: new Date(now - m * 60e3) }));
    } else msgs.push({ businessId: bid, conversationId: conv.id, direction: "IN", body: text, status: "DELIVERED", createdAt: new Date(at) });
  }
  for (let i = 0; i < msgs.length; i += 1000) await prisma.message.createMany({ data: msgs.slice(i, i + 1000) });

  const c0 = await prisma.contact.findFirst({ where: { businessId: bid } });
  await prisma.order.createMany({ data: [
    { businessId: bid, contactId: c0.id, code: "ORD1001", status: "OUT_FOR_DELIVERY", total: 2400 },
    { businessId: bid, contactId: c0.id, code: "ORD1002", status: "PACKED", total: 1800 },
  ] });
  await prisma.appointment.create({ data: { businessId: bid, contactId: c0.id, service: "Facial", startsAt: new Date(now + DAY) } });

  console.log(`Seeded ${NAMES.length + 5} contacts, ${msgs.length} messages.\nLogin: rohan@styleaura.in / demo1234`);
}
main().finally(() => prisma.$disconnect());
