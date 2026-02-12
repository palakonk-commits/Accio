import { initializeApp } from 'firebase/app';
import { getFirestore, collection, getDocs } from 'firebase/firestore';

const app = initializeApp({
  apiKey: 'AIzaSyDl8hzZokBVVTOCGOLP2QAP5aaiydg0foE',
  authDomain: 'accio-a151f.firebaseapp.com',
  projectId: 'accio-a151f',
  storageBucket: 'accio-a151f.firebasestorage.app',
});

const db = getFirestore(app);

async function main() {
  console.log('=== CATEGORIES ===');
  const catSnap = await getDocs(collection(db, 'categories'));
  catSnap.docs.forEach((d) => {
    console.log(`  ID: ${d.id}`, JSON.stringify(d.data()));
  });

  console.log('\n=== PRODUCTS ===');
  const prodSnap = await getDocs(collection(db, 'products'));
  prodSnap.docs.forEach((d) => {
    console.log(`  ID: ${d.id}`, JSON.stringify(d.data()));
  });

  process.exit(0);
}

main().catch((err) => { console.error(err); process.exit(1); });
