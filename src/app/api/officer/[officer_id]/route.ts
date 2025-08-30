import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { officers } from "@/lib/schema";
import { eq } from "drizzle-orm";

export async function GET(
  req: NextRequest,
  { params }: { params: { officer_id: string } }
) {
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

    const { officer_id } = params;

    if (!officer_id || officer_id.trim().length === 0) {
      return NextResponse.json(
        { error: "Officer ID is required" },
        { status: 400 }
      );
    }

    const cleanOfficerId = officer_id.trim();

    // Get officer data from database
    const officerData = await db
      .select()
      .from(officers)
      .where(eq(officers.officerId, cleanOfficerId))
      .limit(1);

    if (officerData.length === 0) {
      return NextResponse.json(
        { error: "Officer not found" },
        { status: 404 }
      );
    }

    const officer = officerData[0];

    // Format officer data for API response
    const response = {
      officer_id: officer.officerId,
      person_number: officer.personNumber,
      name: officer.name,
      officer_role: "Director", // Default role since it's not stored in officers table
      appointed_on: null, // This would come from appointments table
      nationality: officer.nationality,
      country_of_residence: officer.countryOfResidence,
      occupation: officer.occupation,
      date_of_birth: officer.dateOfBirth ? officer.dateOfBirth : null,
      contact_details: officer.contactDetails ? officer.contactDetails : null,
      former_names: officer.formerNames ? officer.formerNames : [],
      identification: officer.identification ? officer.identification : null,
      is_pre_1992_appointment: officer.isPre1992Appointment,
      risk_score: officer.riskScore,
      etag: officer.etag,
      last_checked: officer.lastChecked,
    };

    return NextResponse.json(response);

  } catch (error) {
    console.error("Officer API error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}