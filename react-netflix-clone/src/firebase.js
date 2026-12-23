import { initializeApp } from "firebase/app";
import { createUserWithEmailAndPassword, 
  getAuth, 
  signInWithCredential, 
  signInWithEmailAndPassword, 
  signOut} from "firebase/auth";
import { addDoc, 
  collection, 
  getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyBhcdp4I7pqOJ1pwr0Wny3J2Hz14speWK0",
  authDomain: "netflix-clone-3e07e.firebaseapp.com",
  projectId: "netflix-clone-3e07e",
  storageBucket: "netflix-clone-3e07e.firebasestorage.app",
  messagingSenderId: "400078551433",
  appId: "1:400078551433:web:459efa33068591917bc958"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

const signup = async (name,email, password)=>{
  try{
    const res = await createUserWithEmailAndPassword(auth, email, password);
    const user = res.user;
    await addDoc(collection(db, "user"), {
      uid: user.uid,
      name,
      authProvider: "local",
      email,
    });
  } catch(error) {
    console.log(error);
    alert(error);
  }
}

const login = async (email, password) =>{
  try {
    await signInWithEmailAndPassword(auth, email, password)
  } catch (error) {
    console.log(error);
    alert(error);
  }
}

const logout = ()=>{
  signOut(auth);
}

export {auth, db, login, signup, logout}