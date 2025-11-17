// firebase.js — modular v9 syntax only

import { initializeApp } from "firebase/app";
import { getFunctions } from "firebase/functions";

const firebaseConfig = {
  apiKey: "AIzaSyC0P5IypBCBAWsiaNFF0eFz9TZnFtGs8uE",
  authDomain: "fypfinal-57979.firebaseapp.com",
  projectId: "fypfinal-57979",
  storageBucket: "fypfinal-57979.appspot.com",
  messagingSenderId: "878954454330",
  appId: "1:878954454330:web:c6627360a8cef7a248c403",
  measurementId: "G-NXS8EHJ25M"
};

// INITIALIZE APP
export const app = initializeApp(firebaseConfig);

// IMPORTANT: specify region where your Cloud Functions are deployed
export const functions = getFunctions(app, "us-central1");
