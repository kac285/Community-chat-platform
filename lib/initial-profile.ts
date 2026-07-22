import { currentUser } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";

export const initialProfile = async () => {
    const user = await currentUser();
    if (!user) {
       return redirect("/sign-in");
    }

    const profile = await db.profile.findUnique({
        where: {
            userId: user.id
        }
    });

    const generateName = () => {
        if (user.firstName && user.lastName) return `${user.firstName} ${user.lastName}`;
        if (user.firstName) return user.firstName;
        if (user.lastName) return user.lastName;
        if (user.username) return user.username;
        return user.emailAddresses[0].emailAddress.split('@')[0];
    };

    const validName = generateName();

    if (profile) {
        if (profile.name === "null null") {
            const updatedProfile = await db.profile.update({
                where: { userId: user.id },
                data: { name: validName }
            });
            return updatedProfile;
        }
        return profile;
    }

    const newProfile = await db.profile.create({
        data: {
            userId: user.id,
            name: validName,
            imageUrl: user.imageUrl,
            email: user.emailAddresses[0].emailAddress
        }
    });

    return newProfile; 
}