import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { watchlist, companies, appointments, officers } from "@/lib/schema";
import { eq, desc, count } from "drizzle-orm";

export async function GET(req: NextRequest) {
  try {
    // Get the session from better-auth
    const session = await auth.api.getSession({
      headers: req.headers,
    });

    if (!session?.session || !session?.user) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const userId = session.user.id;

    // Get user's watchlist companies with basic info
    const watchlistCompanies = await db
      .select({
        companyNumber: companies.companyNumber,
        companyName: companies.name,
        status: companies.status,
        incorporationDate: companies.incorporationDate,
        sicCodes: companies.sicCodes,
        addedAt: watchlist.createdAt,
      })
      .from(watchlist)
      .innerJoin(companies, eq(watchlist.companyNumber, companies.companyNumber))
      .where(eq(watchlist.userId, userId))
      .orderBy(desc(watchlist.createdAt))
      .limit(10);

    // Get recent appointments for companies in user's watchlist (as director changes)
    const directorChanges = await db
      .select({
        companyNumber: appointments.companyNumber,
        companyName: companies.name,
        officerName: officers.name,
        role: appointments.role,
        appointedOn: appointments.appointedOn,
        resignedOn: appointments.resignedOn,
      })
      .from(appointments)
      .innerJoin(companies, eq(appointments.companyNumber, companies.companyNumber))
      .innerJoin(officers, eq(appointments.officerId, officers.officerId))
      .innerJoin(watchlist, eq(companies.companyNumber, watchlist.companyNumber))
      .where(eq(watchlist.userId, userId))
      .orderBy(desc(appointments.appointedOn))
      .limit(20);

    // Get summary statistics
    const [watchlistCount] = await db
      .select({ count: count() })
      .from(watchlist)
      .where(eq(watchlist.userId, userId));

    // Count alerts as director changes
    const alertsCount = directorChanges.length;

    const dashboardData = {
      user: {
        id: session.user.id,
        name: session.user.name,
        email: session.user.email,
      },
      watchlist: watchlistCompanies,
      directorChanges: directorChanges,
      statistics: {
        totalCompaniesWatched: watchlistCount.count,
        alerts: alertsCount,
        newDirectorChanges: directorChanges.length,
      },
    };

    return NextResponse.json(dashboardData);
  } catch (error) {
    console.error("Dashboard API error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}