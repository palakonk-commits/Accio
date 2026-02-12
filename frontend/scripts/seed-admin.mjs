import { initializeApp } from 'firebase/app';
import { getAuth, signInWithEmailAndPassword } from 'firebase/auth';
import { getFirestore, doc, setDoc } from 'firebase/firestore';

const app = initializeApp({
  apiKey: 'AIzaSyDl8hzZokBVVTOCGOLP2QAP5aaiydg0foE',
  authDomain: 'accio-a151f.firebaseapp.com',
  projectId: 'accio-a151f',
  storageBucket: 'accio-a151f.firebasestorage.app',
});

const auth = getAuth(app);
const db = getFirestore(app);

async function main() {
  // Sign in as admin
  const cred = await signInWithEmailAndPassword(auth, 'admin@accio.test', 'Admin1234!');
  const uid = cred.user.uid;

  // Set admin profile in Firestore
  await setDoc(doc(db, 'users', uid), {
    uid,
    username: 'admin',
    email: 'admin@accio.test',
    role: 'admin',
    credit_balance: 10000,
    created_at: new Date(),
    updated_at: new Date(),
  });

  console.log('✅ Admin profile created!');
  console.log('   UID:', uid);
  console.log('   Role: admin');
  console.log('   Credit: ฿10,000');
  process.exit(0);
}

main().catch((e) => {
  console.error('❌ Error:', e.message);
  process.exit(1);
});
