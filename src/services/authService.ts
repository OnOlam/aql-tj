import { 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  sendEmailVerification,
  sendPasswordResetEmail,
  User as FirebaseUser
} from "firebase/auth";
import { auth, googleProvider } from "../firebase";

// Firebase foydalanuvchisini sizning ilovangiz formatiga o'tkazuvchi yordamchi funksiya
const normalizeUser = (user: FirebaseUser, extraData: any = {}) => ({
  uid: user.uid,
  email: user.email || '',
  name: user.displayName || extraData.name || '',
  phone: extraData.phone || '',
  city: extraData.city || '',
  verified: user.emailVerified,
  guest: false,
  local: false,
  ...extraData
});

// 1. Ro'yxatdan o'tish
export const signUp = async (email: string, password: string, extraData: any = {}) => {
  const userCredential = await createUserWithEmailAndPassword(auth, email, password);
  await sendEmailVerification(userCredential.user); // Tasdiqlash xatini yuborish
  return normalizeUser(userCredential.user, extraData);
};

// 2. Kirish
export const signIn = async (email: string, password: string) => {
  const userCredential = await signInWithEmailAndPassword(auth, email, password);
  return normalizeUser(userCredential.user);
};

// 3. Google orqali kirish
export const signInWithGoogleAuth = async () => {
  const result = await signInWithPopup(auth, googleProvider);
  return normalizeUser(result.user);
};

// 4. Parolni tiklash
export const resetPassword = async (email: string): Promise<void> => {
  await sendPasswordResetEmail(auth, email);
};

// 5. Chiqish
export const logOut = async (): Promise<void> => {
  await signOut(auth);
};