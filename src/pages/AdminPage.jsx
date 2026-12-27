import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowDownLeft,
  ArrowUpRight,
  CheckCircle2,
  Edit3,
  ExternalLink,
  Eye,
  EyeOff,
  Globe,
  Inbox,
  LogOut,
  MessageSquare,
  Package,
  Plus,
  Search,
  ShieldCheck,
  Star,
  Trash2,
  Upload,
  X,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useData } from '../context/DataContext'
import { useLanguage } from '../i18n/LanguageContext'
import { categories, getCategory } from '../data/categories'
import { formatPrice } from '../data/products'
import Container from '../components/ui/Container'

const CATEGORY_DEFAULT_IMAGES = {
  grains: '/images/products/basmati-rice.jpg',
  pulses: '/images/products/green-gram.jpg',
  spices: '/images/products/turmeric.jpg',
  'fresh-fruits': '/images/products/fresh-mangoes.jpg',
  'fresh-vegetables': '/images/products/fresh-onions.jpg',
  'oilseeds-fibres': '/images/products/cotton.jpg',
}

const ENQUIRY_STATUSES = [
  { value: 'pending', label: 'Pending', badge: 'bg-amber-100 text-amber-800 border-amber-200' },
  { value: 'in-review', label: 'In Review', badge: 'bg-sky-100 text-sky-800 border-sky-200' },
  { value: 'quoted', label: 'Quoted', badge: 'bg-indigo-100 text-indigo-800 border-indigo-200' },
  { value: 'approved', label: 'Approved', badge: 'bg-emerald-100 text-emerald-800 border-emerald-200' },
  { value: 'rejected', label: 'Rejected', badge: 'bg-red-100 text-red-800 border-red-200' },
]

const AVAILABILITY_OPTIONS = [
  { value: 'in-stock', label: 'In Stock', badge: 'bg-emerald-100 text-emerald-800' },
  { value: 'seasonal', label: 'Seasonal', badge: 'bg-amber-100 text-amber-800' },
  { value: 'out-of-stock', label: 'Out of Stock', badge: 'bg-red-100 text-red-800' },
]

const emptyProductForm = {
  name: '',
  category: 'grains',
  location: '',
  price: '',
  unit: 'MT',
  quantity: '',
  moq: '10',
  grade: '',
  packaging: '',
  harvestSeason: '',
  moisture: '',
  hsCode: '',
  exporterName: '',
  availability: 'in-stock',
  featured: false,
  image: '',
  description: '',
}

const emptyEnquiryForm = {
  tradeType: 'import',
  productId: '',
  productName: '',
  buyerName: '',
  buyerEmail: '',
  buyerCountry: '',
  destination: '',
  quantity: '',
  targetPrice: '',
  message: '',
  status: 'pending',
  adminNote: '',
}

function getStatusMeta(status) {
  return ENQUIRY_STATUSES.find((s) => s.value === status) || ENQUIRY_STATUSES[0]
}

function getAvailabilityMeta(availability) {
  return AVAILABILITY_OPTIONS.find((a) => a.value === availability) || AVAILABILITY_OPTIONS[0]
}

function AdminLoginView({ onLogin }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!email.trim() || !password) {
      setError('Please enter both the admin email and password.')
      return
    }
    const result = onLogin(email, password)
    if (!result.ok) {
      setError('Invalid admin credentials. Please check your email and password.')
    }
  }

  return (
    <section className="min-h-[75vh] bg-cream py-14 sm:py-20">
      <Container className="flex justify-center">
        <div className="w-full max-w-md overflow-hidden rounded-3xl border border-forest-800/15 bg-white shadow-card">
          <div className="bg-forest-900 px-7 py-7 text-white">
            <span className="inline-flex items-center gap-2 rounded-full border border-gold-300/30 bg-gold-300/10 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.16em] text-gold-300">
              <ShieldCheck className="h-3.5 w-3.5" /> Admin Portal
            </span>
            <h1 className="mt-4 font-display text-2xl font-semibold sm:text-3xl">Admin Panel Access</h1>
            <p className="mt-1.5 text-sm text-white/75">
              Sign in with your administrator email and password to manage import/export enquiries and web products.
            </p>
          </div>

          <form onSubmit={handleSubmit} noValidate className="space-y-5 p-7">
            {error && (
              <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
                {error}
              </div>
            )}

            <div>
              <label htmlFor="admin-email" className="mb-1.5 block text-xs font-bold text-forest-900">
                Admin Email *
              </label>
              <input
                id="admin-email"
                type="email"
                autoComplete="username"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value)
                  setError('')
                }}
                placeholder="example@gmail.com"
                className="input-field"
              />
            </div>

            <div>
              <label htmlFor="admin-password" className="mb-1.5 block text-xs font-bold text-forest-900">
                Password *
              </label>
              <div className="relative">
                <input
                  id="admin-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value)
                    setError('')
                  }}
                  placeholder="Enter admin password"
                  className="input-field pr-11"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-forest-900"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <button type="submit" className="btn-primary w-full py-3.5">
              Sign In to Admin Panel
            </button>
          </form>
        </div>
      </Container>
    </section>
  )
}

export default function AdminPage() {
  const { language } = useLanguage()
  const { adminUser, isAdmin, loginAdmin, logoutAdmin } = useAuth()
  const {
    products,
    enquiries,
    addEnquiry,
    updateEnquiry,
    deleteEnquiry,
    addProduct,
    updateProduct,
    deleteProduct,
  } = useData()

  const [activeTab, setActiveTab] = useState('enquiries')
  const [toast, setToast] = useState('')

  // Enquiry filters & modals
  const [enquirySearch, setEnquirySearch] = useState('')
  const [tradeFilter, setTradeFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState('all')
  const [selectedEnquiry, setSelectedEnquiry] = useState(null)
  const [noteDraft, setNoteDraft] = useState('')
  const [statusDraft, setStatusDraft] = useState('pending')
  const [addEnquiryOpen, setAddEnquiryOpen] = useState(false)
  const [enquiryForm, setEnquiryForm] = useState(emptyEnquiryForm)
  const [enquiryErrors, setEnquiryErrors] = useState({})

  // Product filters & modals
  const [productSearch, setProductSearch] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [availabilityFilter, setAvailabilityFilter] = useState('all')
  const [productModalOpen, setProductModalOpen] = useState(false)
  const [editingProductId, setEditingProductId] = useState(null)
  const [productForm, setProductForm] = useState(emptyProductForm)
  const [productErrors, setProductErrors] = useState({})

  const showToast = (msg) => {
    setToast(msg)
    setTimeout(() => setToast(''), 3500)
  }

  const stats = useMemo(() => {
    const pendingCount = enquiries.filter((q) => (q.status || 'pending') === 'pending').length
    const importCount = enquiries.filter((q) => (q.tradeType || 'import') === 'import').length
    const exportCount = enquiries.filter((q) => q.tradeType === 'export').length
    const featuredCount = products.filter((p) => p.featured).length
    return { pendingCount, importCount, exportCount, featuredCount }
  }, [enquiries, products])

  const filteredEnquiries = useMemo(() => {
    const q = enquirySearch.trim().toLowerCase()
    return enquiries.filter((item) => {
      const tradeType = item.tradeType || 'import'
      const status = item.status || 'pending'
      if (tradeFilter !== 'all' && tradeType !== tradeFilter) return false
      if (statusFilter !== 'all' && status !== statusFilter) return false
      if (!q) return true
      return [
        item.productName,
        item.buyerName,
        item.buyerEmail,
        item.buyerCountry,
        item.destination,
        item.message,
      ]
        .filter(Boolean)
        .some((val) => String(val).toLowerCase().includes(q))
    })
  }, [enquiries, enquirySearch, tradeFilter, statusFilter])

  const filteredProducts = useMemo(() => {
    const q = productSearch.trim().toLowerCase()
    return products.filter((item) => {
      if (categoryFilter !== 'all' && item.category !== categoryFilter) return false
      if (availabilityFilter !== 'all' && item.availability !== availabilityFilter) return false
      if (!q) return true
      const nameEn = item.name?.en || ''
      const nameLang = item.name?.[language] || ''
      const loc = item.location?.[language] || item.location?.en || ''
      return [nameEn, nameLang, loc, item.hsCode, item.exporter?.name]
        .filter(Boolean)
        .some((val) => String(val).toLowerCase().includes(q))
    })
  }, [products, productSearch, categoryFilter, availabilityFilter, language])

  if (!isAdmin) {
    return <AdminLoginView onLogin={loginAdmin} />
  }

  // Enquiry Handlers
  const openEnquiryDetail = (enquiry) => {
    setSelectedEnquiry(enquiry)
    setNoteDraft(enquiry.adminNote || '')
    setStatusDraft(enquiry.status || 'pending')
  }

  const handleSaveEnquiryManage = (e) => {
    e.preventDefault()
    if (!selectedEnquiry) return
    updateEnquiry(selectedEnquiry.id, {
      status: statusDraft,
      adminNote: noteDraft.trim(),
    })
    setSelectedEnquiry(null)
    showToast('Enquiry updated successfully.')
  }

  const handleCreateEnquiry = (e) => {
    e.preventDefault()
    const next = {}
    if (!enquiryForm.productName.trim()) next.productName = 'Product name is required.'
    if (!enquiryForm.buyerName.trim()) next.buyerName = 'Buyer / company name is required.'
    if (!enquiryForm.destination.trim()) next.destination = 'Destination port / country is required.'
    if (!enquiryForm.quantity || Number(enquiryForm.quantity) <= 0) next.quantity = 'Enter valid quantity.'
    if (!enquiryForm.message.trim()) next.message = 'Enquiry details are required.'
    setEnquiryErrors(next)
    if (Object.keys(next).length > 0) return

    addEnquiry({
      tradeType: enquiryForm.tradeType,
      productId: enquiryForm.productId || '',
      productName: enquiryForm.productName.trim(),
      buyerName: enquiryForm.buyerName.trim(),
      buyerEmail: enquiryForm.buyerEmail.trim() || 'N/A',
      buyerCountry: enquiryForm.buyerCountry.trim() || enquiryForm.destination.trim(),
      destination: enquiryForm.destination.trim(),
      quantity: Number(enquiryForm.quantity),
      targetPrice: enquiryForm.targetPrice ? Number(enquiryForm.targetPrice) : null,
      message: enquiryForm.message.trim(),
      status: enquiryForm.status,
      adminNote: enquiryForm.adminNote.trim(),
    })
    setAddEnquiryOpen(false)
    setEnquiryForm(emptyEnquiryForm)
    setEnquiryErrors({})
    showToast('New trade enquiry added.')
  }

  // Product Handlers
  const openCreateProduct = () => {
    setEditingProductId(null)
    setProductForm(emptyProductForm)
    setProductErrors({})
    setProductModalOpen(true)
  }

  const openEditProduct = (product) => {
    setEditingProductId(product.id)
    setProductForm({
      name: product.name?.[language] || product.name?.en || '',
      category: product.category || 'grains',
      location: product.location?.[language] || product.location?.en || '',
      price: String(product.price ?? ''),
      unit: product.unit || 'MT',
      quantity: String(product.quantity ?? ''),
      moq: String(product.moq ?? 10),
      grade: product.grade?.[language] || product.grade?.en || '',
      packaging: product.packaging?.[language] || product.packaging?.en || '',
      harvestSeason: product.harvestSeason?.[language] || product.harvestSeason?.en || '',
      moisture: product.moisture || '',
      hsCode: product.hsCode || '',
      exporterName: product.exporter?.name || '',
      availability: product.availability || 'in-stock',
      featured: Boolean(product.featured),
      image: product.image || '',
      description: product.description?.[language] || product.description?.en || '',
    })
    setProductErrors({})
    setProductModalOpen(true)
  }

  const handleImageFileUpload = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setProductForm((prev) => ({ ...prev, image: reader.result }))
      }
    }
    reader.readAsDataURL(file)
  }

  const handleSaveProduct = (e) => {
    e.preventDefault()
    const next = {}
    if (!productForm.name.trim()) next.name = 'Product name is required.'
    if (!productForm.category) next.category = 'Category is required.'
    if (!productForm.location.trim()) next.location = 'Origin location is required.'
    if (!productForm.price || Number(productForm.price) <= 0) next.price = 'Enter a valid price.'
    if (!productForm.quantity || Number(productForm.quantity) <= 0) next.quantity = 'Enter a valid quantity.'
    if (!productForm.description.trim()) next.description = 'Description is required.'
    setProductErrors(next)
    if (Object.keys(next).length > 0) return

    const loc = (val) => ({ en: val, hi: val, mr: val })
    const resolvedImage =
      productForm.image.trim() ||
      CATEGORY_DEFAULT_IMAGES[productForm.category] ||
      '/images/editorial/editorial-harvest.jpg'

    const payload = {
      name: loc(productForm.name.trim()),
      category: productForm.category,
      location: loc(productForm.location.trim()),
      price: Number(productForm.price),
      currency: 'INR',
      unit: productForm.unit.trim() || 'MT',
      quantity: Number(productForm.quantity),
      moq: Number(productForm.moq) > 0 ? Number(productForm.moq) : 10,
      grade: loc(productForm.grade.trim() || 'Export Grade · Premium'),
      packaging: loc(productForm.packaging.trim() || '25 kg / 50 kg PP bags'),
      harvestSeason: loc(productForm.harvestSeason.trim() || 'Year-round'),
      moisture: productForm.moisture.trim() || '≤ 12%',
      hsCode: productForm.hsCode.trim() || '0000.00',
      availability: productForm.availability,
      featured: Boolean(productForm.featured),
      image: resolvedImage,
      description: loc(productForm.description.trim()),
      exporter: {
        name: productForm.exporterName.trim() || 'Global Agro Trade Verified Desk',
        location: productForm.location.trim(),
        since: String(new Date().getFullYear()),
      },
    }

    if (editingProductId) {
      updateProduct(editingProductId, payload)
      showToast('Product updated on website.')
    } else {
      addProduct(payload)
      showToast('Product added from web and published to catalogue.')
    }
    setProductModalOpen(false)
    setEditingProductId(null)
    setProductForm(emptyProductForm)
  }

  return (
    <>
      <section className="bg-forest-900 py-10 text-white sm:py-12">
        <Container>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full border border-gold-300/30 bg-gold-300/10 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.16em] text-gold-300">
                <ShieldCheck className="h-3.5 w-3.5" /> Admin Control Panel
              </span>
              <h1 className="mt-3 font-display text-3xl font-semibold sm:text-4xl">
                Import & Export Management
              </h1>
              <p className="mt-1.5 text-sm text-white/75">
                Signed in as <strong className="text-gold-300">{adminUser?.email}</strong> · Manage trade enquiries
                and add or update web products.
              </p>
            </div>
            <button
              type="button"
              onClick={logoutAdmin}
              className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-white/20"
            >
              <LogOut className="h-4 w-4" /> Sign Out Admin
            </button>
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-white/70">Total Enquiries</p>
              <p className="mt-2 font-display text-3xl font-semibold text-white">{enquiries.length}</p>
              <p className="mt-1 text-xs text-gold-300">{stats.pendingCount} pending review</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-white/70">Import Enquiries</p>
              <p className="mt-2 font-display text-3xl font-semibold text-white">{stats.importCount}</p>
              <p className="mt-1 text-xs text-white/70">Inbound buyer requests</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-white/70">Export Enquiries</p>
              <p className="mt-2 font-display text-3xl font-semibold text-white">{stats.exportCount}</p>
              <p className="mt-1 text-xs text-white/70">Outbound shipment orders</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-white/70">Live Web Products</p>
              <p className="mt-2 font-display text-3xl font-semibold text-white">{products.length}</p>
              <p className="mt-1 text-xs text-gold-300">{stats.featuredCount} featured on home</p>
            </div>
          </div>
        </Container>
      </section>

      <Container className="py-10 sm:py-12">
        {toast && (
          <div className="mb-6 flex items-center gap-2.5 rounded-2xl border border-emerald-200 bg-emerald-50 px-5 py-3 text-sm font-semibold text-emerald-800">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{toast}</span>
          </div>
        )}

        {/* Navigation Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-forest-800/10 pb-5">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setActiveTab('enquiries')}
              className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-bold transition ${
                activeTab === 'enquiries' ? 'bg-forest-800 text-white' : 'text-forest-800 hover:bg-forest-50'
              }`}
            >
              <Inbox className="h-4 w-4" />
              Import / Export Enquiries
              <span className="rounded-full bg-gold-300 px-2 py-0.5 text-[11px] text-forest-950">
                {enquiries.length}
              </span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('products')}
              className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-bold transition ${
                activeTab === 'products' ? 'bg-forest-800 text-white' : 'text-forest-800 hover:bg-forest-50'
              }`}
            >
              <Package className="h-4 w-4" />
              Manage Web Products
              <span className="rounded-full bg-forest-100 px-2 py-0.5 text-[11px] text-forest-900">
                {products.length}
              </span>
            </button>
          </div>

          {activeTab === 'enquiries' ? (
            <button type="button" onClick={() => setAddEnquiryOpen(true)} className="btn-primary">
              <Plus className="h-4 w-4" /> Add Enquiry
            </button>
          ) : (
            <button type="button" onClick={openCreateProduct} className="btn-primary">
              <Plus className="h-4 w-4" /> Add Product from Web
            </button>
          )}
        </div>

        {/* TAB 1: ENQUIRIES */}
        {activeTab === 'enquiries' && (
          <div className="mt-7 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-forest-800/10 bg-white p-4 shadow-soft">
              <div className="relative min-w-[240px] flex-1">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
                <input
                  type="text"
                  value={enquirySearch}
                  onChange={(e) => setEnquirySearch(e.target.value)}
                  placeholder="Search by product, buyer, email, destination..."
                  className="input-field pl-10"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {[
                  ['all', 'All Trade'],
                  ['import', 'Import'],
                  ['export', 'Export'],
                ].map(([val, label]) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setTradeFilter(val)}
                    className={`rounded-full px-3.5 py-2 text-xs font-bold transition ${
                      tradeFilter === val
                        ? 'bg-forest-800 text-white'
                        : 'border border-forest-800/15 bg-cream text-forest-900 hover:bg-forest-50'
                    }`}
                  >
                    {label}
                  </button>
                ))}

                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  aria-label="Filter by enquiry status"
                  className="input-field w-auto py-2 text-xs font-semibold"
                >
                  <option value="all">All Statuses</option>
                  {ENQUIRY_STATUSES.map((s) => (
                    <option key={s.value} value={s.value}>
                      {s.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {filteredEnquiries.length === 0 ? (
              <div className="rounded-3xl border border-dashed border-forest-800/20 bg-white p-14 text-center">
                <Inbox className="mx-auto h-10 w-10 text-forest-500" />
                <h2 className="mt-4 font-display text-xl font-bold text-forest-900">No enquiries match your filters</h2>
                <p className="mt-2 text-sm text-muted">
                  Try clearing your search filter or add a new import/export enquiry.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredEnquiries.map((q) => {
                  const tradeType = q.tradeType || 'import'
                  const statusMeta = getStatusMeta(q.status)
                  return (
                    <div
                      key={q.id}
                      className="rounded-2xl border border-forest-800/10 bg-white p-6 shadow-soft transition hover:border-forest-800/25"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-4">
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span
                              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider ${
                                tradeType === 'export'
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : 'bg-sky-100 text-sky-800'
                              }`}
                            >
                              {tradeType === 'export' ? (
                                <ArrowUpRight className="h-3 w-3" />
                              ) : (
                                <ArrowDownLeft className="h-3 w-3" />
                              )}
                              {tradeType}
                            </span>
                            <span className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${statusMeta.badge}`}>
                              {statusMeta.label}
                            </span>
                            <span className="text-xs text-muted">
                              {new Date(q.createdAt).toLocaleDateString()} ·{' '}
                              {new Date(q.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </span>
                          </div>

                          <h3 className="font-display text-lg font-bold text-forest-900">{q.productName}</h3>
                          <p className="text-xs text-muted">
                            <strong className="text-forest-900">{q.buyerName}</strong> ({q.buyerCountry}) ·{' '}
                            {q.buyerEmail}
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <select
                            value={q.status || 'pending'}
                            onChange={(e) => {
                              updateEnquiry(q.id, { status: e.target.value })
                              showToast(`Enquiry marked as ${getStatusMeta(e.target.value).label}.`)
                            }}
                            aria-label="Update enquiry status"
                            className="input-field w-auto py-1.5 text-xs font-semibold"
                          >
                            {ENQUIRY_STATUSES.map((s) => (
                              <option key={s.value} value={s.value}>
                                {s.label}
                              </option>
                            ))}
                          </select>

                          <button
                            type="button"
                            onClick={() => openEnquiryDetail(q)}
                            className="btn-outline px-3 py-1.5 text-xs"
                          >
                            <MessageSquare className="h-3.5 w-3.5" /> Manage / Note
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              deleteEnquiry(q.id)
                              showToast('Enquiry deleted.')
                            }}
                            aria-label="Delete enquiry"
                            className="rounded-xl border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-700 transition hover:bg-red-50"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>

                      <div className="mt-4 grid gap-3 rounded-xl bg-cream/70 p-4 text-xs sm:grid-cols-3">
                        <div>
                          <span className="font-semibold text-muted">Quantity:</span>{' '}
                          <strong className="text-forest-900">{q.quantity} MT</strong>
                        </div>
                        <div>
                          <span className="font-semibold text-muted">Target Price:</span>{' '}
                          <strong className="text-forest-900">
                            {q.targetPrice ? formatPrice(q.targetPrice, 'INR', 'MT') : 'Open / Best Quote'}
                          </strong>
                        </div>
                        <div>
                          <span className="font-semibold text-muted">Destination:</span>{' '}
                          <strong className="text-forest-900">{q.destination}</strong>
                        </div>
                      </div>

                      <p className="mt-3 text-sm leading-relaxed text-ink">{q.message}</p>

                      {q.adminNote && (
                        <div className="mt-3 rounded-xl border border-forest-200 bg-forest-50 px-4 py-2.5 text-xs text-forest-900">
                          <span className="font-bold">Admin Note:</span> {q.adminNote}
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        )}

        {/* TAB 2: PRODUCTS */}
        {activeTab === 'products' && (
          <div className="mt-7 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-forest-800/10 bg-white p-4 shadow-soft">
              <div className="relative min-w-[240px] flex-1">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
                <input
                  type="text"
                  value={productSearch}
                  onChange={(e) => setProductSearch(e.target.value)}
                  placeholder="Search products by name, origin, HS code, exporter..."
                  className="input-field pl-10"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  aria-label="Filter by category"
                  className="input-field w-auto py-2 text-xs font-semibold"
                >
                  <option value="all">All Categories</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name[language] || c.name.en}
                    </option>
                  ))}
                </select>

                <select
                  value={availabilityFilter}
                  onChange={(e) => setAvailabilityFilter(e.target.value)}
                  aria-label="Filter by availability"
                  className="input-field w-auto py-2 text-xs font-semibold"
                >
                  <option value="all">All Availability</option>
                  {AVAILABILITY_OPTIONS.map((a) => (
                    <option key={a.value} value={a.value}>
                      {a.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {filteredProducts.length === 0 ? (
              <div className="rounded-3xl border border-dashed border-forest-800/20 bg-white p-14 text-center">
                <Package className="mx-auto h-10 w-10 text-forest-500" />
                <h2 className="mt-4 font-display text-xl font-bold text-forest-900">No products found</h2>
                <p className="mt-2 text-sm text-muted">
                  Add a new product from the web or adjust your filters.
                </p>
              </div>
            ) : (
              <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                {filteredProducts.map((p) => {
                  const cat = getCategory(p.category)
                  const availMeta = getAvailabilityMeta(p.availability)
                  return (
                    <div
                      key={p.id}
                      className="flex flex-col overflow-hidden rounded-2xl border border-forest-800/10 bg-white shadow-soft"
                    >
                      <div className="relative aspect-[16/10] bg-forest-50">
                        <img
                          src={p.image}
                          alt={p.name?.[language] || p.name?.en}
                          className="h-full w-full object-cover"
                        />
                        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
                          <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${availMeta.badge}`}>
                            {availMeta.label}
                          </span>
                          {p.featured && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-gold-300 px-2.5 py-0.5 text-[11px] font-bold text-forest-950">
                              <Star className="h-3 w-3 fill-current" /> Featured
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="flex flex-1 flex-col p-5">
                        <p className="text-[11px] font-bold uppercase tracking-wider text-forest-600">
                          {cat?.name?.[language] || cat?.name?.en || p.category}
                        </p>
                        <h3 className="mt-1 font-display text-lg font-bold text-forest-900">
                          {p.name?.[language] || p.name?.en}
                        </h3>
                        <p className="mt-0.5 text-xs text-muted">
                          {p.location?.[language] || p.location?.en} · {p.quantity} {p.unit || 'MT'} available
                        </p>
                        <p className="mt-2 font-display text-lg font-bold text-forest-800">
                          {formatPrice(p.price, p.currency || 'INR', p.unit || 'MT')}
                        </p>

                        <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-forest-800/10 pt-4">
                          <button
                            type="button"
                            onClick={() => openEditProduct(p)}
                            className="btn-outline flex-1 py-2 text-xs"
                          >
                            <Edit3 className="h-3.5 w-3.5" /> Edit
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              updateProduct(p.id, { featured: !p.featured })
                              showToast(p.featured ? 'Removed from featured.' : 'Marked as featured.')
                            }}
                            title={p.featured ? 'Unfeature product' : 'Feature on Home'}
                            className={`rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                              p.featured
                                ? 'border-gold-400 bg-gold-300/20 text-forest-900'
                                : 'border-forest-800/15 text-muted hover:bg-forest-50'
                            }`}
                          >
                            <Star className={`h-3.5 w-3.5 ${p.featured ? 'fill-gold-400 text-gold-500' : ''}`} />
                          </button>

                          <Link
                            to={`/products/${p.id}`}
                            title="View live product page"
                            className="rounded-xl border border-forest-800/15 px-3 py-2 text-xs font-semibold text-forest-800 transition hover:bg-forest-50"
                          >
                            <ExternalLink className="h-3.5 w-3.5" />
                          </Link>

                          <button
                            type="button"
                            onClick={() => {
                              deleteProduct(p.id)
                              showToast('Product deleted from website.')
                            }}
                            title="Delete product"
                            className="rounded-xl border border-red-200 px-3 py-2 text-xs font-semibold text-red-700 transition hover:bg-red-50"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        )}
      </Container>

      {/* MODAL: MANAGE ENQUIRY */}
      {selectedEnquiry && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-forest-950/60 p-4 backdrop-blur-sm">
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl bg-white p-6 shadow-card sm:p-8">
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-forest-600">
                  {(selectedEnquiry.tradeType || 'import').toUpperCase()} ENQUIRY
                </span>
                <h2 className="mt-1 font-display text-2xl font-bold text-forest-900">
                  {selectedEnquiry.productName}
                </h2>
                <p className="text-xs text-muted">
                  {selectedEnquiry.buyerName} · {selectedEnquiry.buyerEmail}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedEnquiry(null)}
                className="rounded-full p-2 text-muted hover:bg-forest-50"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-5 rounded-2xl bg-cream p-4 text-sm text-ink">
              <p className="text-xs font-bold uppercase tracking-wider text-muted">Buyer Message</p>
              <p className="mt-1.5 leading-relaxed">{selectedEnquiry.message}</p>
            </div>

            <form onSubmit={handleSaveEnquiryManage} className="mt-5 space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-bold text-forest-900">Enquiry Status</label>
                <select
                  value={statusDraft}
                  onChange={(e) => setStatusDraft(e.target.value)}
                  className="input-field"
                >
                  {ENQUIRY_STATUSES.map((s) => (
                    <option key={s.value} value={s.value}>
                      {s.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold text-forest-900">
                  Admin Note / Quote Response
                </label>
                <textarea
                  rows={4}
                  value={noteDraft}
                  onChange={(e) => setNoteDraft(e.target.value)}
                  placeholder="Record FOB/CIF quote sent, inspection status, or follow-up notes..."
                  className="input-field"
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button type="button" onClick={() => setSelectedEnquiry(null)} className="btn-outline">
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: ADD ENQUIRY */}
      {addEnquiryOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-forest-950/60 p-4 backdrop-blur-sm">
          <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-3xl bg-white p-6 shadow-card sm:p-8">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-2xl font-bold text-forest-900">Add Import / Export Enquiry</h2>
              <button
                type="button"
                onClick={() => setAddEnquiryOpen(false)}
                className="rounded-full p-2 text-muted hover:bg-forest-50"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleCreateEnquiry} noValidate className="mt-6 space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-bold text-forest-900">Trade Type *</label>
                  <select
                    value={enquiryForm.tradeType}
                    onChange={(e) => setEnquiryForm((p) => ({ ...p, tradeType: e.target.value }))}
                    className="input-field"
                  >
                    <option value="import">Import</option>
                    <option value="export">Export</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-bold text-forest-900">Status</label>
                  <select
                    value={enquiryForm.status}
                    onChange={(e) => setEnquiryForm((p) => ({ ...p, status: e.target.value }))}
                    className="input-field"
                  >
                    {ENQUIRY_STATUSES.map((s) => (
                      <option key={s.value} value={s.value}>
                        {s.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-bold text-forest-900">Product Name *</label>
                  <input
                    type="text"
                    value={enquiryForm.productName}
                    onChange={(e) => {
                      setEnquiryForm((p) => ({ ...p, productName: e.target.value }))
                      setEnquiryErrors((er) => ({ ...er, productName: undefined }))
                    }}
                    placeholder="e.g. Basmati Rice"
                    className="input-field"
                  />
                  {enquiryErrors.productName && (
                    <p className="mt-1 text-xs text-red-600">{enquiryErrors.productName}</p>
                  )}
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-bold text-forest-900">Buyer / Company Name *</label>
                  <input
                    type="text"
                    value={enquiryForm.buyerName}
                    onChange={(e) => {
                      setEnquiryForm((p) => ({ ...p, buyerName: e.target.value }))
                      setEnquiryErrors((er) => ({ ...er, buyerName: undefined }))
                    }}
                    placeholder="e.g. Gulf Horizon Trading"
                    className="input-field"
                  />
                  {enquiryErrors.buyerName && (
                    <p className="mt-1 text-xs text-red-600">{enquiryErrors.buyerName}</p>
                  )}
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-bold text-forest-900">Buyer Email</label>
                  <input
                    type="email"
                    value={enquiryForm.buyerEmail}
                    onChange={(e) => setEnquiryForm((p) => ({ ...p, buyerEmail: e.target.value }))}
                    placeholder="buyer@company.com"
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-bold text-forest-900">Destination Port / Country *</label>
                  <input
                    type="text"
                    value={enquiryForm.destination}
                    onChange={(e) => {
                      setEnquiryForm((p) => ({ ...p, destination: e.target.value }))
                      setEnquiryErrors((er) => ({ ...er, destination: undefined }))
                    }}
                    placeholder="e.g. Jebel Ali, UAE"
                    className="input-field"
                  />
                  {enquiryErrors.destination && (
                    <p className="mt-1 text-xs text-red-600">{enquiryErrors.destination}</p>
                  )}
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-bold text-forest-900">Quantity (MT) *</label>
                  <input
                    type="number"
                    min="1"
                    value={enquiryForm.quantity}
                    onChange={(e) => {
                      setEnquiryForm((p) => ({ ...p, quantity: e.target.value }))
                      setEnquiryErrors((er) => ({ ...er, quantity: undefined }))
                    }}
                    placeholder="25"
                    className="input-field"
                  />
                  {enquiryErrors.quantity && (
                    <p className="mt-1 text-xs text-red-600">{enquiryErrors.quantity}</p>
                  )}
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-bold text-forest-900">Target Price (INR / MT)</label>
                  <input
                    type="number"
                    min="1"
                    value={enquiryForm.targetPrice}
                    onChange={(e) => setEnquiryForm((p) => ({ ...p, targetPrice: e.target.value }))}
                    placeholder="95000"
                    className="input-field"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold text-forest-900">Enquiry Message *</label>
                <textarea
                  rows={3}
                  value={enquiryForm.message}
                  onChange={(e) => {
                    setEnquiryForm((p) => ({ ...p, message: e.target.value }))
                    setEnquiryErrors((er) => ({ ...er, message: undefined }))
                  }}
                  placeholder="Specify packaging, inspection, or incoterms..."
                  className="input-field"
                />
                {enquiryErrors.message && <p className="mt-1 text-xs text-red-600">{enquiryErrors.message}</p>}
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button type="button" onClick={() => setAddEnquiryOpen(false)} className="btn-outline">
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  Save Enquiry
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: ADD / EDIT PRODUCT FROM WEB */}
      {productModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-forest-950/60 p-4 backdrop-blur-sm">
          <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-white p-6 shadow-card sm:p-8">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-display text-2xl font-bold text-forest-900">
                  {editingProductId ? 'Edit Web Product' : 'Add Product from Web'}
                </h2>
                <p className="mt-1 text-xs text-muted">
                  Published products appear immediately in the live web catalogue.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setProductModalOpen(false)}
                className="rounded-full p-2 text-muted hover:bg-forest-50"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} noValidate className="mt-6 space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-bold text-forest-900">Product Name *</label>
                  <input
                    type="text"
                    value={productForm.name}
                    onChange={(e) => {
                      setProductForm((p) => ({ ...p, name: e.target.value }))
                      setProductErrors((er) => ({ ...er, name: undefined }))
                    }}
                    placeholder="e.g. Organic Cardamom"
                    className="input-field"
                  />
                  {productErrors.name && <p className="mt-1 text-xs text-red-600">{productErrors.name}</p>}
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-bold text-forest-900">Category *</label>
                  <select
                    value={productForm.category}
                    onChange={(e) => setProductForm((p) => ({ ...p, category: e.target.value }))}
                    className="input-field"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name[language] || c.name.en}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className="mb-1.5 block text-xs font-bold text-forest-900">Origin Location *</label>
                  <input
                    type="text"
                    value={productForm.location}
                    onChange={(e) => {
                      setProductForm((p) => ({ ...p, location: e.target.value }))
                      setProductErrors((er) => ({ ...er, location: undefined }))
                    }}
                    placeholder="e.g. Idukki, Kerala"
                    className="input-field"
                  />
                  {productErrors.location && <p className="mt-1 text-xs text-red-600">{productErrors.location}</p>}
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-bold text-forest-900">Price (INR) *</label>
                  <input
                    type="number"
                    min="1"
                    value={productForm.price}
                    onChange={(e) => {
                      setProductForm((p) => ({ ...p, price: e.target.value }))
                      setProductErrors((er) => ({ ...er, price: undefined }))
                    }}
                    placeholder="95000"
                    className="input-field"
                  />
                  {productErrors.price && <p className="mt-1 text-xs text-red-600">{productErrors.price}</p>}
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-bold text-forest-900">Unit</label>
                  <select
                    value={productForm.unit}
                    onChange={(e) => setProductForm((p) => ({ ...p, unit: e.target.value }))}
                    className="input-field"
                  >
                    <option value="MT">MT</option>
                    <option value="kg">kg</option>
                    <option value="Quintal">Quintal</option>
                    <option value="Box">Box</option>
                  </select>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className="mb-1.5 block text-xs font-bold text-forest-900">Available Quantity *</label>
                  <input
                    type="number"
                    min="1"
                    value={productForm.quantity}
                    onChange={(e) => {
                      setProductForm((p) => ({ ...p, quantity: e.target.value }))
                      setProductErrors((er) => ({ ...er, quantity: undefined }))
                    }}
                    placeholder="250"
                    className="input-field"
                  />
                  {productErrors.quantity && <p className="mt-1 text-xs text-red-600">{productErrors.quantity}</p>}
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-bold text-forest-900">MOQ</label>
                  <input
                    type="number"
                    min="1"
                    value={productForm.moq}
                    onChange={(e) => setProductForm((p) => ({ ...p, moq: e.target.value }))}
                    placeholder="10"
                    className="input-field"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-bold text-forest-900">Availability</label>
                  <select
                    value={productForm.availability}
                    onChange={(e) => setProductForm((p) => ({ ...p, availability: e.target.value }))}
                    className="input-field"
                  >
                    {AVAILABILITY_OPTIONS.map((a) => (
                      <option key={a.value} value={a.value}>
                        {a.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-bold text-forest-900">Grade / Quality</label>
                  <input
                    type="text"
                    value={productForm.grade}
                    onChange={(e) => setProductForm((p) => ({ ...p, grade: e.target.value }))}
                    placeholder="e.g. 8mm Bold · Export Grade"
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-bold text-forest-900">Packaging</label>
                  <input
                    type="text"
                    value={productForm.packaging}
                    onChange={(e) => setProductForm((p) => ({ ...p, packaging: e.target.value }))}
                    placeholder="e.g. 25 kg vacuum-sealed bags"
                    className="input-field"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className="mb-1.5 block text-xs font-bold text-forest-900">HS Code</label>
                  <input
                    type="text"
                    value={productForm.hsCode}
                    onChange={(e) => setProductForm((p) => ({ ...p, hsCode: e.target.value }))}
                    placeholder="e.g. 0908.31"
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-bold text-forest-900">Moisture</label>
                  <input
                    type="text"
                    value={productForm.moisture}
                    onChange={(e) => setProductForm((p) => ({ ...p, moisture: e.target.value }))}
                    placeholder="e.g. ≤ 10%"
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-bold text-forest-900">Exporter Name</label>
                  <input
                    type="text"
                    value={productForm.exporterName}
                    onChange={(e) => setProductForm((p) => ({ ...p, exporterName: e.target.value }))}
                    placeholder="e.g. Spice Coast Exports"
                    className="input-field"
                  />
                </div>
              </div>

              {/* Web Image URL + File Upload + Live Preview */}
              <div className="rounded-2xl border border-forest-800/15 bg-cream/60 p-4">
                <label className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-forest-900">
                  <Globe className="h-3.5 w-3.5 text-forest-600" /> Product Image URL (from Web) or Upload
                </label>
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                  <input
                    type="url"
                    value={productForm.image}
                    onChange={(e) => setProductForm((p) => ({ ...p, image: e.target.value }))}
                    placeholder="https://images.unsplash.com/..."
                    className="input-field flex-1 bg-white"
                  />
                  <label className="btn-outline cursor-pointer bg-white px-4 py-2.5 text-xs">
                    <Upload className="h-3.5 w-3.5" /> Upload File
                    <input type="file" accept="image/*" onChange={handleImageFileUpload} className="hidden" />
                  </label>
                </div>
                {productForm.image && (
                  <div className="mt-3 flex items-center gap-3">
                    <img
                      src={productForm.image}
                      alt="Preview"
                      className="h-14 w-20 rounded-xl border border-forest-800/15 object-cover"
                    />
                    <span className="text-xs text-muted">Live image preview</span>
                  </div>
                )}
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold text-forest-900">Product Description *</label>
                <textarea
                  rows={3}
                  value={productForm.description}
                  onChange={(e) => {
                    setProductForm((p) => ({ ...p, description: e.target.value }))
                    setProductErrors((er) => ({ ...er, description: undefined }))
                  }}
                  placeholder="Describe origin, aroma, export readiness, and certifications..."
                  className="input-field"
                />
                {productErrors.description && (
                  <p className="mt-1 text-xs text-red-600">{productErrors.description}</p>
                )}
              </div>

              <label className="flex cursor-pointer items-center gap-2.5 text-sm font-semibold text-forest-900">
                <input
                  type="checkbox"
                  checked={productForm.featured}
                  onChange={(e) => setProductForm((p) => ({ ...p, featured: e.target.checked }))}
                  className="h-4 w-4 rounded border-forest-800/30 text-forest-800 focus:ring-forest-800"
                />
                Feature this product on the Home page
              </label>

              <div className="flex justify-end gap-3 pt-2">
                <button type="button" onClick={() => setProductModalOpen(false)} className="btn-outline">
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  {editingProductId ? 'Save Product Changes' : 'Publish Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  )
}
