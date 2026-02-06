
import { findUserByEmail } from "./user.repo";
import { verifyPassword } from "./auth/password";

class AuthError extends Error {
    constructor(message: string) {
        super(message);
        this.name = "AuthError";
    }
}

export async function loginWithEmail(
    loginId:string,
    password:string
){
    const user = await findUserByEmail(loginId);

    if(!user || !user.password_hashed){
        throw new AuthError("Invalid Credentials");
    }

    const valid = await verifyPassword(password,user.password_hashed);

    if(!valid){throw new AuthError("Invalid credentials");}
    return {userId:user.uuid};
}