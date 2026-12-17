import bcrypt from "bcryptjs";

const SALT_ROUNDS = 12;

export const hashPassword = (password) => bcrypt.hash(password, SALT_ROUNDS);

export const comparePassword = (password, passwordHash) => bcrypt.compare(password, passwordHash);

// Used to keep login timing similar whether or not the email exists.
export const DUMMY_PASSWORD_HASH = "$2b$12$Pf2cDqRduyGRwn3oHzuyC.3UgFLVazXQIoOAFhuJlcLRb70UZVGSe";
