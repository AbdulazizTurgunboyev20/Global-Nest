import { PrismaClient } from "@prisma/client";
import * as bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const categories = ["Furniture", "Electronics", "Kitchen", "HomeAppliances", "Decorations", "Other"] as const;
const countries = [
  "Germany",
  "United Kingdom",
  "Netherlands",
  "Spain",
  "France",
  "United States",
  "Canada",
  "Australia",
];
const citiesByCountry: Record<string, string[]> = {
  Germany: ["Berlin", "Munich", "Hamburg", "Cologne", "Frankfurt"],
  "United Kingdom": ["London", "Manchester", "Edinburgh", "Birmingham", "Bristol"],
  Netherlands: ["Amsterdam", "Rotterdam", "The Hague", "Utrecht"],
  Spain: ["Barcelona", "Madrid", "Valencia", "Seville"],
  France: ["Paris", "Lyon", "Marseille", "Toulouse"],
  "United States": ["New York", "Los Angeles", "Chicago", "San Francisco"],
  Canada: ["Toronto", "Vancouver", "Montreal"],
  Australia: ["Sydney", "Melbourne", "Brisbane"],
};

const listingTemplates = [
  { title: "IKEA KALLAX Shelf Unit", desc: "White 5x5, great condition. Disassembled, pick up only.", price: 45, cat: "Furniture" },
  { title: "Samsung 55\" Smart TV", desc: "4K UHD, 2 years old. Remote and cables included.", price: 280, cat: "Electronics" },
  { title: "Nespresso Vertuo Plus", desc: "With milk frother. Used 1 year.", price: 85, cat: "Kitchen" },
  { title: "Dyson V11 Cordless Vacuum", desc: "All attachments. Works perfectly.", price: 220, cat: "HomeAppliances" },
  { title: "Set of 4 Framed Prints", desc: "Abstract art, 40x50cm each.", price: 60, cat: "Decorations" },
  { title: "Office Desk with Drawer", desc: "Solid wood, 120x60cm. Minor scratches.", price: 120, cat: "Furniture" },
  { title: "JBL Charge 4 Speaker", desc: "Waterproof. Like new.", price: 55, cat: "Electronics" },
  { title: "Dining Table + 4 Chairs", desc: "Scandinavian style. Table 140x80cm.", price: 350, cat: "Furniture" },
  { title: "Samsung Microwave 23L", desc: "800W. Good working order.", price: 40, cat: "HomeAppliances" },
  { title: "Glass Coffee Table", desc: "Metal frame. Modern design.", price: 75, cat: "Furniture" },
  { title: "Sofa Bed", desc: "Gray fabric, barely used. Must collect.", price: 200, cat: "Furniture" },
  { title: "MacBook Pro 13\" 2020", desc: "M1, 8GB RAM. No dents.", price: 750, cat: "Electronics" },
  { title: "Toaster + Kettle Set", desc: "Dualit style. Both work.", price: 35, cat: "Kitchen" },
  { title: "Washing Machine", desc: "Bosch 8kg. 3 years old.", price: 180, cat: "HomeAppliances" },
  { title: "Floor Lamp", desc: "Industrial style. Adjustable.", price: 45, cat: "Decorations" },
  { title: "Bookshelf 5-Tier", desc: "Pine wood. Sturdy.", price: 55, cat: "Furniture" },
  { title: "iPad Air 4th Gen", desc: "64GB WiFi. With case.", price: 320, cat: "Electronics" },
  { title: "Cutlery Set 24pc", desc: "Stainless steel. Dishwasher safe.", price: 25, cat: "Kitchen" },
  { title: "Dehumidifier", desc: "12L. Quiet. 2 years use.", price: 65, cat: "HomeAppliances" },
  { title: "Wall Mirror Round", desc: "60cm diameter. With fixings.", price: 30, cat: "Decorations" },
  { title: "Bed Frame Double", desc: "Slatted. No mattress.", price: 80, cat: "Furniture" },
  { title: "Monitor 27\" Dell", desc: "1080p. HDMI. Good condition.", price: 95, cat: "Electronics" },
  { title: "Coffee Machine Filter", desc: "Philips. Used 6 months.", price: 28, cat: "Kitchen" },
  { title: "Iron + Board", desc: "Steam iron. Foldable board.", price: 22, cat: "HomeAppliances" },
  { title: "Plant Pots Set of 3", desc: "Terracotta. Various sizes.", price: 18, cat: "Decorations" },
  { title: "Wardrobe 2-Door", desc: "White. 180cm wide. Assembly required.", price: 120, cat: "Furniture" },
  { title: "Headphones Sony WH-1000XM3", desc: "Noise cancelling. Case included.", price: 140, cat: "Electronics" },
  { title: "Pots and Pans Set", desc: "Non-stick. 5 pieces.", price: 42, cat: "Kitchen" },
  { title: "Hair Dryer", desc: "Dyson Supersonic clone. Works well.", price: 35, cat: "HomeAppliances" },
  { title: "Rug 160x230cm", desc: "Neutral gray. Low pile.", price: 65, cat: "Decorations" },
  { title: "Desk Chair Ergonomic", desc: "Mesh back. Height adjustable.", price: 90, cat: "Furniture" },
  { title: "Keyboard + Mouse Logitech", desc: "Wireless. For PC/Mac.", price: 38, cat: "Electronics" },
  { title: "Blender", desc: "800W. Glass jug. Good condition.", price: 32, cat: "Kitchen" },
  { title: "Fan Heater", desc: "2kW. Thermostat. Safe tip-over.", price: 28, cat: "HomeAppliances" },
  { title: "Cushions Set of 4", desc: "Gray and white. Washable covers.", price: 24, cat: "Decorations" },
  { title: "TV Stand", desc: "Oak effect. Storage below.", price: 70, cat: "Furniture" },
  { title: "Webcam HD", desc: "1080p. Built-in mic.", price: 45, cat: "Electronics" },
  { title: "Wine Rack", desc: "Metal. Holds 12 bottles.", price: 26, cat: "Kitchen" },
  { title: "Air Fryer", desc: "5L capacity. Used 1 year.", price: 55, cat: "HomeAppliances" },
  { title: "Fairy Lights 20m", desc: "Warm white. Battery or USB.", price: 12, cat: "Decorations" },
  { title: "Side Table", desc: "Nested pair. Light wood.", price: 38, cat: "Furniture" },
  { title: "Echo Dot 4th Gen", desc: "Alexa. Charcoal.", price: 30, cat: "Electronics" },
  { title: "Chopping Boards Set", desc: "Bamboo. 3 sizes.", price: 18, cat: "Kitchen" },
  { title: "Electric Blanket", desc: "Single. Washable.", price: 25, cat: "HomeAppliances" },
  { title: "Photo Frames Mixed", desc: "Wood and metal. 5 frames.", price: 22, cat: "Decorations" },
  { title: "Shoe Rack", desc: "5 tiers. Metal. Slim.", price: 28, cat: "Furniture" },
  { title: "USB-C Hub", desc: "7-in-1. HDMI, SD. Used 6 months.", price: 35, cat: "Electronics" },
  { title: "Knife Block Set", desc: "6 knives. Wood block.", price: 48, cat: "Kitchen" },
  { title: "Alarm Clock", desc: "Digital. Radio. USB charge.", price: 15, cat: "HomeAppliances" },
  { title: "Vase Ceramic", desc: "White. 25cm. Minimal.", price: 18, cat: "Decorations" },
  { title: "Drying Rack", desc: "Foldable. Wall mount optional.", price: 20, cat: "Other" },
];

async function main() {
  const hashed = await bcrypt.hash("password123", 12);

  const admin = await prisma.user.upsert({
    where: { email: "admin@globalnest.com" },
    update: {},
    create: {
      email: "admin@globalnest.com",
      password: hashed,
      name: "Admin",
      isAdmin: true,
    },
  });

  const userEmails = [
    "sarah@example.com",
    "marc@example.com",
    "julia@example.com",
    "david@example.com",
    "anna@example.com",
    "peter@example.com",
    "lisa@example.com",
    "tom@example.com",
    "emma@example.com",
  ];
  const userNames = ["Sarah", "Marc", "Julia", "David", "Anna", "Peter", "Lisa", "Tom", "Emma"];
  const users = [admin];
  for (let i = 0; i < userEmails.length; i++) {
    const u = await prisma.user.upsert({
      where: { email: userEmails[i] },
      update: {},
      create: {
        email: userEmails[i],
        password: hashed,
        name: userNames[i],
      },
    });
    users.push(u);
  }

  const existingListings = await prisma.listing.count();
  if (existingListings === 0) {
    for (let i = 0; i < 50; i++) {
      const t = listingTemplates[i % listingTemplates.length];
      const country = countries[i % countries.length];
      const cities = citiesByCountry[country] ?? ["Other"];
      const city = cities[i % cities.length];
      const userId = users[(i % users.length) + 1]?.id ?? users[1].id;
      await prisma.listing.create({
        data: {
          title: t.title,
          description: t.desc,
          price: t.price,
          category: t.cat as "Furniture" | "Electronics" | "Kitchen" | "HomeAppliances" | "Decorations" | "Other",
          country,
          city,
          images: "[]",
          isFeatured: i < 5,
          userId,
        },
      });
    }
    console.log("Created 50 listings.");
  }

  console.log("Seed done.");
  console.log("Admin: admin@globalnest.com / password123");
  console.log("Users: sarah@example.com … emma@example.com / password123");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
