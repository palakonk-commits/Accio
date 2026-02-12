import { initializeApp } from 'firebase/app';
import { getFirestore, collection, getDocs, query, where, orderBy } from 'firebase/firestore';

const app = initializeApp({
  apiKey: 'AIzaSyDl8hzZokBVVTOCGOLP2QAP5aaiydg0foE',
  authDomain: 'accio-a151f.firebaseapp.com',
  projectId: 'accio-a151f',
  storageBucket: 'accio-a151f.firebasestorage.app',
});

const db = getFirestore(app);

async function main() {
  // Test 1: Simple query - all products
  console.log('=== Test 1: All products (no filter) ===');
  try {
    const snap1 = await getDocs(collection(db, 'products'));
    console.log(`  Found: ${snap1.size} products`);
    snap1.docs.forEach((d) => console.log(`  - ${d.data().name} (active: ${d.data().active}, type: ${typeof d.data().active})`));
  } catch (err) {
    console.error('  ERROR:', err.message);
  }

  // Test 2: Query with active == true + orderBy
  console.log('\n=== Test 2: active == true + orderBy created_at ===');
  try {
    const snap2 = await getDocs(query(collection(db, 'products'), where('active', '==', true), orderBy('created_at', 'desc')));
    console.log(`  Found: ${snap2.size} products`);
  } catch (err) {
    console.error('  ERROR:', err.message);
  }

  // Test 3: Query with active == true + category_slug + orderBy  
  console.log('\n=== Test 3: active == true + category_slug == "11" + orderBy ===');
  try {
    const snap3 = await getDocs(query(collection(db, 'products'), where('active', '==', true), where('category_slug', '==', '11'), orderBy('created_at', 'desc')));
    console.log(`  Found: ${snap3.size} products`);
  } catch (err) {
    console.error('  ERROR:', err.message);
  }

  // Test 4: Only active filter
  console.log('\n=== Test 4: active == true only ===');
  try {
    const snap4 = await getDocs(query(collection(db, 'products'), where('active', '==', true)));
    console.log(`  Found: ${snap4.size} products`);
  } catch (err) {
    console.error('  ERROR:', err.message);
  }

  process.exit(0);
}

main().catch((err) => { console.error(err); process.exit(1); });
