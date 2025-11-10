import { Router } from "express";
import { prisma } from "@repo/db";
import dayjs from "dayjs"

const router = Router();

// GET /invoices/trends → Line chart data
router.get("/trends", async (_, res) => {
  try {
    const allInvoices = await prisma.invoice.findMany({
      select: { date: true, amount: true },
    });

    // Group by month (using JS)
    const monthlyData: Record<string, { count: number; total: number }> = {};

    allInvoices.forEach((inv) => {
      const month = dayjs(inv.date).format("YYYY-MM");
      if (!monthlyData[month]) monthlyData[month] = { count: 0, total: 0 };
      monthlyData[month].count += 1;
      monthlyData[month].total += inv.amount || 0;
    });

    const formatted = Object.entries(monthlyData).map(([month, val]) => ({
      month,
      invoiceCount: val.count,
      totalSpend: val.total,
    }));

    res.json(formatted);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch invoice trends" });
  }
});


// ✅ GET /invoices (with filters + search)
router.get("/", async (req, res) => {
  const { vendor, status, search } = req.query as any;

  try {
    const filters: any = {};

    if (vendor) {
      filters.vendor = { name: { contains: vendor, mode: "insensitive" } };
    }

    if (status) {
      filters.status = { equals: status };
    }

    if (search) {
      filters.OR = [
        { number: { contains: search, mode: "insensitive" } },
        { vendor: { name: { contains: search, mode: "insensitive" } } },
      ];
    }

    const invoices = await prisma.invoice.findMany({
      where: filters,
      include: { vendor: true, payments: true },
      orderBy: { date: "desc" },
    });

    res.json(invoices);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch invoices" });
  }
});

export default router;