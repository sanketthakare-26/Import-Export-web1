import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { products as sampleProducts } from '../data/products'

const CUSTOM_PRODUCTS_KEY = 'gat.customProducts'
const PRODUCT_OVERRIDES_KEY = 'gat.productOverrides'
const DELETED_PRODUCTS_KEY = 'gat.deletedProducts'
const ENQUIRIES_KEY = 'gat.enquiries'

const SEED_ENQUIRIES = [
  {
    id: 'q_seed_1',
    createdAt: '2026-12-26T09:30:00.000Z',
    tradeType: 'import',
    status: 'pending',
    productId: 'basmati-rice',
    productName: 'Basmati Rice',
    buyerName: 'Al Noor Foods Trading LLC',
    buyerEmail: 'procurement@alnoorfoods.ae',
    buyerCountry: 'United Arab Emirates',
    quantity: 50,
    targetPrice: 106000,
    destination: 'Jebel Ali Port, Dubai',
    message: 'Looking for 50 MT of 1121 Extra Long Grain Basmati Rice in 25 kg PP bags. Please share CIF Jebel Ali quote and SGS inspection availability.',
    adminNote: '',
  },
  {
    id: 'q_seed_2',
    createdAt: '2026-12-25T14:15:00.000Z',
    tradeType: 'export',
    status: 'quoted',
    productId: 'turmeric',
    productName: 'Turmeric (Salem / Erode)',
    buyerName: 'Rheinland Spice GmbH',
    buyerEmail: 'sourcing@rheinland-spice.de',
    buyerCountry: 'Germany',
    quantity: 20,
    targetPrice: 162000,
    destination: 'Port of Hamburg, Germany',
    message: 'Requesting export shipment of 20 MT high-curcumin (>3.5%) Salem turmeric fingers with phytosanitary and EU MRL lab report.',
    adminNote: 'FOB Nhava Sheva & CIF Hamburg quote sent on 26 Dec.',
  },
  {
    id: 'q_seed_3',
    createdAt: '2026-12-24T11:00:00.000Z',
    tradeType: 'import',
    status: 'in-review',
    productId: 'fresh-mangoes',
    productName: 'Alphonso Mangoes',
    buyerName: 'Thames Fresh Imports Ltd',
    buyerEmail: 'orders@thamesfresh.co.uk',
    buyerCountry: 'United Kingdom',
    quantity: 12,
    targetPrice: 215000,
    destination: 'London Heathrow Air Cargo',
    message: 'Interested in air-freighted GI-tagged Alphonso mangoes for upcoming season. Need cold-chain packaging specs.',
    adminNote: 'Confirming Ratnagiri orchard allocation for early harvest.',
  },
]

function readJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}

function readInitialEnquiries() {
  try {
    const raw = localStorage.getItem(ENQUIRIES_KEY)
    if (raw === null) return SEED_ENQUIRIES
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : SEED_ENQUIRIES
  } catch {
    return SEED_ENQUIRIES
  }
}

const DataContext = createContext(null)

export function DataProvider({ children }) {
  const [customProducts, setCustomProducts] = useState(() => readJSON(CUSTOM_PRODUCTS_KEY, []))
  const [productOverrides, setProductOverrides] = useState(() => readJSON(PRODUCT_OVERRIDES_KEY, {}))
  const [deletedProductIds, setDeletedProductIds] = useState(() => readJSON(DELETED_PRODUCTS_KEY, []))
  const [enquiries, setEnquiries] = useState(readInitialEnquiries)

  useEffect(() => {
    try {
      localStorage.setItem(CUSTOM_PRODUCTS_KEY, JSON.stringify(customProducts))
    } catch {
      // ignore
    }
  }, [customProducts])

  useEffect(() => {
    try {
      localStorage.setItem(PRODUCT_OVERRIDES_KEY, JSON.stringify(productOverrides))
    } catch {
      // ignore
    }
  }, [productOverrides])

  useEffect(() => {
    try {
      localStorage.setItem(DELETED_PRODUCTS_KEY, JSON.stringify(deletedProductIds))
    } catch {
      // ignore
    }
  }, [deletedProductIds])

  useEffect(() => {
    try {
      localStorage.setItem(ENQUIRIES_KEY, JSON.stringify(enquiries))
    } catch {
      // ignore
    }
  }, [enquiries])

  useEffect(() => {
    const onStorage = (e) => {
      if (e.key === ENQUIRIES_KEY && e.newValue) {
        setEnquiries(readJSON(ENQUIRIES_KEY, []))
      } else if (e.key === CUSTOM_PRODUCTS_KEY && e.newValue) {
        setCustomProducts(readJSON(CUSTOM_PRODUCTS_KEY, []))
      } else if (e.key === PRODUCT_OVERRIDES_KEY && e.newValue) {
        setProductOverrides(readJSON(PRODUCT_OVERRIDES_KEY, {}))
      } else if (e.key === DELETED_PRODUCTS_KEY && e.newValue) {
        setDeletedProductIds(readJSON(DELETED_PRODUCTS_KEY, []))
      }
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  const allProducts = useMemo(() => {
    const deletedSet = new Set(deletedProductIds)
    const activeSamples = sampleProducts
      .filter((p) => !deletedSet.has(p.id))
      .map((p) => (productOverrides[p.id] ? { ...p, ...productOverrides[p.id] } : p))
    const activeCustom = customProducts.filter((p) => !deletedSet.has(p.id))
    return [...activeCustom, ...activeSamples]
  }, [customProducts, productOverrides, deletedProductIds])

  const getProductById = useCallback((id) => allProducts.find((p) => p.id === id), [allProducts])

  const addEnquiry = useCallback((enquiry) => {
    const record = {
      id: `q_${Date.now()}`,
      createdAt: new Date().toISOString(),
      tradeType: enquiry.tradeType || 'import',
      status: enquiry.status || 'pending',
      adminNote: '',
      ...enquiry,
    }
    setEnquiries((prev) => [record, ...prev])
    return record
  }, [])

  const updateEnquiry = useCallback((id, updates) => {
    setEnquiries((prev) =>
      prev.map((q) => (q.id === id ? { ...q, ...updates, updatedAt: new Date().toISOString() } : q)),
    )
  }, [])

  const deleteEnquiry = useCallback((id) => {
    setEnquiries((prev) => prev.filter((q) => q.id !== id))
  }, [])

  const addProduct = useCallback((product) => {
    const record = { id: `p_${Date.now()}`, featured: false, ...product }
    setCustomProducts((prev) => [record, ...prev])
    return record
  }, [])

  const updateProduct = useCallback(
    (id, updates) => {
      const isCustom = customProducts.some((p) => p.id === id)
      if (isCustom) {
        setCustomProducts((prev) => prev.map((p) => (p.id === id ? { ...p, ...updates } : p)))
      } else {
        setProductOverrides((prev) => ({
          ...prev,
          [id]: { ...(prev[id] || {}), ...updates },
        }))
      }
    },
    [customProducts],
  )

  const deleteProduct = useCallback(
    (id) => {
      const isCustom = customProducts.some((p) => p.id === id)
      if (isCustom) {
        setCustomProducts((prev) => prev.filter((p) => p.id !== id))
      } else {
        setDeletedProductIds((prev) => (prev.includes(id) ? prev : [...prev, id]))
      }
    },
    [customProducts],
  )

  const value = useMemo(
    () => ({
      products: allProducts,
      getProductById,
      enquiries,
      addEnquiry,
      updateEnquiry,
      deleteEnquiry,
      addProduct,
      updateProduct,
      deleteProduct,
      customProducts,
    }),
    [
      allProducts,
      getProductById,
      enquiries,
      addEnquiry,
      updateEnquiry,
      deleteEnquiry,
      addProduct,
      updateProduct,
      deleteProduct,
      customProducts,
    ],
  )

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>
}

export function useData() {
  const ctx = useContext(DataContext)
  if (!ctx) throw new Error('useData must be used within DataProvider')
  return ctx
}
