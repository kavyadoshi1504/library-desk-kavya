import { Prisma } from "@prisma/client";
import { ConflictError } from "./exceptions";
export async function orConflict<T>(p: Promise<T>, msg: string): Promise<T> {
    try {
        return await p;
    }
    catch (e) {
        if(e instanceof Prisma.PrismaClientKnownRequestError && e.code === 'P2002') throw new ConflictError(msg);
        throw e;
    }
}