import React, { createContext, useContext, useEffect, useState } from "react";
import {
  collection,
  addDoc,
  deleteDoc,
  doc,
  onSnapshot,
  updateDoc,
  getDocs,
  Timestamp,
} from "firebase/firestore";
import { db } from "./firebaseConfig";
import { useAuth } from "./AuthContext";

const AppContext = createContext();

export function AppProvider({ children }) {
  const { user } = useAuth(); // << aguarda login
  const [products, setProducts] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [sales, setSales] = useState([]);

  // PRODUCTS
  useEffect(() => {
    if (!user) { setProducts([]); return; }
    const unsubscribe = onSnapshot(collection(db, "products"), (snapshot) => {
      const list = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
      setProducts(list);
    });
    return () => unsubscribe();
  }, [user]);

  const addProduct = async (product) => {
    await addDoc(collection(db, "products"), { ...product, createdAt: Timestamp.now() });
  };
  const deleteProduct = async (id) => deleteDoc(doc(db, "products", id));
  const updateProduct = async (id, updated) => updateDoc(doc(db, "products", id), updated);

  // CUSTOMERS
  useEffect(() => {
    if (!user) { setCustomers([]); return; }
    const unsubscribe = onSnapshot(collection(db, "customers"), (snapshot) => {
      const list = snapshot.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          ...data,
          aniversario: data.aniversario
            ? data.aniversario.toDate().toISOString().slice(0, 10)
            : "",
          createdAt: data.createdAt ? data.createdAt.toDate().toISOString() : null,
        };
      });
      setCustomers(list);
    });
    return () => unsubscribe();
  }, [user]);

 const addCustomer = async (cliente) => {
  // pega todos os códigos existentes
  const snap = await getDocs(collection(db, "customers"));
  const usados = new Set();

  snap.forEach((d) => {
    const c = d.data()?.codigo;
    const n = parseInt(String(c), 10);
    if (Number.isFinite(n)) usados.add(n);
  });

  // encontra o menor número livre (1, 2, 3, ...)
  let prox = 1;
  while (usados.has(prox)) prox++;
  const codigo = String(prox).padStart(3, "0");

  await addDoc(collection(db, "customers"), {
    ...cliente,
    codigo,
    aniversario: cliente.aniversario
      ? Timestamp.fromDate(new Date(cliente.aniversario))
      : null,
    createdAt: Timestamp.now(),
  });
};
  const deleteCustomer = async (id) => deleteDoc(doc(db, "customers", id));
  const updateCustomer = async (id, updated) => updateDoc(doc(db, "customers", id), updated);

  // SALES
  useEffect(() => {
    if (!user) { setSales([]); return; }
    const unsubscribe = onSnapshot(collection(db, "sales"), (snapshot) => {
      const list = snapshot.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          ...data,
          data: data.data ? new Date(data.data).toISOString() : null,
          createdAt: data.createdAt ? data.createdAt.toDate().toISOString() : null,
        };
      });
      setSales(list);
    });
    return () => unsubscribe();
  }, [user]);

  const addSale = async (sale) =>
    addDoc(collection(db, "sales"), { ...sale, createdAt: Timestamp.now() });
  const deleteSale = async (id) => deleteDoc(doc(db, "sales", id));

  return (
    <AppContext.Provider
      value={{
        products, customers, sales,
        addProduct, deleteProduct, updateProduct,
        addCustomer, deleteCustomer, updateCustomer,
        addSale, deleteSale,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useAppContext() {
  return useContext(AppContext);
}