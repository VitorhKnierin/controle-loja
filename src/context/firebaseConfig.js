// firebaseConfig.js
import { initializeApp } from "firebase/app";
import {
  initializeFirestore,
  persistentLocalCache,
  persistentMultipleTabManager,
} from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyCA6i-ZmgnvEJpOsE1m-IfuJ6iXFpnp6W0",
  authDomain: "controle-loja-60b2d.firebaseapp.com",
  projectId: "controle-loja-60b2d",
  storageBucket: "controle-loja-60b2d.appspot.com",
  messagingSenderId: "490378535851",
  appId: "1:490378535851:web:786c1bac4aec6ea6ff28ee",
  measurementId: "G-7SEE4KJYP5",
};

const app = initializeApp(firebaseConfig);

// 🔹 Offline usando a API nova (v12+)
export const db = initializeFirestore(app, {
  localCache: persistentLocalCache({
    tabManager: persistentMultipleTabManager(),
  }),
});