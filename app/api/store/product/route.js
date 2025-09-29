import { getAuth } from "@clerk/nextjs/server";
import authSeller from "@/middleware/authSeller";
import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import imagekit from "@/configs/imagekit";

export async function POST(req){
    try {
        const {userId} = getAuth(req);
        const storeId = await authSeller(userId);

        if(!storeId){
            return NextResponse.json({error: "Unauthorized"}, {status: 401});
        }

        // get the data from form data
        const formData = await req.formData();
        const name = formData.get("name");
        const description = formData.get("description");
        const mrp = Number(formData.get("mrp"));
        const price = formData.get("price");
        const category = formData.get("category");
        const images = formData.getAll("images");

        if(!name || !description || !mrp || !price || !category || images.length === 0){
            return NextResponse.json({error: "All fields are required"}, {status: 400});
        }

        // uploading images to imagekit
        const imageUrls = await Promise.all(images.map(async(image) => {
            const buffer = Buffer.from(await image.arrayBuffer());
            const response = await imagekit.upload({
                file: buffer,
                fileName: `${Date.now()}-${image.name}`,
                folder: "products"
            });
            const url = imagekit.url({
                path: response.filePath,
                transformation: [
                    {quality: "auto"},
                    {format: "webp"},
                    {width: "1024"}
                ],
            });
            return url;
        }));

            // create the product
        await prisma.product.create({
            data: {
                name,
                description,
                mrp,
                price,
                category,
                images: imageUrls,
                storeId
            }
        });

        return NextResponse.json({message: "Product created successfully"}, {status: 201});
        
    } catch (error) {
        console.error(error);
        return NextResponse.json({error: error.code || error.message }, {status: 400});
    }
}

//get all product for a seller

export async function GET(req){
    try {
        const {userId} = getAuth(req);
        const storeId = await authSeller(userId);
        if(!storeId){
            return NextResponse.json({error: "Unauthorized"}, {status: 401});
        }
        const products = await prisma.product.findMany({
            where: {
                storeId: storeId
            },
        });
        return NextResponse.json({products}, {status: 200});
    } catch (error) {
        console.error(error);
        return NextResponse.json({error: error.code || error.message }, {status: 400});
    }
}