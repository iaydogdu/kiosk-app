import { useState, useEffect } from 'react'
import apiClient from '../services/api'

interface OrderPageProps {
  onLogout: () => void
}

interface Product {
  id: number
  name: string
  price: number
  image?: string
  category: string
}

interface OrderItem extends Product {
  quantity: number
}

export default function OrderPage({ onLogout }: OrderPageProps) {
  const [products, setProducts] = useState<Product[]>([])
  const [cart, setCart] = useState<OrderItem[]>([])
  const [selectedCategory, setSelectedCategory] = useState<string>('all')
  const [loading, setLoading] = useState(true)
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false)

  useEffect(() => {
    loadProducts()
  }, [])

  const loadProducts = async () => {
    try {
      const response = await apiClient.get('/products')
      setProducts(response.data)
    } catch (error) {
      console.error('Ürünler yüklenemedi:', error)
      // Demo data
      setProducts([
        { id: 1, name: 'Hamburger', price: 45, category: 'Yemek', image: '🍔' },
        { id: 2, name: 'Pizza', price: 55, category: 'Yemek', image: '🍕' },
        { id: 3, name: 'Kola', price: 15, category: 'İçecek', image: '🥤' },
        { id: 4, name: 'Kahve', price: 20, category: 'İçecek', image: '☕' },
        { id: 5, name: 'Patates Kızartması', price: 25, category: 'Atıştırmalık', image: '🍟' },
        { id: 6, name: 'Dondurma', price: 30, category: 'Tatlı', image: '🍦' },
      ])
    } finally {
      setLoading(false)
    }
  }

  const addToCart = (product: Product) => {
    const existingItem = cart.find(item => item.id === product.id)
    if (existingItem) {
      setCart(cart.map(item => 
        item.id === product.id 
          ? { ...item, quantity: item.quantity + 1 }
          : item
      ))
    } else {
      setCart([...cart, { ...product, quantity: 1 }])
    }
  }

  const removeFromCart = (productId: number) => {
    const existingItem = cart.find(item => item.id === productId)
    if (existingItem && existingItem.quantity > 1) {
      setCart(cart.map(item => 
        item.id === productId 
          ? { ...item, quantity: item.quantity - 1 }
          : item
      ))
    } else {
      setCart(cart.filter(item => item.id !== productId))
    }
  }

  const getTotalPrice = () => {
    return cart.reduce((total, item) => total + (item.price * item.quantity), 0)
  }

  const handleCompleteOrder = async () => {
    if (cart.length === 0) return

    try {
      const response = await apiClient.post('/orders', {
        items: cart,
        total: getTotalPrice(),
        timestamp: new Date().toISOString()
      })

      if (response.data.success) {
        alert('Siparişiniz alındı! Sipariş No: ' + response.data.orderNumber)
        setCart([])
      }
    } catch (error) {
      console.error('Sipariş gönderilemedi:', error)
      alert('Sipariş alınamadı. Lütfen tekrar deneyin.')
    }
  }

  const categories = ['all', ...Array.from(new Set(products.map(p => p.category)))]
  const filteredProducts = selectedCategory === 'all' 
    ? products 
    : products.filter(p => p.category === selectedCategory)

  const username = localStorage.getItem('kioskUser')

  return (
    <div className="w-full h-full flex flex-col bg-gray-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-8 py-4 shadow-lg">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold">Sipariş Ekranı</h1>
            <p className="text-blue-100 mt-1">Hoş geldiniz, {username}</p>
          </div>
          <button
            onClick={() => setShowLogoutConfirm(true)}
            className="bg-white/20 hover:bg-white/30 px-6 py-3 rounded-xl font-semibold transition-all"
          >
            Çıkış Yap
          </button>
        </div>
      </div>

      <div className="flex-1 flex overflow-hidden">
        {/* Sol Panel - Ürünler */}
        <div className="flex-1 flex flex-col p-6 overflow-hidden">
          {/* Kategori Filtreleri */}
          <div className="flex gap-3 mb-6 overflow-x-auto pb-2">
            {categories.map(cat => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-6 py-3 rounded-xl font-semibold whitespace-nowrap transition-all ${
                  selectedCategory === cat
                    ? 'bg-blue-600 text-white shadow-lg scale-105'
                    : 'bg-white text-gray-700 hover:bg-gray-100'
                }`}
              >
                {cat === 'all' ? 'Tümü' : cat}
              </button>
            ))}
          </div>

          {/* Ürün Grid */}
          <div className="flex-1 overflow-y-auto">
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {filteredProducts.map(product => (
                <button
                  key={product.id}
                  onClick={() => addToCart(product)}
                  className="bg-white rounded-2xl p-6 shadow-md hover:shadow-xl transition-all transform hover:scale-105 active:scale-95"
                >
                  <div className="text-6xl mb-3">{product.image || '📦'}</div>
                  <h3 className="font-bold text-lg mb-2">{product.name}</h3>
                  <p className="text-2xl font-bold text-blue-600">{product.price} ₺</p>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Sağ Panel - Sepet */}
        <div className="w-96 bg-white shadow-2xl flex flex-col">
          <div className="bg-gradient-to-br from-blue-600 to-purple-600 text-white p-6">
            <h2 className="text-2xl font-bold">Sepetiniz</h2>
            <p className="text-blue-100 mt-1">{cart.length} ürün</p>
          </div>

          <div className="flex-1 overflow-y-auto p-4">
            {cart.length === 0 ? (
              <div className="text-center text-gray-400 mt-20">
                <div className="text-6xl mb-4">🛒</div>
                <p>Sepetiniz boş</p>
              </div>
            ) : (
              <div className="space-y-3">
                {cart.map(item => (
                  <div key={item.id} className="bg-gray-50 rounded-xl p-4">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-3">
                        <span className="text-3xl">{item.image || '📦'}</span>
                        <div>
                          <h4 className="font-semibold">{item.name}</h4>
                          <p className="text-blue-600 font-bold">{item.price} ₺</p>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3 bg-white rounded-lg p-1">
                        <button
                          onClick={() => removeFromCart(item.id)}
                          className="w-10 h-10 bg-red-500 text-white rounded-lg font-bold hover:bg-red-600 transition-colors"
                        >
                          −
                        </button>
                        <span className="w-12 text-center font-bold text-lg">{item.quantity}</span>
                        <button
                          onClick={() => addToCart(item)}
                          className="w-10 h-10 bg-green-500 text-white rounded-lg font-bold hover:bg-green-600 transition-colors"
                        >
                          +
                        </button>
                      </div>
                      <div className="font-bold text-lg">
                        {item.price * item.quantity} ₺
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="p-6 border-t-2 border-gray-200">
            <div className="flex justify-between items-center mb-4">
              <span className="text-xl font-semibold">Toplam:</span>
              <span className="text-3xl font-bold text-blue-600">{getTotalPrice()} ₺</span>
            </div>
            <button
              onClick={handleCompleteOrder}
              disabled={cart.length === 0}
              className="w-full bg-gradient-to-r from-green-500 to-green-600 text-white font-bold py-4 px-6 rounded-xl hover:from-green-600 hover:to-green-700 transition-all transform hover:scale-105 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none text-xl shadow-lg"
            >
              Siparişi Tamamla
            </button>
          </div>
        </div>
      </div>

      {/* Çıkış Onay Modal */}
      {showLogoutConfirm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl p-8 max-w-md">
            <h3 className="text-2xl font-bold mb-4">Çıkış Yapmak İstediğinize Emin Misiniz?</h3>
            <p className="text-gray-600 mb-6">Sepetinizdeki ürünler kaybolacak.</p>
            <div className="flex gap-4">
              <button
                onClick={() => setShowLogoutConfirm(false)}
                className="flex-1 bg-gray-200 hover:bg-gray-300 px-6 py-3 rounded-xl font-semibold"
              >
                İptal
              </button>
              <button
                onClick={onLogout}
                className="flex-1 bg-red-500 hover:bg-red-600 text-white px-6 py-3 rounded-xl font-semibold"
              >
                Çıkış Yap
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

