import { currentProfile } from "@/lib/current-profile";
import { db } from "@/lib/db";
import { NextResponse } from "next/server";

export async function PATCH(
  req: Request,
  { params }: { params: Promise<any> }
) {
  try {
    const profile = await currentProfile();
    const resolvedParams = await params; 
    
    const serverId = 
      resolvedParams.serverId || 
      resolvedParams.serverid || 
      resolvedParams.id || 
      Object.values(resolvedParams)[0];

    if (!profile) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    if (!serverId || serverId === "undefined") {
      return new NextResponse("Server ID Missing", { status: 400 });
    }

    const server = await db.server.update({
      where: {
        id: serverId,
        profileId: {
          not: profile.id 
        }
      },
      data: {
        members: {
          deleteMany: {
            profileId: profile.id
          }
        }
      }
    });

    return NextResponse.json(server);
  } catch (error) {
    console.error("[SERVER_ID_LEAVE_PATCH]", error);
    return new NextResponse("Internal Error", { status: 500 });
  }
}