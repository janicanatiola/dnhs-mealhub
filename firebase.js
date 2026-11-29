
// DNHS MealHub Firebase setup

const firebaseConfig = {
  apiKey: "AIzaSyA6htOpoLQFKzLwXuHFpADjzymcAKXBRZU",
  authDomain: "dnhs-mealhub.firebaseapp.com",
  projectId: "dnhs-mealhub",
  storageBucket: "dnhs-mealhub.firebasestorage.app",
  messagingSenderId: "890490482703",
  appId: "1:890490482703:web:8627555c12525bb216f37a",
  measurementId: "G-P0SC5F2G4Z"
};

if (!firebase.apps.length) {
  firebase.initializeApp(firebaseConfig);
}

const auth = firebase.auth();
const db = firebase.firestore();

const MENU_COLLECTION = "menu";
const ORDERS_COLLECTION = "orders";

function money(value) {
  return Number(value || 0).toLocaleString("en-PH", {
    maximumFractionDigits: 2
  });
}

// Get menu items once
async function getMenuItems() {
  const snapshot = await db.collection(MENU_COLLECTION).get();

  return snapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data()
  }));
}

// Automatically listen for menu changes across devices
function subscribeToMenu(callback, onError = console.error) {
  return db.collection(MENU_COLLECTION).onSnapshot(
    snapshot => {
      const foods = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));

      callback(foods);
    },
    error => {
      console.error("Menu update error:", error);
      onError(error);
    }
  );
}

// Add or update a menu item
async function saveMenuItem(item) {
  const id = item.id
    ? String(item.id)
    : db.collection(MENU_COLLECTION).doc().id;

  const food = {
    name: String(item.name || "").trim(),
    description: String(item.description || "").trim(),
    category: String(item.category || "Meals"),
    price: Number(item.price),
    emoji: String(item.emoji || "🍽️"),
    image: String(item.image || ""),
    available: item.available !== false,
    updatedAt: firebase.firestore.FieldValue.serverTimestamp()
  };

  if (!food.name || !Number.isFinite(food.price) || food.price < 0) {
    throw new Error("Enter a food name and a valid price.");
  }

  await db.collection(MENU_COLLECTION).doc(id).set(food, {
    merge: true
  });

  return id;
}

// Change food availability
async function setMenuAvailability(id, available) {
  await db.collection(MENU_COLLECTION).doc(String(id)).update({
    available: Boolean(available)
  });
}

// Delete a menu item
async function deleteMenuItem(id) {
  await db.collection(MENU_COLLECTION).doc(String(id)).delete();
}
