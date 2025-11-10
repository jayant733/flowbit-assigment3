import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  // clean existing data
  await prisma.payment.deleteMany();
  await prisma.lineItem.deleteMany();
  await prisma.invoice.deleteMany();
  await prisma.vendor.deleteMany();

  // --- Vendors ---
  const techVendor = await prisma.vendor.create({
    data: {
      name: "Tech Supplies Ltd",
      email: "contact@techsupplies.com",
      taxId: "GST-TSL-1001",
    },
  });

  const softwareVendor = await prisma.vendor.create({
    data: {
      name: "CloudSoft Solutions",
      email: "support@cloudsoft.io",
      taxId: "GST-CS-2031",
    },
  });

  const stationeryVendor = await prisma.vendor.create({
    data: {
      name: "Stationery World",
      email: "info@stationeryworld.com",
      taxId: "GST-SW-9081",
    },
  });

  // --- Invoices + LineItems + Payments ---

  // 1️⃣ Tech Supplies
  const inv1 = await prisma.invoice.create({
    data: {
      number: "INV-1001",
      amount: 1500,
      status: "PAID",
      date: new Date("2025-09-10"),
      vendorId: techVendor.id,
      lineItems: {
        create: [
          {
            description: "Printer Cartridges",
            quantity: 3,
            price: 500,
            total: 1500,
          },
        ],
      },
      payments: {
        create: [
          {
            amount: 1500,
            paymentDate: new Date("2025-09-15"),
            method: "Credit Card",
          },
        ],
      },
    },
  });

  // 2️⃣ CloudSoft
  const inv2 = await prisma.invoice.create({
    data: {
      number: "INV-1002",
      amount: 2000,
      status: "PAID",
      date: new Date("2025-10-05"),
      vendorId: softwareVendor.id,
      lineItems: {
        create: [
          {
            description: "SaaS License Renewal",
            quantity: 1,
            price: 2000,
            total: 2000,
          },
        ],
      },
      payments: {
        create: [
          {
            amount: 2000,
            paymentDate: new Date("2025-10-10"),
            method: "UPI",
          },
        ],
      },
    },
  });

  // 3️⃣ Stationery World
  const inv3 = await prisma.invoice.create({
    data: {
      number: "INV-1003",
      amount: 500,
      status: "PENDING",
      date: new Date("2025-10-25"),
      vendorId: stationeryVendor.id,
      lineItems: {
        create: [
          {
            description: "A4 Paper Packs",
            quantity: 10,
            price: 50,
            total: 500,
          },
        ],
      },
    },
  });

  console.log("✅ Database seeded successfully");
}

main()
  .catch((e) => {
    console.error(e);
    
  })
  .finally(async () => {
    await prisma.$disconnect();
  });