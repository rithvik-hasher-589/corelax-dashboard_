import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabaseAdmin";
import {
  FranchiseDetails,
  CreateFranchiseRequest,
} from "@/lib/franchise-analytics-client";

// export async function GET(request: NextRequest) {
//   try {
//     const supabase = createAdminClient;

//     console.log("Fetching franchises with admin client...");
    
//     const { data: franchisesData, error: franchisesError } = await supabase
//       .from("franchises")
//       .select(
//         `
//         *,
//         locations (*)
//       `
//       )
//       .order("created_at", { ascending: false });

//     console.log("Franchises query result:", { 
//       count: franchisesData?.length || 0, 
//       error: franchisesError,
//       data: franchisesData 
//     });

//     if (franchisesError) {
//       console.error("Error fetching franchises:", franchisesError);
//       return NextResponse.json(
//         { error: "Failed to fetch franchises" },
//         { status: 500 }
//       );
//     }

//     const franchisesWithStats = await Promise.all(
//       franchisesData.map(async (franchise: any) => {
//         const stats = await getFranchiseStats(supabase, franchise.id);
//         return {
//           ...franchise,
//           status: franchise.status || "active",
//           created_at: franchise.created_at || new Date().toISOString(),
//           updated_at: franchise.updated_at || new Date().toISOString(),
//           locations: franchise.locations || [],
//           stats,
//         };
//       })
//     );

//     return NextResponse.json(franchisesWithStats);
//   } catch (error) {
//     console.error("Error in GET /api/franchise:", error);
//     return NextResponse.json(
//       { error: "Internal server error" },
//       { status: 500 }
//     );
//   }
// }
// app/api/franchises/route.ts

export async function GET() {
  try {
    const supabase = createAdminClient // make sure you call the factory
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data, error } = await (supabase as any)
      .from('franchises_test')
      .select('id, name')
      .order('name', { ascending: true })

    if (error) {
      console.error('GET /api/franchises error', error)
      return NextResponse.json({ error: error.message ?? 'Failed to load franchises' }, { status: 500 })
    }

    return NextResponse.json({ franchises: data ?? [] }, { status: 200 })
  } catch (err) {
    console.error('Unexpected GET /api/franchises', err)
    return NextResponse.json({ error: 'Unexpected' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const supabase = createAdminClient;
    const body: CreateFranchiseRequest = await request.json();

    // Step 1: Create the franchise record first
    const { data: franchise, error: franchiseError } = await supabase
      .from("franchises")
      .insert({
        name: body.name,
        owner_name: body.owner_name,
        owner_type: body.owner_type,
        business_registration_number: body.business_registration_number,
        tax_id: body.tax_id,
        contact_email: body.contact_email,
        contact_phone: body.contact_phone,
        contract_start: body.contract_start,
        contract_end: body.contract_end,
        commission_type: body.commission_type,
        commission_rate: body.commission_rate,
        commission_fixed_amount: body.commission_fixed_amount,
        address: body.address,
        status: "active",
      })
      .select()
      .single();

    if (franchiseError) {
      console.error("Error creating franchise:", franchiseError);
      return NextResponse.json(
        { error: "Failed to create franchise" },
        { status: 500 }
      );
    }

    // Step 2: Create user account and send invitation
    try {
      const { data: inviteData, error: inviteError } =
        await supabase.auth.admin.inviteUserByEmail(body.contact_email, {
          data: {
            name: body.owner_name,
            role: "franchisee",
            franchise_id: franchise.id,
            franchise_name: body.name,
            invited: true,
          },
          redirectTo: `${
            process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"
          }/auth/callback`,
        });

      if (inviteError) {
        console.error("Error inviting user:", inviteError);
        // Don't fail the franchise creation if invite fails - just log it
      } else {
        console.log("Invitation sent successfully to:", body.contact_email);

        // Step 3: Create profile record if user was created successfully
        if (inviteData.user) {
          const { error: profileError } = await supabase
            .from("profiles")
            .insert({
              user_id: inviteData.user.id,
              role: "franchisee",
              franchise_id: franchise.id,
              name: body.owner_name,
              phone: body.contact_phone,
              is_approved: true, // Auto-approve franchisees created by master admin
              approved_by: (await supabase.auth.getUser()).data.user?.id,
              approved_at: new Date().toISOString(),
            });

          if (profileError) {
            console.error("Error creating profile:", profileError);
            // Profile creation failed, but franchise exists - this needs manual cleanup
          }
        }
      }
    } catch (authError) {
      console.error("Error with user invitation:", authError);
      // Continue with franchise creation even if user invite fails
    }

    const stats = await getFranchiseStats(supabase, franchise.id);

    const result: FranchiseDetails = {
      ...franchise,
      status: franchise.status || "active",
      created_at: franchise.created_at || new Date().toISOString(),
      updated_at: franchise.updated_at || new Date().toISOString(),
      locations: [],
      stats,
    };

    return NextResponse.json(result);
  } catch (error) {
    console.error("Error in POST /api/franchise:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function getFranchiseStats(supabase: any, franchiseId: string) {
  const startOfMonth = new Date();
  startOfMonth.setDate(1);
  startOfMonth.setHours(0, 0, 0, 0);

  // First get location IDs for this franchise
  const { data: locations } = await supabase
    .from("locations")
    .select("id")
    .eq("franchise_id", franchiseId);

  const locationIds = locations?.map((loc: { id: string }) => loc.id) || [];

  const [usersResult, revenueResult, sessionsResult, chairsResult] =
    await Promise.all([
      supabase
        .from("profiles")
        .select("user_id", { count: "exact" })
        .eq("franchise_id", franchiseId)
        .eq("role", "customer"),

      supabase
        .from("payments")
        .select("amount_cents")
        .eq("franchise_id", franchiseId)
        .eq("status", "completed"),

      supabase
        .from("machine_sessions")
        .select("id", { count: "exact" })
        .eq("franchise_id", franchiseId),

      locationIds.length > 0 
        ? supabase
            .from("chairs")
            .select("id", { count: "exact" })
            .in("location_id", locationIds)
        : { count: 0 }
    ]);

  const monthlyRevenueResult = await supabase
    .from("payments")
    .select("amount_cents")
    .eq("franchise_id", franchiseId)
    .eq("status", "completed")
    .gte("created_at", startOfMonth.toISOString());

  const totalRevenue =
    revenueResult.data?.reduce(
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (sum: number, payment: any) => sum + payment.amount_cents,
      0
    ) || 0;
  const monthlyRevenue =
    monthlyRevenueResult.data?.reduce(
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (sum: number, payment: any) => sum + payment.amount_cents,
      0
    ) || 0;

  return {
    totalUsers: usersResult.count || 0,
    totalRevenue: totalRevenue / 100,
    totalSessions: sessionsResult.count || 0,
    chairCount: chairsResult.count || 0,
    monthlyRevenue: monthlyRevenue / 100,
    userGrowth: 0,
    revenueGrowth: 0,
    utilizationRate: 0,
  };
}
