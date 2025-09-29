import {getAuth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import imagekit from "@/configs/imagekit";

// create the store
export async function POST(req){
    try {
        const {userId} = getAuth(req);
        const formData = await req.formData();

        const name = formData.get("name");
        const username = formData.get("username");
        const description = formData.get("description");
        const email = formData.get("email");
        const contact = formData.get("contact");
        const address = formData.get("address");
        const image = formData.get("image");

        if(!name || !username || !description || !email || !contact || !address || !image){
            return NextResponse.json({error: "All fields are required"}, {status: 400});
        }

        //check if user have already created a store
        const existingStore = await prisma.store.findFirst({
            where: {
                userId: userId
            }
        });

        //if store already exists, return error
        if(existingStore){
            return NextResponse.json({error: "You have already created a store"}, {status: 400});
        }

        //if username is taken, return error
        const existingUsername = await prisma.store.findFirst({
            where: {
                username: username.toLowerCase()
            }
        });

        if(existingUsername){
            return NextResponse.json({error: "Username is already taken"}, {status: 400});
        }

        //upload image to imagekit
        const buffer = Buffer.from(await image.arrayBuffer());
        const response = await imagekit.upload({
            file: buffer,
            fileName: `${Date.now()}-${image.name}`,
            folder: "logos"
        });

        const optimizedImage = imagekit.url({
            path: response.filePath,
            transformation: [
                {quality: "auto"},
                {format: "webp"},
                {width: "512"}
            ]
        });

        const newStore = await prisma.store.create({
            data: {
                userId,
                name,
                description,
                username: username.toLowerCase(),
                email,
                contact,
                address,
                logo: optimizedImage
            }
        });

        //link store to user
        await prisma.user.update({
            where: {
                id: userId
            },
            data: {
                storeId: newStore.id
            }
        });

        return NextResponse.json({message: "Store created successfully", store: newStore}, {status: 201});

    } catch (error) {
        console.error(error)
        return NextResponse.json({error: "Something went wrong"}, {status: 500});
    }
}

//if user have already registered a store if yes then send status of store
export async function GET(req){
    try {
        const {userId} = getAuth(req);

        const store = await prisma.store.findFirst({
            where: {
                userId: userId
            }
        }); 

        if(store){
            return NextResponse.json({store}, {status: 200});
        }

        return NextResponse.json({status: "not registered"})
    } catch (error) {
        console.error(error)
        return NextResponse.json({error: "Something went wrong"}, {status: 500});
    }
}


   