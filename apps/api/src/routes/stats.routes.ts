import { Router } from "express";
import { prisma } from "@repo/db";
import { Prisma } from "@prisma/client";


const router = Router();

// GET /stats → Overview Cards
router.get("/", async (_, res) => {
  try {
    const totalSpend = await prisma.invoice.aggregate({
      _sum: { amount: true },
    });

    const totalInvoices = await prisma.invoice.count();

    const avgInvoiceValue = await prisma.invoice.aggregate({
      _avg: { amount: true },
    });

    const docsUploaded = await prisma.invoice.count({
      where: { status: { not: "DRAFT" } },
    });

    res.json({
      totalSpend: totalSpend._sum.amount || 0,
      totalInvoices,
      avgInvoiceValue: avgInvoiceValue._avg.amount || 0,
      documentsUploaded: docsUploaded,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch stats" });
  }
});


// GET /stats/spend-by-category
router.get("/spend-by-category", async (_, res) => {
  try {
    const spend = await prisma.lineItem.groupBy({
      by: ["category"] as unknown as Prisma.LineItemScalarFieldEnum[], 
      _sum: { total: true },
      orderBy: { _sum: { total: "desc" } },
    });

    res.json(
      spend.map((item) => ({
        category: item._sum|| "Uncategorized",
        totalSpend: item._sum || 0,
      }))
    );
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch spend by category" });
  }
});


// GET /stats/cash-outflow
router.get("/cash-outflow", async (_, res) => {
  try {
    const outflow = await prisma.payment.groupBy({
      by: ["paymentDate"],
      _sum: { amount: true },
      orderBy: { paymentDate: "asc" },
    });

    res.json(
      outflow.map((o) => ({
        paymentDate: o.paymentDate,
        totalPaid: o._sum.amount || 0,
      }))
    );
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch cash outflow" });
  }
});

export default router;