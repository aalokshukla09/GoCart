import {inngest} from "./client.js";
import prisma from "@/lib/prisma.js";

// Function to save user creations to the database
export const syncUserCreation = inngest.createFunction(
    {id:'sync-user-create'},
    {event:'clerk/user.created'},
    async ({event}) => {
        const {data}= event;
        await prisma.user.create({
            data:{
                id:data.id,
                email:data.email_addresses[0]?.email_address || '',
                name:`${data.first_name} ${data.last_name}`.trim(),
                image:data.image_url
            }
        })
    }
)

// Function to update user data in the database
export const syncUserUpdation = inngest.createFunction(
    {id:'sync-user-updates'},
    {event:'clerk/user.updated'},
    async ({event}) => {
        const {data}= event;
        await prisma.user.update({
            where:{id:data.id},
            data:{
                email:data.email_addresses[0]?.email_address || '',
                name:`${data.first_name} ${data.last_name}`.trim(),
                image:data.image_url
            } 
        })

    }    
)

// Function to delete user from the database
export const syncUserDeletion = inngest.createFunction(
    {id:'sync-user-deletion'},
    {event:'clerk/user.deleted'},
    async ({event}) => {
        const {data}= event;
        await prisma.user.delete({
            where:{id:data.id}
        })
    }    
)