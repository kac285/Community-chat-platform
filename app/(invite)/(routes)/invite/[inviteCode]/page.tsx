import { currentProfile } from "@/lib/current-profile";
import { auth } from "@clerk/nextjs/server";
import { db } from "@/lib/db";
import { redirect } from "next/navigation";

interface InviteCodePageProps {
    params: Promise<{
        inviteCode: string;
    }>;
};

const InviteCodePage = async ({
    params
}: InviteCodePageProps) => {
    const { inviteCode } = await params;
    const { redirectToSignIn } = await auth();
    const profile = await currentProfile();

    if(!profile){
        return redirectToSignIn();
    }
    if(!inviteCode){
        return redirect("/");
    }

    const existingServer = await db.server.findFirst({
        where:{
            inviteCode: inviteCode,
            members: {
                some: {
                    profileId: profile.id,
                }
            }
        }
    })

    if(existingServer){
        return redirect(`/servers/${existingServer.id}`);
    }

    const serverExists = await db.server.findUnique({
        where: {
            inviteCode: inviteCode,
        }
    });

    if(!serverExists){
        return redirect("/");
    }

    const server = await db.server.update({
        where: {
            inviteCode: inviteCode,
        },
        data: {
            members: {
                create:[ {
                    profileId: profile.id,
                }],
            },
        },
    });
     
    if(server){
        return redirect(`/servers/${server.id}`);
    }

    return null;
}

export default InviteCodePage;
