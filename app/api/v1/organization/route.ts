import { NextResponse } from "next/server";
import OrganizationService, {
  OrganizationNotFoundError,
} from "@/services/server/organization.service";
import { organizationQuerySchema, organizationBodySchema } from "@/validations/organization.validation";
import { serialize } from "@/lib/serialize";
import { requireAdmin, UnauthorizedError } from "@/lib/Auth";

export async function GET(request: Request) {
    try {
        const { searchParams } = new URL(request.url);
        const parsed = organizationQuerySchema.safeParse(
            Object.fromEntries(searchParams)
        );

        if (!parsed.success) {
            console.error("ERROR in GET /organization: ", parsed.error.flatten().fieldErrors);
            return NextResponse.json(
                {
                    success: false,
                    message: "Invalid query parameters",
                },
                { status: 400 }
            );
        }

        const organization = await OrganizationService.get(parsed.data);

        if (!organization) {
            return NextResponse.json(
                { success: false, message: "Organization not found" },
                { status: 404 }
            );
        }

        return NextResponse.json({
            success: true,
            data: serialize(organization),
        });
    } catch (error) {
        console.error("ERROR /organization get: ", error);
        return NextResponse.json(
            { success: false, message: "Internal server error" },
            { status: 500 }
        );
    }
}

export async function PUT(request: Request) {
  try {
    const actor = await requireAdmin();

    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { success: false, message: "Body harus berupa JSON" },
        { status: 400 }
      );
    }

    const parsed = organizationBodySchema.safeParse(body);
    if (!parsed.success) {
      console.error(
        "ERROR parsed PUT /organization:",
        parsed.error.flatten().fieldErrors
      );
      return NextResponse.json(
        {
          success: false,
          message: "Invalid request body",
          errors: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    // Organisasi tunggal: ambil yang pertama, sama seperti GET
    const current = await OrganizationService.get();
    if (!current) throw new OrganizationNotFoundError();

    // Admin hanya boleh mengubah organisasinya sendiri (samakan dengan PUT /organization/[id])
    if (current.Organization_id !== actor.organizationId) {
      return NextResponse.json(
        { success: false, message: "Forbidden" },
        { status: 403 }
      );
    }

    const updated = await OrganizationService.update(
      current.Organization_id.toString(),
      {
        name: parsed.data.name,
        description: parsed.data.description,
        vision: parsed.data.vision,
        mission: parsed.data.mission,
        email: parsed.data.email,
        logoUrl: parsed.data.logo_url,
      },
      actor
    );

    return NextResponse.json({ success: true, data: serialize(updated) });
  } catch (error) {
    if (error instanceof UnauthorizedError) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }
    if (error instanceof OrganizationNotFoundError) {
      return NextResponse.json(
        { success: false, message: "Organization not found" },
        { status: 404 }
      );
    }
    console.error("ERROR /organization put: ", error);
    return NextResponse.json(
      { success: false, message: "Internal server error" },
      { status: 500 }
    );
  }
}