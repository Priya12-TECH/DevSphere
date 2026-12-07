import { initializeApp } from "firebase/app";
import {getAuth , GoogleAuthProvider} from "firebase/auth"

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: "vertexai-afee4.firebaseapp.com",
  projectId: "vertexai-afee4",
  storageBucket: "vertexai-afee4.firebasestorage.app",
  messagingSenderId: "803955320137",
  appId: "1:803955320137:web:1dac65bd880060df6b6698"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider()