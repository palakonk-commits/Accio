import { auth } from '../firebase/config';
import {
  loginUser,
  registerUser,
  logoutUser,
  getCurrentUserProfile,
  resetPassword,
  changePassword,
} from '../firebase/authService';
import {
  getCategories,
  getProducts,
  getProduct,
  placeOrder,
  getOrderHistory,
  getPreorderHistory,
  getOrder,
  claimOrder,
  reportOrder,
  getPaymentMethods,
  initiateTopup,
  getTopupHistory,
  getHomeData,
  getUserProfile,
} from '../firebase/firestoreService';

/* ── helpers to keep the same interface pages already use ── */
function uid() {
  return auth.currentUser?.uid;
}

export const authService = {
  login: (email, password) => loginUser(email, password),
  register: (data) => registerUser(data),
  logout: () => logoutUser(),
  me: () => getCurrentUserProfile(),
  forgotPassword: (email) => resetPassword(email),
  resetPassword: (email) => resetPassword(email),
};

export const userService = {
  getProfile: () => getUserProfile(uid()),
  changePassword: ({ current_password, new_password }) =>
    changePassword(current_password, new_password),
};

export const productService = {
  getCategories: () => getCategories(),
  getProducts: (params = {}) => getProducts(params),
  getProduct: (slug) => getProduct(slug),
};

export const orderService = {
  placeOrder: (productId, quantity) => placeOrder(uid(), productId, quantity),
  getOrderHistory: (params = {}) => getOrderHistory(uid(), params),
  getPreorderHistory: (params = {}) => getPreorderHistory(uid(), params),
  getOrder: (id) => getOrder(id),
  claimOrder: (id) => claimOrder(id),
  reportOrder: (id, data) => reportOrder(id, data),
};

export const topupService = {
  getPaymentMethods: () => getPaymentMethods(),
  initiateTopup: (amount, paymentMethod) => initiateTopup(uid(), amount, paymentMethod),
  getHistory: (params = {}) => getTopupHistory(uid(), params),
};

export const homeService = {
  getData: () => getHomeData(),
};

