import { auth, getAuth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

// toggle stock status of a product

export async function POST(req){
    try {
        const {userId} = getAuth(req);
        const {productId} = await req.json();

        if(!productId){
            return NextResponse.json({error: "Product ID is required"}, {status: 400});
        }

        const storeId = await auth(userId);

        if(!storeId){
            return NextResponse.json({error: "Unauthorized"}, {status: 401});
        }

        // check if product exists
        const product = await prisma.product.findUnique({
            where: {
                id: productId,
                storeId: storeId
            }
        });

        if(!product){
            return NextResponse.json({error: "Product not found"}, {status: 404});
        }

        await prisma.product.update({
            where: {
                id: productId
            },
            data: {
                inStock: !product.inStock
            }
        });

        return NextResponse.json({message: "Product stock status updated successfully"});
    } catch (error) {
        console.error(error)
        return NextResponse.json({error: error.code || error.message}, {status: 400});
    }
}