import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { appointments, companies } from "@/lib/schema";
import { eq, desc } from "drizzle-orm";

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

    // Get appointment history for the officer
    const appointmentHistory = await db
      .select({
        appointmentId: appointments.id,
        companyNumber: appointments.companyNumber,
        role: appointments.role,
        appointedOn: appointments.appointedOn,
        resignedOn: appointments.resignedOn,
        // Join with companies table to get company details
        companyName: companies.name,
        companyStatus: companies.status,
        companyType: companies.sicCodes, // Using SIC codes as company type for now
      })
      .from(appointments)
      .leftJoin(companies, eq(appointments.companyNumber, companies.companyNumber))
      .where(eq(appointments.officerId, cleanOfficerId))
      .orderBy(desc(appointments.appointedOn));

    // Format appointment data
    const formattedAppointments = appointmentHistory.map(appointment => ({
      appointment_id: appointment.appointmentId,
      company_number: appointment.companyNumber,
      company_name: appointment.companyName || `Company ${appointment.companyNumber}`,
      company_status: appointment.companyStatus,
      company_type: appointment.companyType,
      role: appointment.role,
      appointed_on: appointment.appointedOn,
      resigned_on: appointment.resignedOn,
      status: appointment.resignedOn ? 'resigned' : 'active',
      tenure_days: appointment.resignedOn 
        ? Math.floor((new Date(appointment.resignedOn).getTime() - new Date(appointment.appointedOn || '').getTime()) / (1000 * 60 * 60 * 24))
        : appointment.appointedOn
        ? Math.floor((new Date().getTime() - new Date(appointment.appointedOn).getTime()) / (1000 * 60 * 60 * 24))
        : null,
    }));

    // Calculate summary statistics
    const totalAppointments = formattedAppointments.length;
    const activeAppointments = formattedAppointments.filter(app => app.status === 'active').length;
    const completedAppointments = formattedAppointments.filter(app => app.status === 'resigned');
    const averageTenure = completedAppointments.length > 0
      ? Math.round(completedAppointments.reduce((sum, app) => sum + (app.tenure_days || 0), 0) / completedAppointments.length)
      : null;

    // Get unique industries/company types
    const industries = [...new Set(formattedAppointments
      .map(app => app.company_type)
      .filter(Boolean)
    )];

    const response = {
      officer_id: cleanOfficerId,
      total_appointments: totalAppointments,
      active_appointments: activeAppointments,
      resigned_appointments: totalAppointments - activeAppointments,
      average_tenure_days: averageTenure,
      industries_involved: industries,
      appointments: formattedAppointments,
      summary: {
        first_appointment: formattedAppointments.length > 0 
          ? formattedAppointments[formattedAppointments.length - 1].appointed_on 
          : null,
        most_recent_appointment: formattedAppointments.length > 0 
          ? formattedAppointments[0].appointed_on 
          : null,
        longest_tenure: Math.max(...formattedAppointments.map(app => app.tenure_days || 0)),
        companies_served: [...new Set(formattedAppointments.map(app => app.company_number))].length,
      }
    };

    return NextResponse.json(response);

  } catch (error) {
    console.error("Officer Appointments API error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}