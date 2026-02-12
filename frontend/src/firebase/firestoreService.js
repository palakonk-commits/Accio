import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  addDoc,
  updateDoc,
  query,
  where,
  orderBy,
  limit,
  startAfter,
  getCountFromServer,
  serverTimestamp,
  Timestamp,
} from 'firebase/firestore';
import { db } from './config';

/* ────────────────────────── helpers ────────────────────────── */
function toPlain(snap) {
  if (!snap.exists()) return null;
  const data = snap.data();
  // Convert Firestore Timestamps to JS Date strings
  for (const key of Object.keys(data)) {
    if (data[key] instanceof Timestamp) {
      data[key] = data[key].toDate().toISOString();
    }
  }
  return { id: snap.id, ...data };
}

function toPlainList(querySnap) {
  return querySnap.docs.map((d) => {
    const data = d.data();
    for (const key of Object.keys(data)) {
      if (data[key] instanceof Timestamp) {
        data[key] = data[key].toDate().toISOString();
      }
    }
    return { id: d.id, ...data };
  });
}

/* ────────────────────────── Categories ────────────────────────── */
export async function getCategories() {
  const snap = await getDocs(
    query(collection(db, 'categories'), orderBy('sort_order', 'asc'))
  );
  return toPlainList(snap);
}

/* ────────────────────────── Products ────────────────────────── */
export async function getProducts({ category, search } = {}) {
  // Fetch all products (no composite index needed) and filter client-side
  const snap = await getDocs(collection(db, 'products'));
  let list = toPlainList(snap);

  // Filter active only
  list = list.filter((p) => p.active === true);

  // Filter by category slug
  if (category) {
    list = list.filter((p) => p.category_slug === category);
  }

  // Client-side search
  if (search) {
    const lower = search.toLowerCase();
    list = list.filter(
      (p) =>
        p.name?.toLowerCase().includes(lower) ||
        p.description?.toLowerCase().includes(lower)
    );
  }

  // Sort by created_at descending
  list.sort((a, b) => {
    const da = a.created_at ? new Date(a.created_at) : new Date(0);
    const db2 = b.created_at ? new Date(b.created_at) : new Date(0);
    return db2 - da;
  });

  return list;
}

export async function getProduct(slug) {
  const snap = await getDocs(
    query(collection(db, 'products'), where('slug', '==', slug), limit(1))
  );
  if (snap.empty) return null;
  const product = toPlain(snap.docs[0]);

  // Attach category data
  if (product.category_id) {
    const catSnap = await getDoc(doc(db, 'categories', product.category_id));
    product.category = catSnap.exists() ? { id: catSnap.id, ...catSnap.data() } : null;
  }

  return product;
}

/* ────────────────────────── Orders ────────────────────────── */
export async function placeOrder(userId, productId, quantity) {
  // Get the product
  const prodSnap = await getDoc(doc(db, 'products', productId));
  if (!prodSnap.exists()) throw new Error('Product not found');
  const product = prodSnap.data();

  const totalPrice = product.price * quantity;

  // Check user balance
  const userSnap = await getDoc(doc(db, 'users', userId));
  if (!userSnap.exists()) throw new Error('User not found');
  const userData = userSnap.data();

  if (userData.credit_balance < totalPrice) {
    throw new Error('Insufficient balance');
  }

  // Deduct balance
  await updateDoc(doc(db, 'users', userId), {
    credit_balance: userData.credit_balance - totalPrice,
    updated_at: serverTimestamp(),
  });

  // Reduce stock
  if (!product.is_preorder && product.stock < quantity) {
    throw new Error('Not enough stock');
  }
  if (!product.is_preorder) {
    await updateDoc(doc(db, 'products', productId), {
      stock: product.stock - quantity,
    });
  }

  // Grab credentials if available
  let credentials = [];
  if (!product.is_preorder) {
    const credSnap = await getDocs(
      query(
        collection(db, 'product_credentials'),
        where('product_id', '==', productId)
      )
    );
    credentials = toPlainList(credSnap).filter((c) => c.sold === false).slice(0, quantity);
    // Mark as sold
    for (const cred of credentials) {
      await updateDoc(doc(db, 'product_credentials', cred.id), { sold: true });
    }
  }

  const order = {
    user_id: userId,
    product_id: productId,
    product_name: product.name,
    quantity,
    total_price: totalPrice,
    status: 'completed',
    claim_status: 'unclaimed',
    is_preorder: product.is_preorder || false,
    preorder_status: product.is_preorder ? 'waiting' : null,
    queue_number: product.is_preorder ? Date.now() : null,
    credentials: credentials.map((c) => c.credential_data),
    created_at: serverTimestamp(),
    updated_at: serverTimestamp(),
  };

  const ref = await addDoc(collection(db, 'orders'), order);
  return { id: ref.id, ...order };
}

export async function getOrderHistory(userId, { page = 1, per_page = 10 } = {}) {
  const q = query(
    collection(db, 'orders'),
    where('user_id', '==', userId)
  );
  const all = await getDocs(q);
  let allDocs = toPlainList(all);

  // Filter non-preorder & sort client-side
  allDocs = allDocs.filter((o) => !o.is_preorder);
  allDocs.sort((a, b) => {
    const da = a.created_at ? new Date(a.created_at) : new Date(0);
    const db2 = b.created_at ? new Date(b.created_at) : new Date(0);
    return db2 - da;
  });

  const total = allDocs.length;
  const start = (page - 1) * per_page;
  const data = allDocs.slice(start, start + per_page);

  return {
    data,
    current_page: page,
    last_page: Math.ceil(total / per_page) || 1,
    total,
  };
}

export async function getPreorderHistory(userId, { page = 1, per_page = 10 } = {}) {
  const q = query(
    collection(db, 'orders'),
    where('user_id', '==', userId)
  );
  const all = await getDocs(q);
  let allDocs = toPlainList(all);

  // Filter preorder only & sort client-side
  allDocs = allDocs.filter((o) => o.is_preorder === true);
  allDocs.sort((a, b) => {
    const da = a.created_at ? new Date(a.created_at) : new Date(0);
    const db2 = b.created_at ? new Date(b.created_at) : new Date(0);
    return db2 - da;
  });

  const total = allDocs.length;
  const start = (page - 1) * per_page;
  const data = allDocs.slice(start, start + per_page);

  return {
    data,
    current_page: page,
    last_page: Math.ceil(total / per_page) || 1,
    total,
  };
}

export async function getOrder(orderId) {
  const snap = await getDoc(doc(db, 'orders', orderId));
  return toPlain(snap);
}

export async function claimOrder(orderId) {
  await updateDoc(doc(db, 'orders', orderId), {
    claim_status: 'claimed',
    updated_at: serverTimestamp(),
  });
  const snap = await getDoc(doc(db, 'orders', orderId));
  return toPlain(snap);
}

export async function reportOrder(orderId, { issue_type, description }) {
  await addDoc(collection(db, 'reports'), {
    order_id: orderId,
    issue_type,
    description,
    status: 'pending',
    created_at: serverTimestamp(),
  });
}

/* ────────────────────────── Top-Up ────────────────────────── */
export async function getPaymentMethods() {
  const snap = await getDocs(
    query(collection(db, 'payment_methods'), orderBy('sort_order', 'asc'))
  );
  const methods = toPlainList(snap);

  // Provide fallback defaults if collection is empty
  if (methods.length === 0) {
    return [
      { id: 'promptpay', name: 'PromptPay', fee_percent: 0, available: true, sort_order: 1 },
      { id: 'truemoney_wallet', name: 'TrueMoney Wallet', fee_percent: 1.5, available: true, sort_order: 2 },
      { id: 'bank_transfer', name: 'Bank Transfer', fee_percent: 0, available: true, sort_order: 3 },
    ];
  }

  return methods;
}

export async function initiateTopup(userId, amount, paymentMethod) {
  const methods = await getPaymentMethods();
  const method = methods.find((m) => m.id === paymentMethod);
  const feePercent = method?.fee_percent || 0;
  const fee = (amount * feePercent) / 100;
  const netAmount = amount - fee;

  const topup = {
    user_id: userId,
    amount,
    fee,
    net_amount: netAmount,
    payment_method: paymentMethod,
    status: 'pending',
    transaction_id: `TXN-${Date.now()}`,
    qr_data: paymentMethod === 'promptpay'
      ? { qr_available: true, promptpay_id: '0812345678' }
      : null,
    created_at: serverTimestamp(),
    updated_at: serverTimestamp(),
  };

  const ref = await addDoc(collection(db, 'topups'), topup);

  // In a real app the payment would be verified by a webhook.
  // For demo, auto-complete after creation.
  await updateDoc(doc(db, 'topups', ref.id), { status: 'completed' });
  await updateDoc(doc(db, 'users', userId), {
    credit_balance: (await getDoc(doc(db, 'users', userId))).data().credit_balance + netAmount,
    updated_at: serverTimestamp(),
  });

  return { id: ref.id, ...topup, status: 'completed' };
}

export async function getTopupHistory(userId, { page = 1, per_page = 10 } = {}) {
  const q = query(
    collection(db, 'topups'),
    where('user_id', '==', userId)
  );
  const all = await getDocs(q);
  let allDocs = toPlainList(all);

  // Sort client-side
  allDocs.sort((a, b) => {
    const da = a.created_at ? new Date(a.created_at) : new Date(0);
    const db2 = b.created_at ? new Date(b.created_at) : new Date(0);
    return db2 - da;
  });

  const total = allDocs.length;
  const start = (page - 1) * per_page;
  const data = allDocs.slice(start, start + per_page);

  return {
    data,
    current_page: page,
    last_page: Math.ceil(total / per_page) || 1,
    total,
  };
}

/* ────────────────────────── Home / Stats ────────────────────────── */
export async function getHomeData() {
  // Stats
  const [usersSnap, productsSnap, ordersSnap] = await Promise.all([
    getCountFromServer(collection(db, 'users')),
    getCountFromServer(collection(db, 'products')),
    getCountFromServer(collection(db, 'orders')),
  ]);

  // Total stock from active products
  const prodSnap = await getDocs(collection(db, 'products'));
  const activeProducts = toPlainList(prodSnap).filter((p) => p.active === true);
  const totalStock = activeProducts.reduce((sum, p) => sum + (p.stock || 0), 0);

  // Recent purchases (get all orders, sort client-side, take 10)
  const orderSnap = await getDocs(collection(db, 'orders'));
  let recentOrders = toPlainList(orderSnap);
  recentOrders.sort((a, b) => {
    const da = a.created_at ? new Date(a.created_at) : new Date(0);
    const db2 = b.created_at ? new Date(b.created_at) : new Date(0);
    return db2 - da;
  });
  const recentPurchases = recentOrders.slice(0, 10).map((o) => ({
    product_name: o.product_name,
    quantity: o.quantity,
    date: o.created_at,
  }));

  // Announcements (get all, sort client-side, take 5)
  const announceSnap = await getDocs(collection(db, 'announcements'));
  let announcements = toPlainList(announceSnap);
  announcements.sort((a, b) => {
    const da = a.created_at ? new Date(a.created_at) : new Date(0);
    const db2 = b.created_at ? new Date(b.created_at) : new Date(0);
    return db2 - da;
  });
  announcements = announcements.slice(0, 5);

  return {
    stats: {
      total_users: usersSnap.data().count,
      total_products: productsSnap.data().count,
      total_stock: totalStock,
      total_sales: ordersSnap.data().count,
    },
    announcements,
    recent_purchases: recentPurchases,
  };
}

/* ────────────────────────── User Profile ────────────────────────── */
export async function getUserProfile(uid) {
  const snap = await getDoc(doc(db, 'users', uid));
  return toPlain(snap);
}
