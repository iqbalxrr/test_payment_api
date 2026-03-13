import { NextResponse } from "next/server";
import getDB from "@/lib/mongodb";
import { ObjectId } from "mongodb";
import { verifyAdminToken } from "@/lib/auth"; // Assuming you have an admin verify middleware or check

export async function POST(req) {
  try {
    // 1. Admin Auth Check
    const token = req.cookies.get("adminToken")?.value;
    if (!token) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const decoded = verifyAdminToken(token);
    // In a real app, you should check if the user is an admin.
    // For now assuming the admin page is protected or we trust the route structure if middleware protects it.
     if (!decoded || decoded.role !== "admin") return NextResponse.json({ error: "Invalid Token" }, { status: 401 });
     
     // Quick admin check if possible (optional but recommended)
     // const { db } = await getDB();
     // const caller = await db.collection("users").findOne({ _id: new ObjectId(decoded.userId) });
     // if (caller.role !== 'admin') ...

    const { action, userId, packageId, orderId } = await req.json();
    const { db } = await getDB();
    const users = db.collection("users");
    const packages = db.collection("packages");
    const orders = db.collection("orders");

    // ------------------------------------------
    // ACTION: FETCH USER PACKAGES
    // ------------------------------------------
    if (action === "fetch_active_packages") {
      if (!userId) return NextResponse.json({ error: "User ID required" }, { status: 400 });
      
      const activeOrders = await orders.find({ 
        userId: new ObjectId(userId), 
        status: "active" 
      }).toArray();

      return NextResponse.json({ ok: true, orders: activeOrders });
    }

    // ------------------------------------------
    // ACTION: ACTIVATE PACKAGE (Admin Manual)
    // ------------------------------------------
    if (action === "activate") {
      if (!userId || !packageId) return NextResponse.json({ error: "User ID and Package ID required" }, { status: 400 });

      const pkg = await packages.findOne({ _id: new ObjectId(packageId) });
      if (!pkg) return NextResponse.json({ error: "Package not found" }, { status: 404 });

      // Create the order with special flag
      const newOrder = {
        userId: new ObjectId(userId),
        packageId: pkg._id,
        packageName: pkg.name,
        amount: pkg.amount,
        dailyIncome: pkg.dailyIncome,
        validDays: pkg.validDays,
        totalIncome: pkg.totalIncome,
        createdAt: new Date(),
        nextPayout: new Date(Date.now() + 86400000), // 24 hours from now
        status: "active",
        isAdminActivated: true, // ⚡ Special Flag
      };

      await orders.insertOne(newOrder);

      return NextResponse.json({ ok: true, message: "Package activated successfully!" });
    }

    // ------------------------------------------
    // ACTION: DEACTIVATE PACKAGE
    // ------------------------------------------
    if (action === "deactivate") {
      if (!orderId) return NextResponse.json({ error: "Order ID required" }, { status: 400 });

      // Requirement: "Package cancellation subject will not show in his history"
      // So we delete it physically.
      const result = await orders.deleteOne({ _id: new ObjectId(orderId) });

      if (result.deletedCount === 0) {
        return NextResponse.json({ error: "Order not found or already deleted" }, { status: 404 });
      }

      return NextResponse.json({ ok: true, message: "Package deactivated and removed." });
    }
    
    // ------------------------------------------
    // ACTION: LIST ALL AVAILABLE PACKAGES (For Dropdown)
    // ------------------------------------------
    if (action === "list_packages") {
        const allPackages = await packages.find({}).toArray();
        return NextResponse.json({ ok: true, packages: allPackages });
    }

    return NextResponse.json({ error: "Invalid action" }, { status: 400 });

  } catch (err) {
    console.error("Admin Package Error:", err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
