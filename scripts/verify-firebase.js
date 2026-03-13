
require('dotenv').config({ path: '.env.local' });
const { initializeApp } = require('firebase/app');
const { getFirestore, doc, getDoc } = require('firebase/firestore');

const firebaseConfig = {
    apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
    authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
    projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
    storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
    appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

console.log('Testing Firebase Connection...');
console.log('Project ID:', firebaseConfig.projectId);

if (!firebaseConfig.apiKey) {
    console.error('ERROR: Missing environment variables. Make sure .env.local is loaded.');
    process.exit(1);
}

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

async function checkConnection() {
    try {
        // Attempt to read a non-existent document. 
        // If we get "null" (meaning not found) or a permission error, we are CONNECTED.
        // If we get a network error, we are NOT connected.
        console.log('Attempting to reach Firestore...');
        const docRef = doc(db, 'test_collection', 'test_doc');

        // We expect this to fail with permission-denied (if rules work) 
        // OR succeed with null (if rules allow read).
        // The important thing is that it DOES NOT timeout.
        try {
            await getDoc(docRef);
            console.log('✅ SUCCESS: Connected to Firestore! (Read operation completed)');
        } catch (e) {
            if (e.code === 'permission-denied') {
                console.log('✅ SUCCESS: Connected to Firestore! (Permission denied as expected for test doc, but server was reached)');
            } else {
                throw e;
            }
        }
    } catch (error) {
        console.error('❌ FAILED: Could not connect to Firestore.');
        console.error('Error details:', error.message);
        process.exit(1);
    }
}

checkConnection();
