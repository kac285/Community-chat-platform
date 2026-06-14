import { db } from "./db";

export const getOrCreateConversation = async (memberOneId: string, MemberTwoId: string) => {
    let conversation = await findConversation(memberOneId,MemberTwoId) || await findConversation(MemberTwoId,memberOneId);

    if(!conversation) {
        conversation = await createNewConversation(memberOneId,MemberTwoId);
    }

    return conversation;
}

const findConversation = async (memberOneId: string, memberTwoId: string) => {
    try{
    return await db.conversation.findFirst({
        where: {
            AND: [
                { memberOneId : memberOneId},
                { memberTwoId: memberTwoId},
            ]
        },
        include: {
            memberOne: {
                include: {
                    profile: true,
                }
            },
            memberTwo: {
                include: {
                    profile: true,
                }
            }
        }
    });
 }  catch {
    return null;
 }
 
}

const createNewConversation = async (memberOneId: string, memberTwoId: string) => {
    try {
        return await db.conversation.create({
            data: {
                memberOneId,
                memberTwoId
            },
            include: {
                memberOne: {
                    include: {
                        profile: true,
                    }
                },
                memberTwo: {
                    include: {
                        profile: true,
                    }
                }
            }

        })
    } catch {
        return null;
    }
}