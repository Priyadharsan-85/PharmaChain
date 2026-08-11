import { initializeApp } from "firebase/app";
import { getDatabase, ref, set, push } from "firebase/database";
import dotenv from "dotenv";
import { resolve } from "path";

dotenv.config({ path: resolve(process.cwd(), '.env.local') });

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  databaseURL: process.env.NEXT_PUBLIC_FIREBASE_DATABASE_URL,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID
};

console.log("Initializing Firebase...");
const app = initializeApp(firebaseConfig);
const db = getDatabase(app);

const delay = (ms) => new Promise(res => setTimeout(res, ms));

async function runMock() {
  console.log("Writing mock data to Firebase Realtime Database...");
  
  const tagUID = "RFID_" + Math.floor(Math.random() * 1000000);
  const medicineRef = ref(db, `medicines/${tagUID}`);
  
  // Initial state (Factory)
  const baseData = {
    name: "Insulin Glargine 100U",
    batch: "BCH-84920",
    manufactureDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
    expiryDate: new Date(Date.now() + 300 * 24 * 60 * 60 * 1000).toISOString(),
    minSafeTemp: 2,
    maxSafeTemp: 8,
    status: "genuine",
    checkpoints: {},
    lastScan: {
      location: "Factory (Basel)",
      temperature: 4.5,
      humidity: 40,
      timestamp: Date.now(),
      result: "OK"
    }
  };

  await set(medicineRef, baseData);
  console.log(`Created Medicine: ${tagUID}`);

  // Simulate Checkpoint 1
  await delay(2000);
  const cp1Ref = push(ref(db, `medicines/${tagUID}/checkpoints`));
  await set(cp1Ref, {
    location: "Factory (Basel)",
    temperature: 4.5,
    timestamp: Date.now() - 2 * 24 * 60 * 60 * 1000
  });
  console.log("Added Checkpoint 1");

  // Simulate Checkpoint 2 (Warehouse - Temperature Spike)
  await delay(2000);
  const newScan = {
    location: "Transit Warehouse (Zurich)",
    temperature: 12.5, // Alert!
    humidity: 45,
    timestamp: Date.now(),
    result: "WARNING_TEMP_HIGH"
  };
  
  await set(ref(db, `medicines/${tagUID}/lastScan`), newScan);
  await set(ref(db, `medicines/${tagUID}/status`), "counterfeit"); // Marking as counterfeit/unsafe due to temp breach for demo purposes
  
  const cp2Ref = push(ref(db, `medicines/${tagUID}/checkpoints`));
  await set(cp2Ref, {
    location: "Transit Warehouse (Zurich)",
    temperature: 12.5,
    timestamp: Date.now()
  });
  console.log("Added Checkpoint 2 (Temperature Spike)");

  console.log("Mock data insertion complete. Check your dashboard!");
  process.exit(0);
}

runMock().catch(console.error);
