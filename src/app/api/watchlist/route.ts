import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { watchlist, companies } from "@/lib/schema";
import { eq, and } from "drizzle-orm";
import { nanoid } from "nanoid";

// GET - Get user's watchlist
export async function GET(req: NextRequest) {
  try {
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

    const watchlistCompanies = await db
      .select({
        watchlistId: watchlist.id,
        companyNumber: companies.companyNumber,
        companyName: companies.name,
        status: companies.status,
        incorporationDate: companies.incorporationDate,
        sicCodes: companies.sicCodes,
        addedAt: watchlist.createdAt,
      })
      .from(watchlist)
      .innerJoin(companies, eq(watchlist.companyNumber, companies.companyNumber))
      .where(eq(watchlist.userId, userId));

    return NextResponse.json({ watchlist: watchlistCompanies });
  } catch (error) {
    console.error("Watchlist GET error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

// POST - Add company to watchlist
export async function POST(req: NextRequest) {
  try {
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
    const body = await req.json();
    const { companyNumber } = body;

    if (!companyNumber) {
      return NextResponse.json(
        { error: "Company number is required" },
        { status: 400 }
      );
    }

    // Check if company exists in companies table
    const existingCompany = await db
      .select()
      .from(companies)
      .where(eq(companies.companyNumber, companyNumber))
      .limit(1);

    if (existingCompany.length === 0) {
      return NextResponse.json(
        { error: "Company not found. Please search and select a valid company first." },
        { status: 404 }
      );
    }

    // Check if already in watchlist
    const existingWatchlistEntry = await db
      .select()
      .from(watchlist)
      .where(
        and(
          eq(watchlist.userId, userId),
          eq(watchlist.companyNumber, companyNumber)
        )
      )
      .limit(1);

    if (existingWatchlistEntry.length > 0) {
      return NextResponse.json(
        { error: "Company is already in your watchlist" },
        { status: 409 }
      );
    }

    // Add to watchlist
    const newWatchlistEntry = await db
      .insert(watchlist)
      .values({
        id: nanoid(),
        userId,
        companyNumber,
      })
      .returning();

    return NextResponse.json({ 
      success: true, 
      watchlistEntry: newWatchlistEntry[0] 
    });
  } catch (error) {
    console.error("Watchlist POST error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

// DELETE - Remove company from watchlist
export async function DELETE(req: NextRequest) {
  try {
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
    const url = new URL(req.url);
    const companyNumber = url.searchParams.get("companyNumber");

    if (!companyNumber) {
      return NextResponse.json(
        { error: "Company number is required" },
        { status: 400 }
      );
    }

    const deleted = await db
      .delete(watchlist)
      .where(
        and(
          eq(watchlist.userId, userId),
          eq(watchlist.companyNumber, companyNumber)
        )
      )
      .returning();

    if (deleted.length === 0) {
      return NextResponse.json(
        { error: "Company not found in watchlist" },
        { status: 404 }
      );
    }

    return NextResponse.json({ 
      success: true, 
      message: "Company removed from watchlist" 
    });
  } catch (error) {
    console.error("Watchlist DELETE error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}