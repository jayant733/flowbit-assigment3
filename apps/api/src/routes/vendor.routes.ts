import { Router } from "express";
import { prisma } from "@repo/db";

const router = Router();

// GET /vendors/top10
router.get("/top10", async (_, res) => {
  try {
    const vendors = await prisma.invoice.groupBy({
      by: ["vendorId"],
      _sum: { amount: true },
      orderBy: { _sum: { amount: "desc" } },
      take: 10,
    });

    const result = await Promise.all(
      vendors.map(async (v) => {
        const vendor = await prisma.vendor.findUnique({
          where: { id: v.vendorId },
        });
        return {
          vendorName: vendor?.name || "Unknown",
          totalSpend: v._sum.amount || 0,
        };
      })
    );

    res.json(result);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch top vendors" });
  }
});

export default router;