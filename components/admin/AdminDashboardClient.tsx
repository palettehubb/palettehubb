'use client';

import React, { useState, useEffect, useRef } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  TrendingUp,
  Package,
  ShoppingBag,
  Truck,
  Users,
  Plus,
  RefreshCw,
  Search,
  CheckCircle,
  Clock,
  AlertTriangle,
  ExternalLink,
  Edit2,
  Trash2,
  Layers,
  Tag,
  Upload,
  Link as LinkIcon,
  Flame,
  Percent,
  X,
  Phone,
  Mail,
  Calendar,
  Sparkles,
  ArrowUpRight,
  Filter,
  Lock,
  Bell,
  Image as ImageIcon,
  ArrowUp,
  ArrowDown,
} from 'lucide-react';
import { IOrder, IProduct, ISupplier, ICategory, ICoupon, IBanner, OrderStatus } from '@/types';
import { requestNotificationPermission, showDeviceNotification, playOrderChime } from '@/lib/clientNotification';

type AdminTab =
  | 'inventory'
  | 'orders'
  | 'categories'
  | 'suppliers'
  | 'bestselling'
  | 'offers'
  | 'alerts'
  | 'overview'
  | 'banners';

export default function AdminDashboardClient() {
  const [activeTab, setActiveTab] = useState<AdminTab>('inventory');
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [stats, setStats] = useState<any>(null);
  const [orders, setOrders] = useState<IOrder[]>([]);
  const [products, setProducts] = useState<IProduct[]>([]);
  const [categories, setCategories] = useState<ICategory[]>([]);
  const [suppliers, setSuppliers] = useState<ISupplier[]>([]);
  const [coupons, setCoupons] = useState<ICoupon[]>([]);
  const [banners, setBanners] = useState<IBanner[]>([]);
  const [loading, setLoading] = useState(true);

  // Banner modal states
  const [bannerModalOpen, setBannerModalOpen] = useState(false);
  const [editingBannerId, setEditingBannerId] = useState<string | null>(null);
  const [bannerTitle, setBannerTitle] = useState('');
  const [bannerSubtitle, setBannerSubtitle] = useState('');
  const [bannerCtaText, setBannerCtaText] = useState('See Collections');
  const [bannerCtaLink, setBannerCtaLink] = useState('/shop');
  const [bannerOrder, setBannerOrder] = useState<string>('0');
  const [bannerImages, setBannerImages] = useState<string[]>([]);
  const [bannerImageMode, setBannerImageMode] = useState<'upload' | 'url'>('upload');
  const [bannerUrlInput, setBannerUrlInput] = useState('');
  const [savingBanner, setSavingBanner] = useState(false);
  const bannerFileInputRef = useRef<HTMLInputElement>(null);

  // Search & filter states
  const [searchQuery, setSearchQuery] = useState('');
  const [inventoryStockFilter, setInventoryStockFilter] = useState<'all' | 'in_stock' | 'low' | 'out'>('all');
  const [orderStatusFilter, setOrderStatusFilter] = useState<string>('all');

  // Low stock threshold
  const LOW_STOCK_THRESHOLD = 5;

  // Order modal state
  const [selectedOrder, setSelectedOrder] = useState<IOrder | null>(null);
  const [updatingStatus, setUpdatingStatus] = useState<OrderStatus>('Paid');
  const [supplierRefInput, setSupplierRefInput] = useState('');
  const [trackingNumberInput, setTrackingNumberInput] = useState('');
  const [trackingCarrierInput, setTrackingCarrierInput] = useState('Bluedart Express');
  const [savingOrder, setSavingOrder] = useState(false);

  // Product modal state (Add / Edit)
  const [productModalOpen, setProductModalOpen] = useState(false);
  const [editingProductSlug, setEditingProductSlug] = useState<string | null>(null);
  const [prodName, setProdName] = useState('');
  const [prodCategory, setProdCategory] = useState('Costume');
  const [prodSubcategory, setProdSubcategory] = useState('');
  const [isCustomSubcategory, setIsCustomSubcategory] = useState(false);
  const [customSubcategoryInput, setCustomSubcategoryInput] = useState('');
  const [prodPrice, setProdPrice] = useState('29.99');
  const [prodOrigPrice, setProdOrigPrice] = useState('49.99');
  const [prodStock, setProdStock] = useState('25');
  const [prodDesc, setProdDesc] = useState('');
  const [prodSupplierId, setProdSupplierId] = useState('sup_1');
  const [prodIsFeatured, setProdIsFeatured] = useState(false);
  const [prodSizes, setProdSizes] = useState('S, M, L, XL');
  const [prodDeliveryInsideDubai, setProdDeliveryInsideDubai] = useState('0');
  const [prodDeliveryOutsideDubai, setProdDeliveryOutsideDubai] = useState('0');
  const [prodTax, setProdTax] = useState('0');
  
  // Image handling in product modal: Device Upload vs URL
  const [imageInputMode, setImageInputMode] = useState<'upload' | 'url'>('upload');
  const [imageUrlInput, setImageUrlInput] = useState('');
  const [productImages, setProductImages] = useState<string[]>([]);
  const [savingProduct, setSavingProduct] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Color mappings state for Product modal
  const [colorMappings, setColorMappings] = useState<{ color: string; image: string }[]>([]);

  // Category modal state
  const [catModalOpen, setCatModalOpen] = useState(false);
  const [editingCategorySlug, setEditingCategorySlug] = useState<string | null>(null);
  const [newCatName, setNewCatName] = useState('');
  const [newCatDesc, setNewCatDesc] = useState('');
  const [newCatSubcategories, setNewCatSubcategories] = useState('');
  const [newCatImage, setNewCatImage] = useState('');
  const [catImageMode, setCatImageMode] = useState<'upload' | 'url'>('upload');
  const [savingCategory, setSavingCategory] = useState(false);
  const [quickSubcatInputs, setQuickSubcatInputs] = useState<Record<string, string>>({});
  const catFileInputRef = useRef<HTMLInputElement>(null);

  // Supplier modal state
  const [supModalOpen, setSupModalOpen] = useState(false);
  const [editingSupplierId, setEditingSupplierId] = useState<string | null>(null);
  const [newSupName, setNewSupName] = useState('');
  const [newSupContact, setNewSupContact] = useState('');
  const [newSupEmail, setNewSupEmail] = useState('');
  const [newSupPhone, setNewSupPhone] = useState('');
  const [newSupLeadTime, setNewSupLeadTime] = useState('3');
  const [newSupNotes, setNewSupNotes] = useState('');
  const [newSupPassword, setNewSupPassword] = useState('');
  const [uploadingImage, setUploadingImage] = useState(false);
  const [notifGranted, setNotifGranted] = useState(false);
  const [savingSupplier, setSavingSupplier] = useState(false);

  // Coupon modal state
  const [couponModalOpen, setCouponModalOpen] = useState(false);
  const [newCouponCode, setNewCouponCode] = useState('');
  const [newCouponType, setNewCouponType] = useState<'percentage' | 'fixed'>('percentage');
  const [newCouponVal, setNewCouponVal] = useState('15');
  const [newCouponMin, setNewCouponMin] = useState('999');
  const [savingCoupon, setSavingCoupon] = useState(false);

  // Quick feedback toast / message
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Fetch all data
  const fetchAdminData = async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const [statsRes, ordersRes, prodsRes, suppRes, catRes, coupRes, bannersRes] = await Promise.all([
        fetch('/api/admin/stats', { cache: 'no-store' }),
        fetch('/api/orders', { cache: 'no-store' }),
        fetch('/api/products', { cache: 'no-store' }),
        fetch('/api/admin/suppliers', { cache: 'no-store' }),
        fetch('/api/categories', { cache: 'no-store' }),
        fetch('/api/coupons', { cache: 'no-store' }),
        fetch('/api/banners', { cache: 'no-store' }),
      ]);

      const [statsData, ordersData, prodsData, suppData, catData, coupData, bannersData] = await Promise.all([
        statsRes.json(),
        ordersRes.json(),
        prodsRes.json(),
        suppRes.json(),
        catRes.json(),
        coupRes.json(),
        bannersRes.json(),
      ]);

      if (statsData.success) setStats(statsData.stats);
      if (ordersData.success) setOrders(ordersData.orders);
      if (prodsData.success) setProducts(prodsData.products);
      if (suppData.success) setSuppliers(suppData.suppliers);
      if (catData.success) setCategories(catData.categories);
      if (coupData.success) setCoupons(coupData.coupons);
      if (bannersData.success && Array.isArray(bannersData.banners)) {
        setBanners(bannersData.banners.sort((a: IBanner, b: IBanner) => a.order - b.order));
      }
    } catch (e) {
      console.error('Error fetching admin info', e);
    } finally {
      if (!silent) setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, []);

  // Check notification permission on mount
  useEffect(() => {
    if (typeof window !== 'undefined' && 'Notification' in window) {
      setNotifGranted(Notification.permission === 'granted');
    }
  }, []);


  const handleToggleNotifications = async () => {
    const granted = await requestNotificationPermission();
    setNotifGranted(granted);
    if (granted) {
      showDeviceNotification(
        'Admin Notifications Enabled!',
        'You will receive instant alerts on this device whenever a customer places an order.',
        '/admin'
      );
    }
  };

  // Real-time EventSource listener for instant orders
  useEffect(() => {
    let eventSource: EventSource | null = null;
    try {
      eventSource = new EventSource('/api/events/orders');
      eventSource.onmessage = (event) => {
        try {
          const payload = JSON.parse(event.data);
          if (payload.type === 'NEW_ORDER' && payload.order) {
            const newOrd: IOrder = payload.order;
            setOrders((prev) => [newOrd, ...prev.filter((o) => o._id !== newOrd._id)]);
            showDeviceNotification(
              `🔔 New Order Received #${newOrd.orderNumber}`,
              `Customer: ${newOrd.customer.fullName} — Amount: $${newOrd.total.toFixed(2)}`,
              '/admin'
            );
            showToast(`New order ${newOrd.orderNumber} placed by ${newOrd.customer.fullName}!`);
            fetchAdminData();
          } else if (payload.type === 'ORDER_UPDATED' && payload.order) {
            const updated: IOrder = payload.order;
            setOrders((prev) =>
              prev.map((o) => (o._id === updated._id || o.orderNumber === updated.orderNumber ? updated : o))
            );
          }
        } catch (e) {}
      };
    } catch (e) {
      console.warn('Real-time connection error:', e);
    }

    return () => {
      if (eventSource) eventSource.close();
    };
  }, []);

  // Compute stock alert metrics
  const outOfStockProducts = products.filter((p) => p.stock <= 0);
  const lowStockProducts = products.filter((p) => p.stock > 0 && p.stock <= LOW_STOCK_THRESHOLD);
  const totalStockAlerts = outOfStockProducts.length + lowStockProducts.length;

  const pendingFulfillmentOrders = orders.filter(
    (o) => o.orderStatus === 'Paid' || o.orderStatus === 'Processing'
  );
  const totalAlertCount = totalStockAlerts + pendingFulfillmentOrders.length;

  // Handle Image File Upload directly to Cloudinary
  const handleDeviceImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setUploadingImage(true);
    for (const file of Array.from(files)) {
      if (!file.type.startsWith('image/')) {
        alert('Please select an image file (PNG, JPG, WEBP).');
        continue;
      }
      try {
        const formData = new FormData();
        formData.append('file', file);
        formData.append('folder', 'palettehubb/products');
        const res = await fetch('/api/upload', {
          method: 'POST',
          body: formData,
        });
        const data = await res.json();
        if (data.success && data.url) {
          setProductImages((prev) => [...prev, data.url]);
          showToast('Image uploaded to Cloudinary CDN!');
        } else {
          alert(data.error || 'Cloudinary upload failed');
        }
      } catch (err) {
        alert('Error uploading image to Cloudinary');
      }
    }
    setUploadingImage(false);
    if (e.target) e.target.value = '';
  };

  // Handle Category Image Device Upload directly to Cloudinary
  const handleCatImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingImage(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('folder', 'palettehubb/categories');
      const res = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });
      const data = await res.json();
      if (data.success && data.url) {
        setNewCatImage(data.url);
        showToast('Category image uploaded to Cloudinary CDN!');
      } else {
        alert(data.error || 'Failed to upload category image');
      }
    } catch (err) {
      alert('Error uploading category image to Cloudinary');
    } finally {
      setUploadingImage(false);
      if (e.target) e.target.value = '';
    }
  };

  // Handle Color Variant Photo Upload to Cloudinary
  const handleColorImageUpload = async (index: number, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      alert('Please select an image file (PNG, JPG, WEBP).');
      return;
    }
    setUploadingImage(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('folder', 'palettehubb/products/colors');
      const res = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });
      const data = await res.json();
      if (data.success && data.url) {
        setColorMappings((prev) =>
          prev.map((item, idx) => (idx === index ? { ...item, image: data.url } : item))
        );
        showToast('Color variant photo uploaded to Cloudinary!');
      } else {
        alert(data.error || 'Failed to upload color image');
      }
    } catch {
      alert('Error uploading color image');
    } finally {
      setUploadingImage(false);
      if (e.target) e.target.value = '';
    }
  };

  const addColorMappingRow = () => {
    setColorMappings((prev) => [...prev, { color: '', image: '' }]);
  };

  const removeColorMappingRow = (index: number) => {
    setColorMappings((prev) => prev.filter((_, idx) => idx !== index));
  };

  const updateColorMapping = (index: number, field: 'color' | 'image', value: string) => {
    setColorMappings((prev) =>
      prev.map((item, idx) => (idx === index ? { ...item, [field]: value } : item))
    );
  };

  // Secure Order Deletion Handler
  const handleDeleteOrder = async (orderId: string, orderNumber: string) => {
    if (!confirm(`Are you sure you want to permanently delete order #${orderNumber}? This action cannot be undone.`)) {
      return;
    }
    try {
      const res = await fetch(`/api/orders/${orderId}`, {
        method: 'DELETE',
      });
      const data = await res.json();
      if (data.success) {
        setOrders((prev) => prev.filter((o) => o._id !== orderId && o.orderNumber !== orderNumber));
        if (selectedOrder && (selectedOrder._id === orderId || selectedOrder.orderNumber === orderNumber)) {
          setSelectedOrder(null);
        }
        showToast(`Order #${orderNumber} deleted successfully!`);
        fetchAdminData(true);
      } else {
        alert(data.error || 'Failed to delete order');
      }
    } catch (err) {
      console.error(err);
      alert('Error deleting order');
    }
  };

  // Add Image URL to Product Images list
  const handleAddImageUrl = () => {
    if (!imageUrlInput.trim()) return;
    setProductImages((prev) => [...prev, imageUrlInput.trim()]);
    setImageUrlInput('');
  };

  const removeProductImage = (idxToRemove: number) => {
    setProductImages((prev) => prev.filter((_, idx) => idx !== idxToRemove));
  };

  // Open modal to Add Product
  const handleOpenAddProduct = () => {
    setEditingProductSlug(null);
    setProdName('');
    const defaultCat = categories[0]?.name || 'Costume';
    setProdCategory(defaultCat);
    const catObj = categories.find((c) => c.name.toLowerCase() === defaultCat.toLowerCase());
    setProdSubcategory(catObj?.subcategories?.[0] || '');
    setIsCustomSubcategory(false);
    setCustomSubcategoryInput('');
    setProdPrice('29.99');
    setProdOrigPrice('49.99');
    setProdStock('20');
    setProdDesc('');
    setProdSupplierId(suppliers[0]?._id || 'sup_1');
    setProdIsFeatured(false);
    setProdSizes('S, M, L, XL');
    setProdDeliveryInsideDubai('0');
    setProdDeliveryOutsideDubai('0');
    setProdTax('0');
    setProductImages([]);
    setColorMappings([]);
    setImageUrlInput('');
    setProductModalOpen(true);
  };

  // Open modal to Edit Product
  const handleOpenEditProduct = (p: IProduct) => {
    setEditingProductSlug(p.slug);
    setProdName(p.name);
    setProdCategory(p.category);
    setProdSubcategory(p.subcategory || '');
    const catObj = categories.find((c) => c.name.toLowerCase() === p.category.toLowerCase());
    const hasInSubcats = catObj?.subcategories?.some(
      (s) => s.toLowerCase() === (p.subcategory || '').toLowerCase()
    );
    if (p.subcategory && !hasInSubcats) {
      setIsCustomSubcategory(true);
      setCustomSubcategoryInput(p.subcategory);
    } else {
      setIsCustomSubcategory(false);
      setCustomSubcategoryInput('');
    }
    setProdPrice(String(p.price));
    setProdOrigPrice(p.originalPrice ? String(p.originalPrice) : '');
    setProdStock(String(p.stock));
    setProdDesc(p.description || '');
    setProdSupplierId(p.supplierId || 'sup_1');
    setProdIsFeatured(Boolean(p.isFeatured));
    setProdSizes(p.variants?.sizes?.join(', ') || 'S, M, L, XL');
    setProdDeliveryInsideDubai(p.deliveryChargeInsideDubai !== undefined ? String(p.deliveryChargeInsideDubai) : '0');
    setProdDeliveryOutsideDubai(p.deliveryChargeOutsideDubai !== undefined ? String(p.deliveryChargeOutsideDubai) : '0');
    setProdTax(p.tax !== undefined ? String(p.tax) : '0');
    setProductImages(p.images || []);
    if (p.variants?.colorImages && Array.isArray(p.variants.colorImages)) {
      setColorMappings(p.variants.colorImages.map((ci) => ({ color: ci.color || '', image: ci.image || '' })));
    } else if (p.variants?.colors && p.variants.colors.length > 0) {
      setColorMappings(p.variants.colors.map((c) => ({ color: c, image: '' })));
    } else {
      setColorMappings([]);
    }
    setImageUrlInput('');
    setProductModalOpen(true);
  };

  // Save Product (Optimistic 0ms UI with background sync & rollback)
  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prodName.trim() || !prodPrice) return;

    const sizesArr = prodSizes
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const imagesToSave =
      productImages.length > 0 ? productImages : ['/images/products/oversized-tshirt.png'];

    const chosenSubcategory = isCustomSubcategory
      ? customSubcategoryInput.trim()
      : prodSubcategory.trim();

    const validColorMappings = colorMappings
      .filter((cm) => cm.color.trim())
      .map((cm) => ({ color: cm.color.trim(), image: cm.image.trim() }));
    const mappedColorNames = validColorMappings.map((cm) => cm.color);

    const payload = {
      name: prodName.trim(),
      category: prodCategory.trim(),
      subcategory: chosenSubcategory,
      price: Number(prodPrice),
      originalPrice: prodOrigPrice ? Number(prodOrigPrice) : undefined,
      deliveryChargeInsideDubai: Math.max(0, Number(prodDeliveryInsideDubai) || 0),
      deliveryChargeOutsideDubai: Math.max(0, Number(prodDeliveryOutsideDubai) || 0),
      tax: Math.max(0, Number(prodTax) || 0),
      description: prodDesc.trim(),
      stock: Number(prodStock) || 0,
      images: imagesToSave,
      variants: {
        sizes: sizesArr.length > 0 ? sizesArr : ['Standard'],
        colors: mappedColorNames,
        colorImages: validColorMappings,
      },
      supplierId: prodSupplierId,
      isFeatured: prodIsFeatured,
    };

    // Close modal immediately and show optimistic feedback
    setProductModalOpen(false);

    if (editingProductSlug) {
      // OPTIMISTIC EDIT
      const previousProduct = products.find(
        (p) => p.slug === editingProductSlug || p._id === editingProductSlug
      );

      // Instant optimistic state update (<16ms)
      setProducts((prev) =>
        prev.map((p) =>
          p.slug === editingProductSlug || p._id === editingProductSlug
            ? ({
                ...p,
                ...payload,
                updatedAt: new Date().toISOString(),
              } as IProduct)
            : p
        )
      );
      showToast(`Product "${prodName}" updated successfully!`);

      // Background synchronization
      fetch(`/api/products/${editingProductSlug}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
        .then((res) => res.json())
        .then((data) => {
          if (data.success && data.product) {
            setProducts((prev) =>
              prev.map((p) =>
                p.slug === editingProductSlug || p._id === editingProductSlug ? data.product : p
              )
            );
          } else {
            // Rollback on server rejection
            if (previousProduct) {
              setProducts((prev) =>
                prev.map((p) =>
                  p.slug === editingProductSlug || p._id === editingProductSlug ? previousProduct : p
                )
              );
            }
            showToast(data.error || 'Failed to update product. Reverted changes.');
          }
        })
        .catch(() => {
          if (previousProduct) {
            setProducts((prev) =>
              prev.map((p) =>
                p.slug === editingProductSlug || p._id === editingProductSlug ? previousProduct : p
              )
            );
          }
          showToast('Network error while updating product. Changes reverted.');
        });
    } else {
      // OPTIMISTIC ADD
      const tempId = `temp_${Date.now()}`;
      const tempSlug = `prod_${Date.now()}`;
      const optimisticProduct: IProduct = {
        _id: tempId,
        slug: tempSlug,
        ...payload,
        rating: 5.0,
        reviewsCount: 0,
        salesCount: 0,
        isAvailable: true,
        tags: [],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      // Instant optimistic state update (<16ms)
      setProducts((prev) => [optimisticProduct, ...prev]);
      showToast(`Product "${prodName}" added to catalog!`);

      // Background synchronization
      fetch('/api/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
        .then((res) => res.json())
        .then((data) => {
          if (data.success && data.product) {
            // Replace optimistic product with persistent MongoDB record
            setProducts((prev) =>
              prev.map((p) => (p._id === tempId || p.slug === tempSlug ? data.product : p))
            );
          } else {
            // Rollback
            setProducts((prev) => prev.filter((p) => p._id !== tempId && p.slug !== tempSlug));
            showToast(data.error || 'Failed to add product.');
          }
        })
        .catch(() => {
          setProducts((prev) => prev.filter((p) => p._id !== tempId && p.slug !== tempSlug));
          showToast('Network error adding product. Removed.');
        });
    }

    // Persist custom subcategory if entered
    if (chosenSubcategory) {
      const parentCat = categories.find(
        (c) => c.name.toLowerCase() === prodCategory.toLowerCase()
      );
      if (parentCat && !parentCat.subcategories?.includes(chosenSubcategory)) {
        fetch('/api/categories', {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ slug: parentCat.slug, newSubcategory: chosenSubcategory }),
        }).catch(() => {});
      }
    }
  };

  // Quick Restock Product (Instant Optimistic Update)
  const handleQuickRestock = async (product: IProduct, addQty: number) => {
    const newStock = Math.max(0, product.stock + addQty);
    setProducts((prev) =>
      prev.map((p) => (p.slug === product.slug ? { ...p, stock: newStock } : p))
    );
    try {
      const res = await fetch(`/api/products/${product.slug}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ stock: newStock }),
      });
      const data = await res.json();
      if (data.success) {
        showToast(`Stock updated: ${product.name} now has ${newStock} units`);
        fetchAdminData(true);
      }
    } catch (err) {
      console.error(err);
      fetchAdminData(true);
    }
  };

  // Toggle Best Selling / Featured (Instant Optimistic Update)
  const handleToggleBestSelling = async (product: IProduct) => {
    const updatedFeatured = !product.isFeatured;
    setProducts((prev) =>
      prev.map((p) => (p.slug === product.slug ? { ...p, isFeatured: updatedFeatured } : p))
    );
    try {
      const res = await fetch(`/api/products/${product.slug}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isFeatured: updatedFeatured }),
      });
      const data = await res.json();
      if (data.success) {
        showToast(
          updatedFeatured
            ? `⭐ "${product.name}" marked as Best Selling!`
            : `Removed "${product.name}" from Best Selling`
        );
        fetchAdminData(true);
      }
    } catch (err) {
      console.error(err);
      fetchAdminData(true);
    }
  };

  // Delete Product (Instant Optimistic Update with Safe Rollback)
  const handleDeleteProduct = async (slug: string, name: string) => {
    if (!confirm(`Are you sure you want to delete product "${name}"?`)) return;
    const backup = [...products];
    setProducts((prev) => prev.filter((p) => p.slug !== slug && p._id !== slug));
    try {
      const res = await fetch(`/api/products/${encodeURIComponent(slug)}`, { method: 'DELETE' });
      const data = await res.json();
      if (res.ok && data.success) {
        showToast(`Product "${name}" removed from inventory.`);
        fetchAdminData(true);
      } else {
        setProducts(backup);
        alert(data.error || 'Failed to delete product from database.');
        fetchAdminData(true);
      }
    } catch (err) {
      console.error(err);
      setProducts(backup);
      alert('Network error while deleting product.');
      fetchAdminData(true);
    }
  };

  // Save Order update (Instant Optimistic Update)
  const handleSaveOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOrder) return;
    setSavingOrder(true);

    try {
      const res = await fetch(`/api/orders/${selectedOrder.orderNumber}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderStatus: updatingStatus,
          supplierOrderRef: supplierRefInput,
          trackingNumber: trackingNumberInput,
          trackingCarrier: trackingCarrierInput,
        }),
      });

      const data = await res.json();
      if (data.success) {
        if (data.order) {
          setOrders((prev) =>
            prev.map((o) => (o.orderNumber === selectedOrder.orderNumber ? data.order : o))
          );
        }
        showToast(`Order ${selectedOrder.orderNumber} fulfillment updated!`);
        setSelectedOrder(null);
        fetchAdminData(true);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setSavingOrder(false);
    }
  };

  // Open Add Category with full state reset (prevents stale images)
  const handleOpenAddCategory = () => {
    setEditingCategorySlug(null);
    setNewCatName('');
    setNewCatDesc('');
    setNewCatSubcategories('');
    setNewCatImage('');
    setCatImageMode('upload');
    if (catFileInputRef.current) catFileInputRef.current.value = '';
    setCatModalOpen(true);
  };

  // Open Edit Category
  const handleOpenEditCategory = (cat: ICategory) => {
    setEditingCategorySlug(cat.slug);
    setNewCatName(cat.name);
    setNewCatDesc(cat.description || '');
    setNewCatSubcategories((cat.subcategories || []).join(', '));
    setNewCatImage(cat.image || '');
    setCatImageMode(cat.image && cat.image.startsWith('http') ? 'url' : 'upload');
    if (catFileInputRef.current) catFileInputRef.current.value = '';
    setCatModalOpen(true);
  };

  // Save Category (Create or Edit)
  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatName.trim()) return;
    setSavingCategory(true);

    const subcats = newCatSubcategories
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    try {
      if (editingCategorySlug) {
        const res = await fetch('/api/categories', {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            slug: editingCategorySlug,
            name: newCatName.trim(),
            description: newCatDesc.trim(),
            image: newCatImage.trim() || '/images/categories/costume.png',
            subcategories: subcats,
          }),
        });
        const data = await res.json();
        if (data.success) {
          showToast(`Category "${newCatName}" updated!`);
          setCatModalOpen(false);
          setEditingCategorySlug(null);
          setNewCatName('');
          setNewCatDesc('');
          setNewCatSubcategories('');
          setNewCatImage('');
          fetchAdminData(true);
        } else {
          alert(data.error || 'Failed to update category');
        }
      } else {
        const res = await fetch('/api/categories', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: newCatName.trim(),
            description: newCatDesc.trim(),
            image: newCatImage.trim() || '/images/categories/costume.png',
            subcategories: subcats,
          }),
        });
        const data = await res.json();
        if (data.success) {
          if (data.category) {
            setCategories((prev) => [data.category, ...prev]);
          }
          showToast(`Category "${newCatName}" added!`);
          setCatModalOpen(false);
          setNewCatName('');
          setNewCatDesc('');
          setNewCatSubcategories('');
          setNewCatImage('');
          fetchAdminData(true);
        } else {
          alert(data.error || 'Failed to create category');
        }
      }
    } catch (err) {
      console.error(err);
      alert('Error saving category');
    } finally {
      setSavingCategory(false);
    }
  };

  // Add Subcategory directly to an existing category
  const handleQuickAddSubcategory = async (categorySlug: string, categoryName: string) => {
    const subName = (quickSubcatInputs[categorySlug] || '').trim();
    if (!subName) return;

    try {
      const res = await fetch('/api/categories', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          slug: categorySlug,
          categoryName,
          newSubcategory: subName,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setCategories((prev) =>
          prev.map((c) =>
            c.slug === categorySlug
              ? { ...c, subcategories: [...(c.subcategories || []), subName] }
              : c
          )
        );
        showToast(`Subcategory "${subName}" added to ${categoryName}!`);
        setQuickSubcatInputs((prev) => ({ ...prev, [categorySlug]: '' }));
        fetchAdminData(true);
      } else {
        showToast(data.error || 'Failed to add subcategory');
      }
    } catch (err) {
      console.error(err);
      showToast('Error adding subcategory');
    }
  };

  // Remove Subcategory from an existing category
  const handleRemoveSubcategory = async (categorySlug: string, subName: string) => {
    if (!confirm(`Remove subcategory "${subName}"?`)) return;
    setCategories((prev) =>
      prev.map((c) =>
        c.slug === categorySlug
          ? { ...c, subcategories: (c.subcategories || []).filter((s) => s !== subName) }
          : c
      )
    );
    try {
      const res = await fetch('/api/categories', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          slug: categorySlug,
          removeSubcategory: subName,
        }),
      });
      const data = await res.json();
      if (data.success) {
        showToast(`Subcategory "${subName}" removed.`);
        fetchAdminData(true);
      }
    } catch (err) {
      console.error(err);
      fetchAdminData(true);
    }
  };

  // Delete Category (Instant Optimistic Update with Safe Rollback)
  const handleDeleteCategory = async (slug: string, name: string) => {
    if (!confirm(`Delete category "${name}"?`)) return;
    const backup = [...categories];
    setCategories((prev) => prev.filter((c) => c.slug !== slug));
    try {
      const res = await fetch(`/api/categories?slug=${encodeURIComponent(slug)}`, { method: 'DELETE' });
      const data = await res.json();
      if (res.ok && data.success) {
        showToast(`Category "${name}" deleted.`);
        fetchAdminData(true);
      } else {
        setCategories(backup);
        alert(data.error || 'Failed to delete category.');
        fetchAdminData(true);
      }
    } catch (err) {
      console.error(err);
      setCategories(backup);
      alert('Network error while deleting category.');
      fetchAdminData(true);
    }
  };

  const handleOpenAddSupplier = () => {
    setEditingSupplierId(null);
    setNewSupName('');
    setNewSupContact('');
    setNewSupEmail('');
    setNewSupPhone('');
    setNewSupLeadTime('3');
    setNewSupNotes('');
    setNewSupPassword('');
    setSupModalOpen(true);
  };

  const handleOpenEditSupplier = (sup: ISupplier) => {
    setEditingSupplierId(sup._id);
    setNewSupName(sup.name || '');
    setNewSupContact(sup.contactName || '');
    setNewSupEmail(sup.email || '');
    setNewSupPhone(sup.phone || '');
    setNewSupLeadTime(String(sup.leadTimeDays || 3));
    setNewSupNotes(sup.notes || '');
    setNewSupPassword('');
    setSupModalOpen(true);
  };

  // Create or Update Supplier
  const handleCreateSupplier = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSupName || !newSupEmail || !newSupPhone) return;
    setSavingSupplier(true);

    try {
      if (editingSupplierId) {
        // PUT update
        const res = await fetch('/api/admin/suppliers', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            id: editingSupplierId,
            name: newSupName,
            contactName: newSupContact || newSupName,
            email: newSupEmail,
            phone: newSupPhone,
            leadTimeDays: Number(newSupLeadTime) || 3,
            password: newSupPassword ? newSupPassword.trim() : undefined,
            notes: newSupNotes,
          }),
        });
        const data = await res.json();
        if (data.success && data.supplier) {
          setSuppliers((prev) =>
            prev.map((s) => (s._id === editingSupplierId ? data.supplier : s))
          );
          showToast(`Supplier "${newSupName}" updated successfully!`);
          setSupModalOpen(false);
          setEditingSupplierId(null);
          fetchAdminData(true);
        } else {
          showToast(data.error || 'Failed to update supplier');
        }
      } else {
        // POST create
        const res = await fetch('/api/admin/suppliers', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: newSupName,
            contactName: newSupContact || newSupName,
            email: newSupEmail,
            phone: newSupPhone,
            leadTimeDays: Number(newSupLeadTime) || 3,
            password: newSupPassword || 'Supplier@123',
            notes: newSupNotes,
          }),
        });
        const data = await res.json();
        if (data.success) {
          if (data.supplier) {
            setSuppliers((prev) => [data.supplier, ...prev]);
          }
          showToast(`Supplier partner "${newSupName}" added!`);
          setSupModalOpen(false);
          setEditingSupplierId(null);
          setNewSupName('');
          setNewSupContact('');
          setNewSupEmail('');
          setNewSupPhone('');
          setNewSupNotes('');
          setNewSupPassword('');
          fetchAdminData(true);
        } else {
          showToast(data.error || 'Failed to add supplier');
        }
      }
    } catch (err) {
      console.error(err);
      showToast('Error saving supplier');
    } finally {
      setSavingSupplier(false);
    }
  };

  // Delete Supplier (Instant Optimistic Update with Safe Rollback)
  const handleDeleteSupplier = async (id: string, name: string) => {
    if (!confirm(`Remove supplier "${name}"?`)) return;
    const backup = [...suppliers];
    setSuppliers((prev) => prev.filter((s) => s._id !== id));
    try {
      const res = await fetch(`/api/admin/suppliers?id=${encodeURIComponent(id)}`, { method: 'DELETE' });
      const data = await res.json();
      if (res.ok && data.success) {
        showToast(`Supplier "${name}" deleted.`);
        fetchAdminData(true);
      } else {
        setSuppliers(backup);
        alert(data.error || 'Failed to delete supplier.');
        fetchAdminData(true);
      }
    } catch (err) {
      console.error(err);
      setSuppliers(backup);
      alert('Network error while deleting supplier.');
      fetchAdminData(true);
    }
  };

  // Create Coupon
  const handleCreateCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCouponCode) return;
    setSavingCoupon(true);

    try {
      const res = await fetch('/api/coupons', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          code: newCouponCode,
          discountType: newCouponType,
          value: Number(newCouponVal),
          minOrderAmount: Number(newCouponMin) || 0,
        }),
      });
      const data = await res.json();
      if (data.success) {
        if (data.coupon) {
          setCoupons((prev) => [data.coupon, ...prev]);
        }
        showToast(`Offer Coupon "${newCouponCode.toUpperCase()}" created!`);
        setCouponModalOpen(false);
        setNewCouponCode('');
        fetchAdminData(true);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSavingCoupon(false);
    }
  };

  // Toggle Coupon status (Instant Optimistic Update)
  const handleToggleCoupon = async (c: ICoupon) => {
    setCoupons((prev) =>
      prev.map((cp) => (cp.code === c.code ? { ...cp, isActive: !cp.isActive } : cp))
    );
    try {
      const res = await fetch('/api/coupons', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: c.code, isActive: !c.isActive }),
      });
      const data = await res.json();
      if (data.success) {
        showToast(`Coupon ${c.code} is now ${!c.isActive ? 'Active' : 'Paused'}`);
        fetchAdminData(true);
      }
    } catch (err) {
      console.error(err);
      fetchAdminData(true);
    }
  };

  // ----------------------------------------------------
  // BANNER MANAGEMENT HANDLERS (Change Banner Section)
  // ----------------------------------------------------

  // Device image upload for banner (Single or Multiple)
  const handleBannerDeviceUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setUploadingImage(true);
    for (const file of Array.from(files)) {
      if (!file.type.startsWith('image/')) {
        alert('Please select an image file (PNG, JPG, WEBP, AVIF).');
        continue;
      }
      try {
        const formData = new FormData();
        formData.append('file', file);
        formData.append('folder', 'palettehubb/banners');
        const res = await fetch('/api/upload', {
          method: 'POST',
          body: formData,
        });
        const data = await res.json();
        if (data.success && data.url) {
          setBannerImages((prev) => [...prev, data.url]);
          showToast('Banner image uploaded to Cloudinary CDN!');
        } else {
          alert(data.error || 'Cloudinary banner upload failed');
        }
      } catch {
        alert('Error uploading banner to Cloudinary');
      }
    }
    setUploadingImage(false);
    if (e.target) e.target.value = '';
  };

  const handleOpenAddBanner = () => {
    setEditingBannerId(null);
    setBannerTitle('');
    setBannerSubtitle('');
    setBannerCtaText('See Collections');
    setBannerCtaLink('/shop');
    setBannerOrder(String(banners.length));
    setBannerImages([]);
    setBannerUrlInput('');
    setBannerModalOpen(true);
  };

  const handleOpenEditBanner = (b: IBanner) => {
    setEditingBannerId(b._id || null);
    setBannerTitle(b.title || '');
    setBannerSubtitle(b.subtitle || '');
    setBannerCtaText(b.ctaText || 'See Collections');
    setBannerCtaLink(b.ctaLink || '/shop');
    setBannerOrder(String(b.order));
    setBannerImages(b.image ? [b.image] : []);
    setBannerUrlInput('');
    setBannerModalOpen(true);
  };

  const handleSaveBanner = async (e: React.FormEvent) => {
    e.preventDefault();
    const imgs = [...bannerImages];
    if (bannerUrlInput.trim()) {
      imgs.push(bannerUrlInput.trim());
    }

    if (imgs.length === 0) {
      alert('Please provide or upload at least one banner image.');
      return;
    }

    setSavingBanner(true);
    try {
      if (editingBannerId) {
        // Edit existing banner
        const payload = {
          id: editingBannerId,
          title: bannerTitle.trim(),
          subtitle: bannerSubtitle.trim(),
          ctaText: bannerCtaText.trim(),
          ctaLink: bannerCtaLink.trim(),
          order: Number(bannerOrder) || 0,
          image: imgs[0],
        };

        // Instant optimistic update
        setBanners((prev) =>
          prev
            .map((b) => (b._id === editingBannerId ? { ...b, ...payload } : b))
            .sort((a, b) => a.order - b.order)
        );
        setBannerModalOpen(false);
        showToast('Banner updated successfully!');

        const res = await fetch('/api/banners', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        const data = await res.json();
        if (data.success && data.banner) {
          fetchAdminData(true);
        } else {
          showToast(data.error || 'Failed to update banner');
          fetchAdminData(true);
        }
      } else {
        // Add new banner(s)
        const payload = {
          title: bannerTitle.trim(),
          subtitle: bannerSubtitle.trim(),
          ctaText: bannerCtaText.trim(),
          ctaLink: bannerCtaLink.trim(),
          order: Number(bannerOrder) || banners.length,
          images: imgs,
        };

        setBannerModalOpen(false);
        showToast(`Adding ${imgs.length} banner(s)...`);

        const res = await fetch('/api/banners', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        const data = await res.json();
        if (data.success) {
          showToast('Header banner(s) published successfully!');
          fetchAdminData(true);
        } else {
          showToast(data.error || 'Failed to add banner');
          fetchAdminData(true);
        }
      }
    } catch {
      showToast('Error saving banner');
    } finally {
      setSavingBanner(false);
    }
  };

  const handleDeleteBanner = async (id?: string) => {
    if (!id) return;
    if (!confirm('Are you sure you want to permanently delete this header banner?')) return;

    // Optimistic delete
    setBanners((prev) => prev.filter((b) => b._id !== id));
    showToast('Banner deleted.');

    try {
      const res = await fetch(`/api/banners?id=${encodeURIComponent(id)}`, {
        method: 'DELETE',
      });
      const data = await res.json();
      if (!data.success) {
        showToast(data.error || 'Failed to delete banner on server');
        fetchAdminData(true);
      }
    } catch {
      showToast('Network error while deleting banner');
      fetchAdminData(true);
    }
  };

  const handleReorderBanner = async (bannerId: string, direction: 'up' | 'down') => {
    const sorted = [...banners].sort((a, b) => a.order - b.order);
    const index = sorted.findIndex((b) => b._id === bannerId);
    if (index === -1) return;

    const swapIndex = direction === 'up' ? index - 1 : index + 1;
    if (swapIndex < 0 || swapIndex >= sorted.length) return;

    // Swap positions
    const tempOrder = sorted[index].order;
    sorted[index].order = sorted[swapIndex].order;
    sorted[swapIndex].order = tempOrder;

    // Normalize order if same
    if (sorted[index].order === sorted[swapIndex].order) {
      sorted.forEach((b, idx) => {
        b.order = idx;
      });
    }

    const newSorted = [...sorted].sort((a, b) => a.order - b.order);
    setBanners(newSorted);

    const reorderPayload = newSorted.map((b, idx) => ({
      id: b._id,
      order: idx,
    }));

    try {
      await fetch('/api/banners', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reorder: reorderPayload }),
      });
    } catch (err) {
      console.error('Failed to sync reorder', err);
    }
  };

  // Filtered Products for Inventory
  const filteredProducts = products.filter((p) => {
    const matchesQuery =
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.slug.toLowerCase().includes(searchQuery.toLowerCase());

    if (!matchesQuery) return false;

    if (inventoryStockFilter === 'out') return p.stock <= 0;
    if (inventoryStockFilter === 'low') return p.stock > 0 && p.stock <= LOW_STOCK_THRESHOLD;
    if (inventoryStockFilter === 'in_stock') return p.stock > LOW_STOCK_THRESHOLD;
    return true;
  });

  // Filtered Orders
  const filteredOrders = orders.filter((o) => {
    const matchesQuery =
      o.orderNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      o.customer.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      o.customer.email.toLowerCase().includes(searchQuery.toLowerCase());

    if (!matchesQuery) return false;
    if (orderStatusFilter !== 'all' && o.orderStatus !== orderStatusFilter) return false;
    return true;
  });

  return (
    <div className="bg-[#f7f5ee] min-h-screen py-5 sm:py-12 select-none">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        
        {/* Toast Notification */}
        {toastMessage && (
          <div className="fixed bottom-6 right-6 z-50 bg-black text-white px-5 py-3 rounded-2xl shadow-2xl flex items-center gap-3 text-xs font-semibold animate-in slide-in-from-bottom-5 duration-200 border border-neutral-700">
            <CheckCircle className="w-4 h-4 text-emerald-400" />
            <span>{toastMessage}</span>
          </div>
        )}

        {/* Top Header Card */}
        <div className="bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-8 border border-neutral-200/80 shadow-sm mb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1.5 flex-wrap">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-800 bg-emerald-50 px-2.5 py-0.5 rounded-md">
                Admin Control Center
              </span>
              {totalAlertCount > 0 && (
                <span className="text-xs font-bold bg-amber-100 text-amber-800 px-2 py-0.5 rounded-md flex items-center gap-1">
                  <AlertTriangle className="w-3 h-3 text-amber-600" />
                  {totalAlertCount} alerts pending
                </span>
              )}
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-neutral-900 tracking-tight">
              Palette Hubb Operations
            </h1>
            <p className="text-xs sm:text-sm text-neutral-500 mt-1">
              Live inventory tracking, dropship fulfillment, catalog media, supplier routing & pricing.
            </p>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={() => fetchAdminData(false)}
              disabled={loading}
              className="inline-flex items-center justify-center gap-1.5 bg-neutral-100 hover:bg-neutral-200 text-neutral-800 text-xs font-semibold px-3.5 py-2.5 rounded-xl transition-colors cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span>Refresh</span>
            </button>
            <button
              onClick={handleOpenAddProduct}
              className="inline-flex items-center justify-center gap-1.5 bg-black hover:bg-neutral-800 text-white text-xs font-bold px-4 py-2.5 rounded-xl transition-colors shadow-sm cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add Product</span>
            </button>
            <Link
              href="/"
              className="inline-flex items-center justify-center gap-1.5 bg-neutral-50 hover:bg-neutral-100 border border-neutral-200 text-neutral-800 text-xs font-semibold px-3.5 py-2.5 rounded-xl transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>Storefront</span>
            </Link>
            <button
              onClick={async () => {
                await fetch('/api/admin/auth/logout', { method: 'POST' });
                window.location.href = '/admin/login';
              }}
              className="inline-flex items-center justify-center gap-1.5 bg-red-50 hover:bg-red-100 border border-red-200 text-red-700 text-xs font-semibold px-3.5 py-2.5 rounded-xl transition-colors cursor-pointer"
            >
              <Lock className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>

        {/* 7 Requested Navigation Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-3 mb-6 scrollbar-none border-b border-neutral-200 touch-pan-x [-webkit-overflow-scrolling:touch]">
          {/* 1. Inventory */}
          <button
            onClick={() => setActiveTab('inventory')}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
              activeTab === 'inventory'
                ? 'bg-black text-white shadow-sm'
                : 'bg-white text-neutral-700 hover:bg-neutral-100 border border-neutral-200'
            }`}
          >
            <Package className="w-4 h-4" />
            <span>Inventory</span>
            <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${
              totalStockAlerts > 0 ? 'bg-amber-400 text-black' : 'bg-neutral-200 text-neutral-800'
            }`}>
              {products.length}
            </span>
          </button>

          {/* 2. Order */}
          <button
            onClick={() => setActiveTab('orders')}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
              activeTab === 'orders'
                ? 'bg-black text-white shadow-sm'
                : 'bg-white text-neutral-700 hover:bg-neutral-100 border border-neutral-200'
            }`}
          >
            <ShoppingBag className="w-4 h-4" />
            <span>Order</span>
            <span className="bg-neutral-200 text-neutral-800 text-[10px] px-1.5 py-0.2 rounded-full font-bold">
              {orders.length}
            </span>
          </button>

          {/* 3. Category */}
          <button
            onClick={() => setActiveTab('categories')}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
              activeTab === 'categories'
                ? 'bg-black text-white shadow-sm'
                : 'bg-white text-neutral-700 hover:bg-neutral-100 border border-neutral-200'
            }`}
          >
            <Layers className="w-4 h-4" />
            <span>Category</span>
            <span className="bg-neutral-200 text-neutral-800 text-[10px] px-1.5 py-0.2 rounded-full font-bold">
              {categories.length}
            </span>
          </button>

          {/* 4. Supplier */}
          <button
            onClick={() => setActiveTab('suppliers')}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
              activeTab === 'suppliers'
                ? 'bg-black text-white shadow-sm'
                : 'bg-white text-neutral-700 hover:bg-neutral-100 border border-neutral-200'
            }`}
          >
            <Truck className="w-4 h-4" />
            <span>Supplier</span>
            <span className="bg-neutral-200 text-neutral-800 text-[10px] px-1.5 py-0.2 rounded-full font-bold">
              {suppliers.length}
            </span>
          </button>

          {/* 5. Best Selling */}
          <button
            onClick={() => setActiveTab('bestselling')}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
              activeTab === 'bestselling'
                ? 'bg-black text-white shadow-sm'
                : 'bg-white text-neutral-700 hover:bg-neutral-100 border border-neutral-200'
            }`}
          >
            <Flame className="w-4 h-4 text-amber-500" />
            <span>Best Selling</span>
            <span className="bg-neutral-200 text-neutral-800 text-[10px] px-1.5 py-0.2 rounded-full font-bold">
              {products.filter((p) => p.isFeatured).length}
            </span>
          </button>

          {/* 6. Offer */}
          <button
            onClick={() => setActiveTab('offers')}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
              activeTab === 'offers'
                ? 'bg-black text-white shadow-sm'
                : 'bg-white text-neutral-700 hover:bg-neutral-100 border border-neutral-200'
            }`}
          >
            <Percent className="w-4 h-4 text-emerald-600" />
            <span>Offer</span>
            <span className="bg-neutral-200 text-neutral-800 text-[10px] px-1.5 py-0.2 rounded-full font-bold">
              {coupons.length}
            </span>
          </button>

          {/* 7. Alert (Low Stock Warnings) */}
          <button
            onClick={() => setActiveTab('alerts')}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
              activeTab === 'alerts'
                ? 'bg-red-600 text-white shadow-sm'
                : totalAlertCount > 0
                ? 'bg-amber-50 text-amber-900 border border-amber-300 hover:bg-amber-100'
                : 'bg-white text-neutral-700 hover:bg-neutral-100 border border-neutral-200'
            }`}
          >
            <AlertTriangle className="w-4 h-4 text-amber-500" />
            <span>Alert</span>
            {totalAlertCount > 0 && (
              <span className="bg-red-500 text-white text-[10px] px-1.5 py-0.2 rounded-full font-bold animate-pulse">
                {totalAlertCount}
              </span>
            )}
          </button>

          {/* 8. Change Banner */}
          <button
            onClick={() => setActiveTab('banners')}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
              activeTab === 'banners'
                ? 'bg-black text-white shadow-sm'
                : 'bg-white text-neutral-700 hover:bg-neutral-100 border border-neutral-200'
            }`}
          >
            <ImageIcon className="w-4 h-4 text-rose-500" />
            <span>Change Banner</span>
            <span className="bg-neutral-200 text-neutral-800 text-[10px] px-1.5 py-0.2 rounded-full font-bold">
              {banners.length}
            </span>
          </button>

          {/* 9. Overview */}
          <button
            onClick={() => setActiveTab('overview')}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
              activeTab === 'overview'
                ? 'bg-black text-white shadow-sm'
                : 'bg-white text-neutral-700 hover:bg-neutral-100 border border-neutral-200'
            }`}
          >
            <TrendingUp className="w-4 h-4" />
            <span>Overview</span>
          </button>
        </div>

        {/* TAB 1: INVENTORY (With Low Warning Badges & Filters) */}
        {activeTab === 'inventory' && (
          <div className="space-y-6 animate-in fade-in duration-200">
            {/* Low Stock Warning Banner if any */}
            {totalStockAlerts > 0 && (
              <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-amber-200/60 flex items-center justify-center flex-shrink-0 text-amber-900">
                    <AlertTriangle className="w-5 h-5 text-amber-700" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-amber-900">
                      Low Inventory Warning System Active ({totalStockAlerts} items require attention)
                    </h4>
                    <p className="text-[11px] text-amber-700">
                      {outOfStockProducts.length} product(s) completely out of stock, and {lowStockProducts.length} product(s) below threshold of {LOW_STOCK_THRESHOLD} units.
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setActiveTab('alerts')}
                  className="bg-amber-900 hover:bg-black text-white text-xs font-bold px-4 py-2 rounded-xl transition-colors whitespace-nowrap self-start sm:self-auto cursor-pointer"
                >
                  View Alert Center →
                </button>
              </div>
            )}

            {/* Inventory Controls Bar */}
            <div className="bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-6 border border-neutral-200/80 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              {/* Search Bar */}
              <div className="relative flex-1 max-w-md w-full">
                <Search className="w-4 h-4 text-neutral-400 absolute left-3.5 top-3 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search inventory by title, category, or slug..."
                  className="w-full bg-neutral-50 rounded-xl py-2 pl-9 pr-4 text-xs border border-neutral-200 focus:outline-none focus:border-black"
                />
              </div>

              {/* Stock Filter Pills */}
              <div className="flex items-center gap-1.5 flex-wrap">
                <button
                  onClick={() => setInventoryStockFilter('all')}
                  className={`text-xs px-3 py-1.5 rounded-lg font-semibold transition-colors cursor-pointer ${
                    inventoryStockFilter === 'all'
                      ? 'bg-black text-white'
                      : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200'
                  }`}
                >
                  All ({products.length})
                </button>
                <button
                  onClick={() => setInventoryStockFilter('in_stock')}
                  className={`text-xs px-3 py-1.5 rounded-lg font-semibold transition-colors cursor-pointer ${
                    inventoryStockFilter === 'in_stock'
                      ? 'bg-emerald-600 text-white'
                      : 'bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                  }`}
                >
                  In Stock ({products.filter((p) => p.stock > LOW_STOCK_THRESHOLD).length})
                </button>
                <button
                  onClick={() => setInventoryStockFilter('low')}
                  className={`text-xs px-3 py-1.5 rounded-lg font-semibold transition-colors flex items-center gap-1 cursor-pointer ${
                    inventoryStockFilter === 'low'
                      ? 'bg-amber-600 text-white'
                      : 'bg-amber-50 text-amber-800 hover:bg-amber-100'
                  }`}
                >
                  <AlertTriangle className="w-3 h-3 text-amber-500" />
                  <span>Low Stock ({lowStockProducts.length})</span>
                </button>
                <button
                  onClick={() => setInventoryStockFilter('out')}
                  className={`text-xs px-3 py-1.5 rounded-lg font-semibold transition-colors flex items-center gap-1 cursor-pointer ${
                    inventoryStockFilter === 'out'
                      ? 'bg-red-600 text-white'
                      : 'bg-red-50 text-red-700 hover:bg-red-100'
                  }`}
                >
                  <span>Out of Stock ({outOfStockProducts.length})</span>
                </button>
              </div>
            </div>

            {/* Inventory Table */}
            <div className="bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-8 border border-neutral-200/80 shadow-sm overflow-hidden">
              <div className="overflow-x-auto touch-pan-x [-webkit-overflow-scrolling:touch]">
                <table className="w-full text-left text-xs min-w-[720px]">
                  <thead>
                    <tr className="border-b border-neutral-200 text-neutral-400 uppercase font-semibold">
                      <th className="pb-3">Product</th>
                      <th className="pb-3">Category</th>
                      <th className="pb-3">Price</th>
                      <th className="pb-3">Stock Level & Warning</th>
                      <th className="pb-3">Quick Restock</th>
                      <th className="pb-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-100">
                    {filteredProducts.map((p) => {
                      const isOutOfStock = p.stock <= 0;
                      const isLowStock = p.stock > 0 && p.stock <= LOW_STOCK_THRESHOLD;

                      return (
                        <tr
                          key={p._id}
                          className={`hover:bg-neutral-50/80 transition-colors ${
                            isOutOfStock
                              ? 'bg-red-50/30'
                              : isLowStock
                              ? 'bg-amber-50/30'
                              : ''
                          }`}
                        >
                          <td className="py-3.5 flex items-center gap-3">
                            <div className="relative w-11 h-11 rounded-xl overflow-hidden bg-neutral-100 flex-shrink-0 border border-neutral-200/60">
                              <Image
                                src={p.images[0] || '/images/products/oversized-tshirt.png'}
                                alt={p.name}
                                fill
                                className="object-cover"
                              />
                            </div>
                            <div>
                              <p className="font-bold text-neutral-900 leading-snug">{p.name}</p>
                              <p className="text-[10px] text-neutral-400 font-mono mt-0.5">{p.slug}</p>
                            </div>
                          </td>

                          <td className="py-3.5">
                            <div className="flex flex-col items-start gap-1">
                              <span className="bg-neutral-100 text-neutral-800 font-semibold px-2 py-0.5 rounded-md text-[11px]">
                                {p.category}
                              </span>
                              {p.subcategory && (
                                <span className="bg-neutral-200/75 text-neutral-600 font-medium px-2 py-0.5 rounded-md text-[10px]">
                                  {p.subcategory}
                                </span>
                              )}
                            </div>
                          </td>

                          <td className="py-3.5">
                            <p className="font-bold text-black text-sm">$ {p.price.toFixed(2)}</p>
                            {p.originalPrice && (
                              <p className="text-[10px] text-neutral-400 line-through">
                                $ {p.originalPrice.toFixed(2)}
                              </p>
                            )}
                            <div className="flex flex-col gap-0.5 mt-1 text-[10px] text-neutral-500 font-medium">
                              <span>Dubai Deliv: ${(p.deliveryChargeInsideDubai ?? 0).toFixed(2)}</span>
                              <span>Other Deliv: ${(p.deliveryChargeOutsideDubai ?? 0).toFixed(2)}</span>
                              <span>Tax Rate: {p.tax ?? 0}%</span>
                            </div>
                          </td>

                          {/* LOW WARNING SYSTEM STATUS BADGE */}
                          <td className="py-3.5">
                            {isOutOfStock ? (
                              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-red-100 border border-red-300 text-red-700 font-bold text-[10px] animate-pulse">
                                <span className="w-2 h-2 rounded-full bg-red-600" />
                                <span>CRITICAL: Out of Stock (0)</span>
                              </div>
                            ) : isLowStock ? (
                              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-100 border border-amber-300 text-amber-900 font-bold text-[10px]">
                                <AlertTriangle className="w-3 h-3 text-amber-600" />
                                <span>LOW STOCK WARNING: {p.stock} left</span>
                              </div>
                            ) : (
                              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 font-semibold text-[10px]">
                                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                                <span>In Stock: {p.stock} units</span>
                              </div>
                            )}
                          </td>

                          {/* Quick Restock Buttons */}
                          <td className="py-3.5">
                            <div className="flex items-center gap-1.5">
                              <button
                                onClick={() => handleQuickRestock(p, 5)}
                                title="Add 5 units"
                                className="px-2 py-1 rounded-md bg-neutral-100 hover:bg-neutral-200 font-semibold text-[11px] text-neutral-800 cursor-pointer"
                              >
                                +5
                              </button>
                              <button
                                onClick={() => handleQuickRestock(p, 20)}
                                title="Add 20 units"
                                className="px-2 py-1 rounded-md bg-neutral-100 hover:bg-neutral-200 font-semibold text-[11px] text-neutral-800 cursor-pointer"
                              >
                                +20
                              </button>
                            </div>
                          </td>

                          {/* Action Buttons */}
                          <td className="py-3.5 text-right">
                            <div className="flex items-center justify-end gap-1.5">
                              <button
                                onClick={() => handleOpenEditProduct(p)}
                                className="p-1.5 text-neutral-600 hover:text-black rounded-lg hover:bg-neutral-100 cursor-pointer"
                                title="Edit Product"
                              >
                                <Edit2 className="w-3.5 h-3.5" />
                              </button>
                              <Link
                                href={`/products/${p.slug}`}
                                target="_blank"
                                className="p-1.5 text-neutral-600 hover:text-black rounded-lg hover:bg-neutral-100"
                                title="View on storefront"
                              >
                                <ArrowUpRight className="w-3.5 h-3.5" />
                              </Link>
                              <button
                                onClick={() => handleDeleteProduct(p.slug, p.name)}
                                className="p-1.5 text-red-500 hover:text-red-700 rounded-lg hover:bg-red-50 cursor-pointer"
                                title="Delete Product"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: ORDER MANAGEMENT */}
        {activeTab === 'orders' && (
          <div className="space-y-6 animate-in fade-in duration-200">
            {/* Orders Header & Filter */}
            <div className="bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-6 border border-neutral-200/80 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="relative flex-1 max-w-md w-full">
                <Search className="w-4 h-4 text-neutral-400 absolute left-3.5 top-3 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search orders by order #, customer, email..."
                  className="w-full bg-neutral-50 rounded-xl py-2 pl-9 pr-4 text-xs border border-neutral-200 focus:outline-none focus:border-black"
                />
              </div>

              <div className="flex items-center gap-2 w-full sm:w-auto">
                <Filter className="w-3.5 h-3.5 text-neutral-400 shrink-0" />
                <select
                  value={orderStatusFilter}
                  onChange={(e) => setOrderStatusFilter(e.target.value)}
                  className="w-full sm:w-auto bg-neutral-50 border border-neutral-200 rounded-xl px-3 py-2 text-xs font-semibold cursor-pointer"
                >
                  <option value="all">All Statuses ({orders.length})</option>
                  <option value="Paid">Paid / Pending Routing</option>
                  <option value="Ordered from Supplier">Ordered from Supplier</option>
                  <option value="Shipped">Shipped / In Transit</option>
                  <option value="Delivered">Delivered</option>
                  <option value="Cancelled">Cancelled</option>
                </select>
              </div>
            </div>

            {/* Orders Table */}
            <div className="bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-8 border border-neutral-200/80 shadow-sm overflow-hidden">
              <div className="overflow-x-auto touch-pan-x [-webkit-overflow-scrolling:touch]">
                <table className="w-full text-left text-xs min-w-[850px]">
                  <thead>
                    <tr className="border-b border-neutral-200 text-neutral-400 uppercase font-semibold">
                      <th className="pb-3">Order Number</th>
                      <th className="pb-3">Customer Details</th>
                      <th className="pb-3">Items Ordered</th>
                      <th className="pb-3">Total Amount</th>
                      <th className="pb-3">Supplier Reference</th>
                      <th className="pb-3">Carrier / Tracking</th>
                      <th className="pb-3">Status</th>
                      <th className="pb-3 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-100">
                    {filteredOrders.map((ord) => (
                      <tr key={ord._id} className="hover:bg-neutral-50">
                        <td className="py-4 font-bold text-black font-mono">{ord.orderNumber}</td>
                        <td className="py-4">
                          <p className="font-bold text-neutral-900">{ord.customer.fullName}</p>
                          <p className="text-[11px] text-neutral-500">{ord.customer.email}</p>
                          <p className="text-[11px] text-neutral-400">{ord.customer.city}, {ord.customer.pincode}</p>
                        </td>
                        <td className="py-4">
                          {ord.items.map((i, idx) => (
                            <p key={idx} className="text-neutral-700">
                              {i.quantity}x {i.name} {i.size ? `(${i.size})` : ''} {i.color ? <span className="text-[#985842] font-semibold">[${i.color}]</span> : ''}
                            </p>
                          ))}
                        </td>
                        <td className="py-4 font-bold text-black text-sm">
                          $ {ord.total.toFixed(2)}
                        </td>
                        <td className="py-4">
                          {ord.supplierOrderRef ? (
                            <span className="font-mono text-neutral-800 font-semibold bg-neutral-100 px-2 py-0.5 rounded text-[11px]">
                              {ord.supplierOrderRef}
                            </span>
                          ) : (
                            <span className="text-amber-600 font-bold bg-amber-50 px-2 py-0.5 rounded text-[10px]">
                              Routing Pending
                            </span>
                          )}
                        </td>
                        <td className="py-4">
                          {ord.trackingNumber ? (
                            <div>
                              <p className="font-semibold text-neutral-900">{ord.trackingCarrier}</p>
                              <p className="font-mono text-[11px] text-neutral-500">{ord.trackingNumber}</p>
                            </div>
                          ) : (
                            <span className="text-neutral-400">Not dispatched</span>
                          )}
                        </td>
                        <td className="py-4">
                          <span
                            className={`font-bold px-2.5 py-1 rounded-full text-[10px] ${
                              ord.orderStatus === 'Delivered'
                                ? 'bg-emerald-100 text-emerald-800'
                                : ord.orderStatus === 'Shipped'
                                ? 'bg-blue-100 text-blue-800'
                                : ord.orderStatus === 'Ordered from Supplier'
                                ? 'bg-purple-100 text-purple-800'
                                : 'bg-amber-100 text-amber-800'
                            }`}
                          >
                            {ord.orderStatus}
                          </span>
                        </td>
                        <td className="py-4 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              onClick={() => {
                                setSelectedOrder(ord);
                                setUpdatingStatus(ord.orderStatus);
                                setSupplierRefInput(ord.supplierOrderRef || '');
                                setTrackingNumberInput(ord.trackingNumber || '');
                                setTrackingCarrierInput(ord.trackingCarrier || 'Bluedart Express');
                              }}
                              className="bg-black text-white px-3 py-1.5 rounded-xl font-semibold hover:bg-neutral-800 transition-colors shadow-xs cursor-pointer text-xs"
                            >
                              Fulfill / Edit
                            </button>
                            <button
                              onClick={() => handleDeleteOrder(ord._id, ord.orderNumber)}
                              className="p-1.5 rounded-xl bg-red-50 text-red-600 hover:bg-red-100 hover:text-red-700 transition-colors cursor-pointer border border-red-200"
                              title={`Delete Order #${ord.orderNumber}`}
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: CATEGORY (catogery) */}
        {activeTab === 'categories' && (
          <div className="space-y-6 animate-in fade-in duration-200">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-neutral-900">Product Categories</h3>
                <p className="text-xs text-neutral-500">
                  Organize store drops into distinct apparel, footwear, and accessory collections.
                </p>
              </div>
              <button
                onClick={handleOpenAddCategory}
                className="inline-flex items-center gap-2 bg-black text-white text-xs font-bold px-4 py-2.5 rounded-xl hover:bg-neutral-800 transition-colors cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Add Category</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {categories.map((cat) => {
                const count = products.filter((p) => p.category === cat.name).length;
                return (
                  <div
                    key={cat.slug}
                    className="bg-white rounded-3xl p-5 border border-neutral-200/80 shadow-sm flex flex-col justify-between"
                  >
                    <div>
                      <div className="relative h-40 rounded-2xl overflow-hidden bg-neutral-100 mb-4 border border-neutral-100">
                        <Image
                          src={cat.image || '/images/categories/costume.png'}
                          alt={cat.name}
                          fill
                          className="object-cover"
                        />
                        <span className="absolute top-3 right-3 bg-black/75 backdrop-blur-sm text-white text-[10px] font-bold px-2.5 py-1 rounded-full">
                          {count} Products
                        </span>
                      </div>
                      <h4 className="font-bold text-base text-neutral-900">{cat.name}</h4>
                      <p className="text-xs text-neutral-500 mt-1 line-clamp-2">
                        {cat.description || 'Curated fashion and dropshipping catalog items.'}
                      </p>

                      {/* Subcategories Management */}
                      <div className="mt-4 pt-3 border-t border-neutral-100">
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-[11px] font-bold text-neutral-700 uppercase tracking-wider">
                            Subcategories ({cat.subcategories?.length || 0})
                          </span>
                        </div>

                        {/* Subcategory Pills */}
                        <div className="flex flex-wrap gap-1.5 mb-2.5 min-h-[26px]">
                          {cat.subcategories && cat.subcategories.length > 0 ? (
                            cat.subcategories.map((sub) => (
                              <span
                                key={sub}
                                className="inline-flex items-center gap-1 bg-neutral-100 hover:bg-neutral-200 text-neutral-800 text-[11px] font-semibold px-2 py-0.5 rounded-md transition-colors"
                              >
                                <span>{sub}</span>
                                <button
                                  type="button"
                                  onClick={() => handleRemoveSubcategory(cat.slug, sub)}
                                  className="text-neutral-400 hover:text-red-600 transition-colors cursor-pointer ml-0.5"
                                  title={`Remove ${sub}`}
                                >
                                  <X className="w-2.5 h-2.5" />
                                </button>
                              </span>
                            ))
                          ) : (
                            <p className="text-[11px] text-neutral-400 italic">No subcategories added yet</p>
                          )}
                        </div>

                        {/* Inline Quick Add Form */}
                        <div className="flex gap-1.5">
                          <input
                            type="text"
                            placeholder="+ Add subcategory..."
                            value={quickSubcatInputs[cat.slug] || ''}
                            onChange={(e) =>
                              setQuickSubcatInputs((prev) => ({ ...prev, [cat.slug]: e.target.value }))
                            }
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                e.preventDefault();
                                handleQuickAddSubcategory(cat.slug, cat.name);
                              }
                            }}
                            className="flex-1 bg-neutral-50 border border-neutral-200 rounded-lg px-2.5 py-1 text-[11px] focus:outline-none focus:border-black"
                          />
                          <button
                            type="button"
                            onClick={() => handleQuickAddSubcategory(cat.slug, cat.name)}
                            className="bg-neutral-900 hover:bg-black text-white text-[11px] font-bold px-3 py-1 rounded-lg transition-colors cursor-pointer"
                          >
                            Add
                          </button>
                        </div>
                      </div>
                    </div>

                    <div className="pt-4 mt-4 border-t border-neutral-100 flex items-center justify-between">
                      <Link
                        href={`/shop?category=${encodeURIComponent(cat.name)}`}
                        target="_blank"
                        className="text-xs font-semibold text-neutral-800 hover:text-black flex items-center gap-1"
                      >
                        <span>Browse</span>
                        <ArrowUpRight className="w-3 h-3" />
                      </Link>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleOpenEditCategory(cat)}
                          className="inline-flex items-center gap-1 text-xs text-neutral-700 hover:text-black font-semibold cursor-pointer px-2 py-1 rounded-lg hover:bg-neutral-100 transition-colors"
                          title="Edit Category"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                          <span>Edit</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteCategory(cat.slug, cat.name)}
                          className="inline-flex items-center gap-1 text-xs text-red-500 hover:text-red-700 font-semibold cursor-pointer px-2 py-1 rounded-lg hover:bg-red-50 transition-colors"
                          title="Delete Category"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Delete</span>
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 4: SUPPLIER PARTNERS */}
        {activeTab === 'suppliers' && (
          <div className="space-y-6 animate-in fade-in duration-200">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-neutral-900">Dropshipping Suppliers Directory</h3>
                <p className="text-xs text-neutral-500">
                  Direct manufacturing and fulfillment partners responsible for printing, packaging, and dispatch.
                </p>
              </div>
              <button
                onClick={handleOpenAddSupplier}
                className="inline-flex items-center gap-2 bg-black text-white text-xs font-bold px-4 py-2.5 rounded-xl hover:bg-neutral-800 transition-colors cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Add Supplier</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {suppliers.map((sup) => (
                <div
                  key={sup._id}
                  className="bg-white rounded-3xl p-6 border border-neutral-200/80 shadow-sm space-y-4 flex flex-col justify-between"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <h4 className="font-bold text-base text-neutral-900">{sup.name}</h4>
                      <span className="bg-emerald-50 text-emerald-800 border border-emerald-200 text-[10px] font-bold px-2.5 py-0.5 rounded-full">
                        Active Partner
                      </span>
                    </div>

                    <p className="text-xs text-neutral-500 leading-relaxed">
                      {sup.notes || 'Full dropshipping partner for verified garment fulfillment.'}
                    </p>

                    <div className="pt-3 border-t border-neutral-100 space-y-2 text-xs">
                      <div className="flex items-center gap-2 text-neutral-600">
                        <Users className="w-3.5 h-3.5 text-neutral-400" />
                        <span className="font-semibold text-neutral-800">{sup.contactName}</span>
                      </div>
                      <div className="flex items-center gap-2 text-neutral-600">
                        <Mail className="w-3.5 h-3.5 text-neutral-400" />
                        <a href={`mailto:${sup.email}`} className="hover:underline">{sup.email}</a>
                      </div>
                      <div className="flex items-center gap-2 text-neutral-600">
                        <Phone className="w-3.5 h-3.5 text-neutral-400" />
                        <span>{sup.phone}</span>
                      </div>
                      <div className="flex items-center gap-2 text-neutral-600">
                        <Clock className="w-3.5 h-3.5 text-neutral-400" />
                        <span>Dispatch Lead Time: <strong>{sup.leadTimeDays} business days</strong></span>
                      </div>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-neutral-100 flex items-center justify-between">
                    <span className="text-[11px] text-neutral-400 font-mono">ID: {sup._id}</span>
                    <div className="flex items-center gap-3">
                      <button
                        onClick={() => handleOpenEditSupplier(sup)}
                        className="text-xs text-[#0070ba] hover:underline font-bold cursor-pointer"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDeleteSupplier(sup._id, sup.name)}
                        className="text-xs text-red-500 hover:text-red-700 font-semibold cursor-pointer"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 5: BEST SELLING */}
        {activeTab === 'bestselling' && (
          <div className="space-y-6 animate-in fade-in duration-200">
            <div className="bg-gradient-to-r from-amber-500/10 via-orange-500/10 to-transparent p-6 rounded-3xl border border-amber-200">
              <div className="flex items-center gap-2 mb-1">
                <Flame className="w-5 h-5 text-amber-600" />
                <h3 className="text-base font-bold text-neutral-900">
                  Best Selling & Homepage Top Picks Management
                </h3>
              </div>
              <p className="text-xs text-neutral-600">
                Products marked as &quot;Best Selling&quot; (Featured) are automatically highlighted on the homepage banner, catalog top picks carousel, and promotional drops.
              </p>
            </div>

            <div className="bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-8 border border-neutral-200/80 shadow-sm overflow-hidden">
              <div className="overflow-x-auto touch-pan-x [-webkit-overflow-scrolling:touch]">
                <table className="w-full text-left text-xs min-w-[720px]">
                  <thead>
                    <tr className="border-b border-neutral-200 text-neutral-400 uppercase font-semibold">
                      <th className="pb-3">Product</th>
                      <th className="pb-3">Category</th>
                      <th className="pb-3">Price</th>
                      <th className="pb-3">Stock Status</th>
                      <th className="pb-3">Rating</th>
                      <th className="pb-3 text-center">Best Selling Toggle</th>
                      <th className="pb-3 text-right">View</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-100">
                    {products.map((p) => (
                      <tr key={p._id} className="hover:bg-neutral-50">
                        <td className="py-3.5 flex items-center gap-3">
                          <div className="relative w-10 h-10 rounded-xl overflow-hidden bg-neutral-100 flex-shrink-0">
                            <Image
                              src={p.images[0] || '/images/products/oversized-tshirt.png'}
                              alt={p.name}
                              fill
                              className="object-cover"
                            />
                          </div>
                          <div>
                            <p className="font-bold text-neutral-900">{p.name}</p>
                            <p className="text-[10px] text-neutral-400">{p.slug}</p>
                          </div>
                        </td>

                        <td className="py-3.5 font-medium text-neutral-600">{p.category}</td>
                        <td className="py-3.5 font-bold text-black">$ {p.price.toFixed(2)}</td>
                        
                        <td className="py-3.5">
                          {p.stock <= 0 ? (
                            <span className="text-red-600 font-bold">Out of stock</span>
                          ) : p.stock <= LOW_STOCK_THRESHOLD ? (
                            <span className="text-amber-700 font-bold">Low: {p.stock} left</span>
                          ) : (
                            <span className="text-emerald-700 font-semibold">{p.stock} units</span>
                          )}
                        </td>

                        <td className="py-3.5 font-semibold text-neutral-700">
                          ★ {p.rating || 5.0} ({p.reviewsCount || 10})
                        </td>

                        <td className="py-3.5 text-center">
                          <button
                            onClick={() => handleToggleBestSelling(p)}
                            className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer inline-flex items-center gap-1.5 ${
                              p.isFeatured
                                ? 'bg-amber-500 text-white shadow-xs'
                                : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200'
                            }`}
                          >
                            <Flame className={`w-3.5 h-3.5 ${p.isFeatured ? 'fill-current' : ''}`} />
                            <span>{p.isFeatured ? 'Best Seller ★' : 'Set as Best Seller'}</span>
                          </button>
                        </td>

                        <td className="py-3.5 text-right">
                          <Link
                            href={`/products/${p.slug}`}
                            target="_blank"
                            className="text-neutral-600 hover:text-black font-semibold underline text-xs"
                          >
                            Preview
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 6: OFFER & COUPONS */}
        {activeTab === 'offers' && (
          <div className="space-y-6 animate-in fade-in duration-200">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-neutral-900">Promotional Offers & Coupons</h3>
                <p className="text-xs text-neutral-500">
                  Manage percentage and flat discount coupon codes applied during checkout.
                </p>
              </div>
              <button
                onClick={() => setCouponModalOpen(true)}
                className="inline-flex items-center gap-2 bg-black text-white text-xs font-bold px-4 py-2.5 rounded-xl hover:bg-neutral-800 transition-colors cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Create New Offer</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {coupons.map((c) => (
                <div
                  key={c.code}
                  className={`bg-white rounded-3xl p-6 border transition-all ${
                    c.isActive ? 'border-neutral-200 shadow-sm' : 'border-neutral-200/50 opacity-60'
                  }`}
                >
                  <div className="flex items-center justify-between mb-3">
                    <span className="font-mono text-base font-black tracking-wider bg-black text-white px-3 py-1 rounded-xl">
                      {c.code}
                    </span>
                    <button
                      onClick={() => handleToggleCoupon(c)}
                      className={`text-[11px] font-bold px-2.5 py-1 rounded-full cursor-pointer ${
                        c.isActive
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-neutral-100 text-neutral-600'
                      }`}
                    >
                      {c.isActive ? 'Active' : 'Paused'}
                    </button>
                  </div>

                  <p className="text-xl font-black text-neutral-900 mt-2">
                    {c.discountType === 'percentage' ? `${c.value}% OFF` : `$ ${c.value} OFF`}
                  </p>
                  <p className="text-xs text-neutral-500 mt-1">
                    Minimum order amount: <strong>$ {c.minOrderAmount || 0}</strong>
                  </p>

                  <div className="mt-4 pt-4 border-t border-neutral-100 flex items-center justify-between">
                    <span className="text-[11px] text-neutral-400">Checkout discount</span>
                    <button
                      onClick={async () => {
                        if (!confirm(`Delete coupon ${c.code}?`)) return;
                        await fetch(`/api/coupons?code=${c.code}`, { method: 'DELETE' });
                        showToast(`Coupon ${c.code} deleted.`);
                        fetchAdminData();
                      }}
                      className="text-xs text-red-500 hover:text-red-700 font-semibold cursor-pointer"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 7: ALERT (Low Stock Warning System) */}
        {activeTab === 'alerts' && (
          <div className="space-y-6 animate-in fade-in duration-200">
            {/* System Alert Summary Header */}
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-neutral-200/80 shadow-sm">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-10 h-10 rounded-2xl bg-amber-100 flex items-center justify-center text-amber-700">
                  <AlertTriangle className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-black text-neutral-900">
                    Live Operations Alert & Low Stock Warning Hub
                  </h3>
                  <p className="text-xs text-neutral-500">
                    Automated threshold monitoring for out-of-stock items, low stock warnings, and pending order routing.
                  </p>
                </div>
              </div>

              {/* 3 Metric Warning Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-6">
                <div className="p-4 rounded-2xl bg-red-50 border border-red-200">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-red-700 block mb-1">
                    Out of Stock (Urgent)
                  </span>
                  <p className="text-2xl font-black text-red-800">{outOfStockProducts.length}</p>
                  <span className="text-[10px] text-red-600">Immediate supplier reorder required</span>
                </div>

                <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-amber-800 block mb-1">
                    Low Stock Warnings (&le; {LOW_STOCK_THRESHOLD} left)
                  </span>
                  <p className="text-2xl font-black text-amber-900">{lowStockProducts.length}</p>
                  <span className="text-[10px] text-amber-700">Approaching zero units</span>
                </div>

                <div className="p-4 rounded-2xl bg-blue-50 border border-blue-200">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-blue-700 block mb-1">
                    Pending Supplier Dispatch
                  </span>
                  <p className="text-2xl font-black text-blue-900">{pendingFulfillmentOrders.length}</p>
                  <span className="text-[10px] text-blue-600">Orders awaiting routing AWB</span>
                </div>
              </div>
            </div>

            {/* Critical Stock Warning List */}
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-neutral-200/80 shadow-sm space-y-4">
              <h4 className="text-sm font-bold text-neutral-900 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-600" />
                <span>Low Stock Warning Items ({totalStockAlerts})</span>
              </h4>

              {totalStockAlerts === 0 ? (
                <div className="p-8 text-center bg-emerald-50 rounded-2xl border border-emerald-100">
                  <CheckCircle className="w-8 h-8 text-emerald-600 mx-auto mb-2" />
                  <p className="text-sm font-bold text-emerald-900">All Product Inventory Healthy!</p>
                  <p className="text-xs text-emerald-700">No items are currently below the low stock threshold.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {[...outOfStockProducts, ...lowStockProducts].map((item) => {
                    const isZero = item.stock <= 0;
                    return (
                      <div
                        key={item._id}
                        className={`p-4 rounded-2xl border flex items-center justify-between gap-4 ${
                          isZero
                            ? 'bg-red-50/50 border-red-200'
                            : 'bg-amber-50/50 border-amber-200'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <div className="relative w-12 h-12 rounded-xl overflow-hidden bg-neutral-100 border border-neutral-200 flex-shrink-0">
                            <Image
                              src={item.images[0] || '/images/products/oversized-tshirt.png'}
                              alt={item.name}
                              fill
                              className="object-cover"
                            />
                          </div>
                          <div>
                            <h5 className="font-bold text-xs text-neutral-900">{item.name}</h5>
                            <p className="text-[10px] text-neutral-500">{item.category}</p>
                            <span
                              className={`inline-block mt-1 font-bold text-[10px] px-2 py-0.5 rounded-full ${
                                isZero ? 'bg-red-200 text-red-900' : 'bg-amber-200 text-amber-900'
                              }`}
                            >
                              {isZero ? '0 Left (OUT OF STOCK)' : `Only ${item.stock} left in stock`}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 flex-shrink-0">
                          <button
                            onClick={() => handleQuickRestock(item, 10)}
                            className="bg-black hover:bg-neutral-800 text-white text-xs font-bold px-3 py-1.5 rounded-xl cursor-pointer"
                          >
                            +10 Units
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Pending Orders Alerts */}
            {pendingFulfillmentOrders.length > 0 && (
              <div className="bg-white rounded-3xl p-6 sm:p-8 border border-neutral-200/80 shadow-sm space-y-4">
                <h4 className="text-sm font-bold text-neutral-900 flex items-center gap-2">
                  <Clock className="w-4 h-4 text-blue-600" />
                  <span>Orders Awaiting Routing ({pendingFulfillmentOrders.length})</span>
                </h4>
                <div className="divide-y divide-neutral-100 text-xs">
                  {pendingFulfillmentOrders.map((ord) => (
                    <div key={ord._id} className="py-3 flex items-center justify-between gap-4">
                      <div>
                        <p className="font-bold text-neutral-900">{ord.orderNumber} — ${ord.total.toFixed(2)}</p>
                        <p className="text-[11px] text-neutral-500">{ord.customer.fullName} ({ord.customer.city})</p>
                      </div>
                      <button
                        onClick={() => {
                          setSelectedOrder(ord);
                          setUpdatingStatus(ord.orderStatus);
                          setSupplierRefInput(ord.supplierOrderRef || '');
                          setTrackingNumberInput(ord.trackingNumber || '');
                          setTrackingCarrierInput(ord.trackingCarrier || 'Bluedart Express');
                        }}
                        className="bg-black text-white px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer"
                      >
                        Assign Supplier
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 8: OVERVIEW */}
        {activeTab === 'overview' && (
          <div className="space-y-8 animate-in fade-in duration-200">
            {/* 4 Metrics Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              <div className="bg-white p-6 rounded-3xl border border-neutral-200/80 shadow-sm">
                <span className="text-xs font-bold text-neutral-500 uppercase tracking-wider block mb-1">
                  Total Gross Sales
                </span>
                <p className="text-2xl sm:text-3xl font-black text-neutral-900">
                  ${' '}
                  {(stats?.totalSales !== undefined
                    ? stats.totalSales
                    : orders.reduce((acc, o) => acc + (o.total || 0), 0)
                  ).toFixed(2)}
                </p>
                <span className="text-[11px] text-emerald-600 font-semibold mt-1 block">
                  ↑ Verified ecommerce payments
                </span>
              </div>

              <div className="bg-white p-6 rounded-3xl border border-neutral-200/80 shadow-sm">
                <span className="text-xs font-bold text-neutral-500 uppercase tracking-wider block mb-1">
                  Total Orders
                </span>
                <p className="text-2xl sm:text-3xl font-black text-neutral-900">
                  {stats?.totalOrders || orders.length}
                </p>
                <span className="text-[11px] text-neutral-500 font-medium mt-1 block">
                  Lifetime orders placed
                </span>
              </div>

              <div className="bg-white p-6 rounded-3xl border border-neutral-200/80 shadow-sm">
                <span className="text-xs font-bold text-neutral-500 uppercase tracking-wider block mb-1">
                  Active Catalog SKUs
                </span>
                <p className="text-2xl sm:text-3xl font-black text-neutral-900">
                  {products.length}
                </p>
                <span className="text-[11px] text-neutral-500 font-medium mt-1 block">
                  Across {categories.length} categories
                </span>
              </div>

              <div className="bg-white p-6 rounded-3xl border border-neutral-200/80 shadow-sm">
                <span className="text-xs font-bold text-neutral-500 uppercase tracking-wider block mb-1">
                  Low Stock Warnings
                </span>
                <p className={`text-2xl sm:text-3xl font-black ${totalStockAlerts > 0 ? 'text-amber-600' : 'text-neutral-900'}`}>
                  {totalStockAlerts}
                </p>
                <span className="text-[11px] text-amber-700 font-medium mt-1 block">
                  Items needing restock
                </span>
              </div>
            </div>

            {/* Quick Overview Tables */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Recent Orders */}
              <div className="bg-white rounded-3xl p-6 border border-neutral-200/80 shadow-sm">
                <div className="flex items-center justify-between mb-4">
                  <h4 className="font-bold text-sm text-neutral-900">Recent Customer Orders</h4>
                  <button onClick={() => setActiveTab('orders')} className="text-xs font-bold text-neutral-600 hover:text-black">
                    View All →
                  </button>
                </div>
                <div className="divide-y divide-neutral-100 text-xs">
                  {orders.length === 0 ? (
                    <p className="py-6 text-center text-xs text-neutral-400 italic">No customer orders recorded yet.</p>
                  ) : (
                    orders.slice(0, 5).map((o) => (
                      <div key={o._id} className="py-2.5 flex items-center justify-between">
                        <div>
                          <p className="font-bold text-neutral-900">{o.orderNumber}</p>
                          <p className="text-[11px] text-neutral-500">{o.customer.fullName}</p>
                        </div>
                        <div className="text-right">
                          <p className="font-bold text-black">$ {o.total.toFixed(2)}</p>
                          <span className="text-[10px] font-semibold text-neutral-500">{o.orderStatus}</span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Best Selling Highlights */}
              <div className="bg-white rounded-3xl p-6 border border-neutral-200/80 shadow-sm">
                <div className="flex items-center justify-between mb-4">
                  <h4 className="font-bold text-sm text-neutral-900">Featured & Best Selling</h4>
                  <button onClick={() => setActiveTab('bestselling')} className="text-xs font-bold text-neutral-600 hover:text-black">
                    Manage →
                  </button>
                </div>
                <div className="divide-y divide-neutral-100 text-xs">
                  {products.filter((p) => p.isFeatured).length === 0 ? (
                    <p className="py-6 text-center text-xs text-neutral-400 italic">No featured products in catalog yet.</p>
                  ) : (
                    products.filter((p) => p.isFeatured).slice(0, 5).map((p) => (
                      <div key={p._id} className="py-2.5 flex items-center justify-between">
                        <div className="flex items-center gap-2.5">
                          <div className="relative w-8 h-8 rounded-lg overflow-hidden bg-neutral-100 flex-shrink-0">
                            <Image src={p.images[0] || '/images/products/oversized-tshirt.png'} alt={p.name} fill className="object-cover" />
                          </div>
                          <div>
                            <p className="font-bold text-neutral-900">{p.name}</p>
                            <p className="text-[10px] text-neutral-500">{p.category}</p>
                          </div>
                        </div>
                        <div className="text-right font-bold text-black">
                          $ {p.price.toFixed(2)}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 8: CHANGE BANNER (Manage Header Hero Images & Order) */}
        {activeTab === 'banners' && (
          <div className="space-y-6 animate-in fade-in duration-150">
            {/* Header Action Bar */}
            <div className="bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-6 border border-neutral-200/80 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="font-extrabold text-base text-neutral-900 flex items-center gap-2">
                  <ImageIcon className="w-5 h-5 text-rose-500" />
                  <span>Header Hero Banners ({banners.length})</span>
                </h3>
                <p className="text-xs text-neutral-500 mt-0.5">
                  Manage the rotating hero banner images on your homepage. Upload single or multiple images, reorder sequence, and delete in real-time.
                </p>
              </div>

              <button
                onClick={handleOpenAddBanner}
                className="bg-black hover:bg-neutral-800 text-white text-xs font-bold px-4 py-2.5 rounded-xl transition-all shadow-sm flex items-center justify-center gap-1.5 cursor-pointer self-start sm:self-auto shrink-0"
              >
                <Plus className="w-4 h-4" />
                <span>Add Banner</span>
              </button>
            </div>

            {/* Banners Grid / List */}
            {banners.length === 0 ? (
              <div className="bg-white rounded-3xl p-12 text-center border border-neutral-200">
                <ImageIcon className="w-12 h-12 text-neutral-300 mx-auto mb-3" />
                <h4 className="font-bold text-sm text-neutral-900 mb-1">No custom header banners yet</h4>
                <p className="text-xs text-neutral-500 mb-5 max-w-sm mx-auto">
                  Your store is currently using the default curated atelier slides. Add your own custom brand images to showcase new drops.
                </p>
                <button
                  onClick={handleOpenAddBanner}
                  className="bg-black text-white text-xs font-bold px-5 py-2.5 rounded-full hover:bg-neutral-800 transition-colors cursor-pointer"
                >
                  + Add First Header Banner
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {banners.map((b, idx) => (
                  <div
                    key={b._id || idx}
                    className="bg-white rounded-2xl sm:rounded-3xl border border-neutral-200/80 shadow-sm overflow-hidden flex flex-col justify-between group hover:shadow-md transition-all"
                  >
                    <div>
                      {/* Banner Image Preview Container */}
                      <div className="relative aspect-[16/9] w-full bg-neutral-100 overflow-hidden">
                        <Image
                          src={b.image}
                          alt={b.title || 'Header Banner'}
                          fill
                          className="object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                        <div className="absolute top-2 left-2 bg-black/75 backdrop-blur-sm text-white text-[10px] font-black px-2.5 py-1 rounded-full shadow-sm">
                          Order #{b.order + 1}
                        </div>
                      </div>

                      {/* Details */}
                      <div className="p-4 space-y-1.5">
                        <h4 className="font-extrabold text-sm text-neutral-900 line-clamp-1">
                          {b.title || <span className="text-neutral-400 italic">No Title</span>}
                        </h4>
                        <p className="text-xs text-neutral-500 line-clamp-2">
                          {b.subtitle || <span className="text-neutral-400 italic">No subtitle description</span>}
                        </p>
                        <div className="pt-2 flex items-center gap-2 text-[11px] text-neutral-600">
                          <span className="font-semibold text-neutral-900 bg-neutral-100 px-2 py-0.5 rounded-md">
                            CTA: {b.ctaText || 'See Collections'}
                          </span>
                          <span className="text-neutral-400 truncate">→ {b.ctaLink || '/shop'}</span>
                        </div>
                      </div>
                    </div>

                    {/* Footer Actions: Reorder & Delete */}
                    <div className="p-3 bg-neutral-50 border-t border-neutral-100 flex items-center justify-between gap-2">
                      {/* Order Controls */}
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => handleReorderBanner(b._id!, 'up')}
                          disabled={idx === 0}
                          title="Move Up"
                          className="p-1.5 rounded-lg bg-white border border-neutral-200 text-neutral-700 hover:bg-neutral-100 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer transition-colors"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleReorderBanner(b._id!, 'down')}
                          disabled={idx === banners.length - 1}
                          title="Move Down"
                          className="p-1.5 rounded-lg bg-white border border-neutral-200 text-neutral-700 hover:bg-neutral-100 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer transition-colors"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                        <span className="text-[10px] font-bold text-neutral-400 ml-1">
                          Pos: {b.order + 1}
                        </span>
                      </div>

                      {/* Edit & Delete Buttons */}
                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => handleOpenEditBanner(b)}
                          className="p-1.5 rounded-lg bg-white border border-neutral-200 text-neutral-700 hover:text-black hover:bg-neutral-100 cursor-pointer transition-colors"
                          title="Edit Banner"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDeleteBanner(b._id)}
                          className="p-1.5 rounded-lg bg-white border border-red-200 text-red-600 hover:bg-red-50 cursor-pointer transition-colors"
                          title="Delete Banner"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}


        {/* ---------------------------------------------------- */}
        {/* ADD / EDIT PRODUCT MODAL (Supports URL & Device Upload) */}
        {/* ---------------------------------------------------- */}
        {productModalOpen && (
          <div className="fixed inset-0 z-50 overflow-y-auto flex sm:items-center justify-center p-3 sm:p-4">
            <div
              className="fixed inset-0 bg-black/60 backdrop-blur-sm"
              onClick={() => setProductModalOpen(false)}
            />
            <div className="relative bg-white rounded-2xl sm:rounded-3xl max-w-2xl w-full p-4 sm:p-8 shadow-2xl border border-neutral-200 my-auto sm:my-8 space-y-4 sm:space-y-5 animate-in zoom-in-95 duration-200 max-h-[92vh] overflow-y-auto">
              <div className="flex items-center justify-between pb-3 border-b border-neutral-100">
                <div className="flex items-center gap-2">
                  <Package className="w-5 h-5 text-neutral-900" />
                  <h3 className="font-black text-lg text-neutral-900">
                    {editingProductSlug ? 'Edit Catalog Product' : 'Add New Product to Catalog'}
                  </h3>
                </div>
                <button
                  onClick={() => setProductModalOpen(false)}
                  className="text-neutral-400 hover:text-black font-bold text-sm cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleSaveProduct} className="space-y-4 text-xs">
                {/* Title */}
                <div>
                  <label className="block font-bold uppercase mb-1">Product Title *</label>
                  <input
                    type="text"
                    required
                    value={prodName}
                    onChange={(e) => setProdName(e.target.value)}
                    placeholder="e.g. Heavyweight Minimalist Oversized Tee"
                    className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-3 py-2.5 text-xs font-semibold focus:outline-none focus:border-black"
                  />
                </div>

                {/* Category, Subcategory & Supplier */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block font-bold uppercase mb-1">Category *</label>
                    <select
                      value={prodCategory}
                      onChange={(e) => {
                        const newCat = e.target.value;
                        setProdCategory(newCat);
                        const catObj = categories.find((c) => c.name.toLowerCase() === newCat.toLowerCase());
                        setProdSubcategory(catObj?.subcategories?.[0] || '');
                        setIsCustomSubcategory(false);
                        setCustomSubcategoryInput('');
                      }}
                      className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-3 py-2.5 text-xs font-semibold focus:outline-none focus:border-black cursor-pointer"
                    >
                      {categories.map((c) => (
                        <option key={c.slug} value={c.name}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="font-bold uppercase">Subcategory</label>
                      <button
                        type="button"
                        onClick={() => {
                          setIsCustomSubcategory(!isCustomSubcategory);
                          if (!isCustomSubcategory) setCustomSubcategoryInput(prodSubcategory);
                        }}
                        className="text-[10px] text-blue-600 hover:underline font-semibold cursor-pointer"
                      >
                        {isCustomSubcategory ? 'Choose Existing' : '+ New Custom'}
                      </button>
                    </div>

                    {isCustomSubcategory ? (
                      <input
                        type="text"
                        value={customSubcategoryInput}
                        onChange={(e) => setCustomSubcategoryInput(e.target.value)}
                        placeholder="e.g. Oversized Tees"
                        className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-3 py-2.5 text-xs font-semibold focus:outline-none focus:border-black"
                      />
                    ) : (
                      <select
                        value={prodSubcategory}
                        onChange={(e) => {
                          if (e.target.value === '__custom__') {
                            setIsCustomSubcategory(true);
                            setCustomSubcategoryInput('');
                          } else {
                            setProdSubcategory(e.target.value);
                          }
                        }}
                        className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-3 py-2.5 text-xs font-semibold focus:outline-none focus:border-black cursor-pointer"
                      >
                        <option value="">None (Top-Level Category)</option>
                        {categories
                          .find((c) => c.name.toLowerCase() === prodCategory.toLowerCase())
                          ?.subcategories?.map((sub) => (
                            <option key={sub} value={sub}>
                              {sub}
                            </option>
                          ))}
                        <option value="__custom__">+ Type Custom Subcategory...</option>
                      </select>
                    )}
                  </div>
                  <div>
                    <label className="block font-bold uppercase mb-1">Fulfillment Supplier *</label>
                    <select
                      value={prodSupplierId}
                      onChange={(e) => setProdSupplierId(e.target.value)}
                      className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-3 py-2.5 text-xs font-semibold focus:outline-none focus:border-black cursor-pointer"
                    >
                      {suppliers.map((s) => (
                        <option key={s._id} value={s._id}>
                          {s.name} ({s.leadTimeDays}d lead)
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Price, Original Price, Initial Stock */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block font-bold uppercase mb-1">Selling Price ($) *</label>
                    <div className="relative">
                      <span className="absolute left-3.5 top-2.5 text-neutral-500 font-bold text-xs pointer-events-none">$</span>
                      <input
                        type="number"
                        step="0.01"
                        required
                        value={prodPrice}
                        onChange={(e) => setProdPrice(e.target.value)}
                        className="w-full bg-neutral-50 border border-neutral-200 rounded-xl pl-7 pr-3 py-2.5 text-xs font-semibold focus:outline-none focus:border-black"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block font-bold uppercase mb-1">Original Price ($)</label>
                    <div className="relative">
                      <span className="absolute left-3.5 top-2.5 text-neutral-500 font-bold text-xs pointer-events-none">$</span>
                      <input
                        type="number"
                        step="0.01"
                        value={prodOrigPrice}
                        onChange={(e) => setProdOrigPrice(e.target.value)}
                        placeholder="For discount badge"
                        className="w-full bg-neutral-50 border border-neutral-200 rounded-xl pl-7 pr-3 py-2.5 text-xs focus:outline-none focus:border-black"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block font-bold uppercase mb-1">
                      Stock Count *
                      {Number(prodStock) <= LOW_STOCK_THRESHOLD && (
                        <span className="text-amber-600 font-bold ml-1">(⚠️ Low Warning)</span>
                      )}
                    </label>
                    <input
                      type="number"
                      required
                      value={prodStock}
                      onChange={(e) => setProdStock(e.target.value)}
                      className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-3 py-2.5 text-xs font-semibold focus:outline-none focus:border-black"
                    />
                  </div>
                </div>

                {/* Delivery Charges & Tax */}
                <div className="p-4 rounded-2xl bg-neutral-50/80 border border-neutral-200/90 space-y-3">
                  <div className="flex items-center justify-between">
                    <label className="font-bold uppercase text-[11px] text-neutral-800">
                      Delivery Charges & Tax Settings *
                    </label>
                    <span className="text-[10px] text-neutral-500">Auto-applied at checkout based on destination</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block font-bold uppercase mb-1 text-[11px] text-neutral-700">
                        Delivery Inside Dubai ($) *
                      </label>
                      <div className="relative">
                        <span className="absolute left-3.5 top-2.5 text-neutral-500 font-bold text-xs pointer-events-none">$</span>
                        <input
                          type="number"
                          step="0.01"
                          min="0"
                          required
                          value={prodDeliveryInsideDubai}
                          onChange={(e) => setProdDeliveryInsideDubai(e.target.value)}
                          placeholder="e.g. 15.00"
                          className="w-full bg-white border border-neutral-200 rounded-xl pl-7 pr-3 py-2 text-xs font-semibold focus:outline-none focus:border-black"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block font-bold uppercase mb-1 text-[11px] text-neutral-700">
                        Delivery Outside Dubai ($) *
                      </label>
                      <div className="relative">
                        <span className="absolute left-3.5 top-2.5 text-neutral-500 font-bold text-xs pointer-events-none">$</span>
                        <input
                          type="number"
                          step="0.01"
                          min="0"
                          required
                          value={prodDeliveryOutsideDubai}
                          onChange={(e) => setProdDeliveryOutsideDubai(e.target.value)}
                          placeholder="e.g. 25.00"
                          className="w-full bg-white border border-neutral-200 rounded-xl pl-7 pr-3 py-2 text-xs font-semibold focus:outline-none focus:border-black"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block font-bold uppercase mb-1 text-[11px] text-neutral-700">
                        Tax Rate (%) *
                      </label>
                      <div className="relative">
                        <input
                          type="number"
                          step="0.01"
                          min="0"
                          max="100"
                          required
                          value={prodTax}
                          onChange={(e) => setProdTax(e.target.value)}
                          placeholder="e.g. 5"
                          className="w-full bg-white border border-neutral-200 rounded-xl pl-3 pr-8 py-2 text-xs font-semibold focus:outline-none focus:border-black"
                        />
                        <span className="absolute right-3.5 top-2.5 text-neutral-500 font-bold text-xs pointer-events-none">%</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Sizes Variant */}
                <div>
                  <label className="block font-bold uppercase mb-1">Available Sizes (Comma-separated)</label>
                  <input
                    type="text"
                    value={prodSizes}
                    onChange={(e) => setProdSizes(e.target.value)}
                    placeholder="S, M, L, XL, XXL"
                    className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-3 py-2.5 text-xs focus:outline-none focus:border-black"
                  />
                </div>

                {/* PRODUCT PHOTO: URL VS PHOTO UPLOAD FROM DEVICE */}
                <div className="p-4 rounded-2xl bg-neutral-50 border border-neutral-200 space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <label className="font-bold uppercase text-[11px] text-neutral-800">
                      Product Photos & Gallery *
                    </label>
                    {/* Mode Toggle: Upload from Device vs URL */}
                    <div className="flex items-center gap-1 bg-white p-1 rounded-xl border border-neutral-200 self-start sm:self-auto">
                      <button
                        type="button"
                        onClick={() => setImageInputMode('upload')}
                        className={`px-3 py-1 rounded-lg text-[11px] font-bold flex items-center gap-1 cursor-pointer transition-colors ${
                          imageInputMode === 'upload'
                            ? 'bg-black text-white'
                            : 'text-neutral-600 hover:text-black'
                        }`}
                      >
                        <Upload className="w-3 h-3" />
                        <span>Upload from Device</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setImageInputMode('url')}
                        className={`px-3 py-1 rounded-lg text-[11px] font-bold flex items-center gap-1 cursor-pointer transition-colors ${
                          imageInputMode === 'url'
                            ? 'bg-black text-white'
                            : 'text-neutral-600 hover:text-black'
                        }`}
                      >
                        <LinkIcon className="w-3 h-3" />
                        <span>By Image URL</span>
                      </button>
                    </div>
                  </div>

                  {/* Mode 1: File Upload from Device */}
                  {imageInputMode === 'upload' && (
                    <div className="space-y-2">
                      <input
                        type="file"
                        ref={fileInputRef}
                        accept="image/*"
                        multiple
                        onChange={handleDeviceImageUpload}
                        className="hidden"
                      />
                      <div
                        onClick={() => fileInputRef.current?.click()}
                        className="border-2 border-dashed border-neutral-300 hover:border-black rounded-2xl p-6 text-center cursor-pointer transition-all bg-white hover:bg-neutral-50"
                      >
                        <Upload className="w-6 h-6 text-neutral-400 mx-auto mb-2" />
                        <p className="font-bold text-neutral-800 text-xs">
                          Click to browse and upload photo from your device
                        </p>
                        <p className="text-[10px] text-neutral-400 mt-0.5">
                          Supports PNG, JPG, WEBP photos from your phone or PC
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Mode 2: By Image URL */}
                  {imageInputMode === 'url' && (
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={imageUrlInput}
                        onChange={(e) => setImageUrlInput(e.target.value)}
                        placeholder="https://images.unsplash.com/... or /images/products/..."
                        className="flex-1 bg-white border border-neutral-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-black"
                      />
                      <button
                        type="button"
                        onClick={handleAddImageUrl}
                        className="bg-black text-white px-4 py-2 rounded-xl font-bold text-xs hover:bg-neutral-800 cursor-pointer"
                      >
                        Add URL
                      </button>
                    </div>
                  )}

                    {/* Preview Selected Product Images (Multiple Upload Support) */}
                  {productImages.length > 0 && (
                    <div className="pt-2">
                      <p className="text-[11px] font-bold text-neutral-500 mb-1.5">
                        Selected Product Photos ({productImages.length}) — Shown as Carousel on product page:
                      </p>
                      <div className="flex items-center gap-2.5 flex-wrap">
                        {productImages.map((img, idx) => (
                          <div
                            key={idx}
                            className="relative w-16 h-16 rounded-xl overflow-hidden border border-neutral-300 bg-white group"
                          >
                            <Image src={img} alt={`Thumb ${idx}`} fill className="object-cover" />
                            {idx === 0 && (
                              <span className="absolute bottom-0 inset-x-0 bg-black/80 text-[8px] font-bold text-white text-center py-0.5">
                                Primary
                              </span>
                            )}
                            <button
                              type="button"
                              onClick={() => removeProductImage(idx)}
                              className="absolute top-1 right-1 w-5 h-5 bg-red-600 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                              title="Remove"
                            >
                              ✕
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Optional Product Color Mapping Section */}
                <div className="p-4 rounded-2xl bg-neutral-50 border border-neutral-200/80 space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <label className="block font-bold uppercase text-[11px] text-neutral-900">
                        Color Variant & Image Mapping (Optional)
                      </label>
                      <p className="text-[10px] text-neutral-500">
                        Map product colors to matching photos. Customers see matching images when selecting each color.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={addColorMappingRow}
                      className="inline-flex items-center gap-1 bg-black text-white text-[11px] font-bold px-3 py-1.5 rounded-xl hover:bg-neutral-800 transition-colors cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add Color</span>
                    </button>
                  </div>

                  {colorMappings.length === 0 ? (
                    <div className="text-center py-3 border border-dashed border-neutral-200 rounded-xl bg-white text-neutral-400 text-[11px]">
                      No color mappings added yet. Click &quot;+ Add Color&quot; to map colors like Red, Green, or Black to product photos.
                    </div>
                  ) : (
                    <div className="space-y-2.5">
                      {colorMappings.map((cm, idx) => (
                        <div
                          key={idx}
                          className="bg-white p-3 rounded-xl border border-neutral-200 flex flex-col sm:flex-row items-start sm:items-center gap-3"
                        >
                          <div className="w-full sm:w-1/3">
                            <label className="block text-[10px] font-bold text-neutral-600 uppercase mb-1">
                              Color Name
                            </label>
                            <input
                              type="text"
                              value={cm.color}
                              onChange={(e) => updateColorMapping(idx, 'color', e.target.value)}
                              placeholder="e.g. Red, Forest Green"
                              className="w-full bg-neutral-50 border border-neutral-200 rounded-lg px-2.5 py-1.5 text-xs font-medium focus:border-black"
                            />
                          </div>

                          <div className="flex-1 w-full">
                            <label className="block text-[10px] font-bold text-neutral-600 uppercase mb-1">
                              Color Photo (Device Upload or Image URL)
                            </label>
                            <div className="flex items-center gap-2">
                              <input
                                type="text"
                                value={cm.image}
                                onChange={(e) => updateColorMapping(idx, 'image', e.target.value)}
                                placeholder="Paste image URL or upload →"
                                className="flex-1 bg-neutral-50 border border-neutral-200 rounded-lg px-2.5 py-1.5 text-xs focus:border-black"
                              />
                              <label className="bg-neutral-100 hover:bg-neutral-200 text-neutral-800 px-2.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer border border-neutral-200 flex items-center gap-1 shrink-0">
                                <Upload className="w-3.5 h-3.5" />
                                <span>Upload</span>
                                <input
                                  type="file"
                                  accept="image/*"
                                  className="hidden"
                                  onChange={(e) => handleColorImageUpload(idx, e)}
                                />
                              </label>
                            </div>
                          </div>

                          {cm.image && (
                            <div className="relative w-9 h-9 rounded-lg overflow-hidden border border-neutral-300 shrink-0 bg-neutral-100">
                              <Image src={cm.image} alt={cm.color || 'Color'} fill className="object-cover" />
                            </div>
                          )}

                          <button
                            type="button"
                            onClick={() => removeColorMappingRow(idx)}
                            className="text-neutral-400 hover:text-red-600 transition-colors cursor-pointer p-1 shrink-0 self-end sm:self-center"
                            title="Remove color mapping"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Description */}
                <div>
                  <label className="block font-bold uppercase mb-1">Product Description</label>
                  <textarea
                    rows={3}
                    value={prodDesc}
                    onChange={(e) => setProdDesc(e.target.value)}
                    placeholder="Premium drop-shoulder cut, combed cotton fabric, care instructions..."
                    className="w-full bg-neutral-50 border border-neutral-200 rounded-xl p-3 text-xs focus:outline-none focus:border-black"
                  />
                </div>

                {/* Best Selling / Featured Toggle */}
                <div className="flex items-center gap-2 pt-1">
                  <input
                    type="checkbox"
                    id="featCheck"
                    checked={prodIsFeatured}
                    onChange={(e) => setProdIsFeatured(e.target.checked)}
                    className="w-4 h-4 rounded text-black cursor-pointer"
                  />
                  <label htmlFor="featCheck" className="text-xs font-bold text-neutral-800 cursor-pointer">
                    Feature on Homepage as &quot;Best Selling Top Pick&quot;
                  </label>
                </div>

                {/* Modal Actions */}
                <div className="pt-4 border-t border-neutral-100 flex items-center justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setProductModalOpen(false)}
                    className="px-4 py-2 text-neutral-600 hover:text-black font-semibold cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={savingProduct}
                    className="bg-black text-white px-6 py-2.5 rounded-xl font-bold hover:bg-neutral-800 transition-colors shadow-sm cursor-pointer"
                  >
                    {savingProduct
                      ? 'Saving...'
                      : editingProductSlug
                      ? 'Update Product'
                      : 'Publish to Store'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* ---------------------------------------------------- */}
        {/* ORDER UPDATE MODAL */}
        {/* ---------------------------------------------------- */}
        {selectedOrder && (
          <div className="fixed inset-0 z-50 overflow-y-auto flex sm:items-center justify-center p-3 sm:p-4">
            <div
              className="fixed inset-0 bg-black/60 backdrop-blur-sm"
              onClick={() => setSelectedOrder(null)}
            />
            <div className="relative bg-white rounded-2xl sm:rounded-3xl max-w-lg w-full p-5 sm:p-8 shadow-2xl border border-neutral-200 space-y-4 sm:space-y-5 animate-in zoom-in-95 duration-200 my-auto max-h-[92vh] overflow-y-auto">
              <div className="flex items-center justify-between pb-3 border-b border-neutral-100">
                <h3 className="font-bold text-base text-neutral-900">
                  Fulfill Order #{selectedOrder.orderNumber}
                </h3>
                <button
                  onClick={() => setSelectedOrder(null)}
                  className="text-neutral-400 hover:text-black font-bold text-sm cursor-pointer"
                >
                  ✕
                </button>
              </div>

              <form onSubmit={handleSaveOrder} className="space-y-4 text-xs">
                <div>
                  <label className="block font-bold uppercase mb-1">Fulfillment Status</label>
                  <select
                    value={updatingStatus}
                    onChange={(e) => setUpdatingStatus(e.target.value as OrderStatus)}
                    className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-3 py-2 font-semibold cursor-pointer"
                  >
                    <option value="Paid">Paid (Pending Routing)</option>
                    <option value="Ordered from Supplier">Ordered from Supplier</option>
                    <option value="Shipped">Shipped / In Transit</option>
                    <option value="Delivered">Delivered</option>
                    <option value="Cancelled">Cancelled</option>
                    <option value="Refunded">Refunded</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold uppercase mb-1">
                    Supplier Order Reference ID
                  </label>
                  <input
                    type="text"
                    value={supplierRefInput}
                    onChange={(e) => setSupplierRefInput(e.target.value)}
                    placeholder="e.g. SUP-APX-88231"
                    className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-3 py-2 font-mono uppercase focus:border-black"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold uppercase mb-1">Courier Carrier</label>
                    <input
                      type="text"
                      value={trackingCarrierInput}
                      onChange={(e) => setTrackingCarrierInput(e.target.value)}
                      placeholder="Bluedart / Delhivery"
                      className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-3 py-2 focus:border-black"
                    />
                  </div>
                  <div>
                    <label className="block font-bold uppercase mb-1">AWB Tracking Number</label>
                    <input
                      type="text"
                      value={trackingNumberInput}
                      onChange={(e) => setTrackingNumberInput(e.target.value)}
                      placeholder="e.g. BD-992182"
                      className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-3 py-2 font-mono focus:border-black"
                    />
                  </div>
                </div>

                <div className="pt-4 flex items-center justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setSelectedOrder(null)}
                    className="px-4 py-2 text-neutral-600 hover:text-black font-semibold cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={savingOrder}
                    className="bg-black text-white px-5 py-2.5 rounded-xl font-bold hover:bg-neutral-800 transition-colors shadow-sm cursor-pointer"
                  >
                    {savingOrder ? 'Saving...' : 'Save & Update Tracking'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* ---------------------------------------------------- */}
        {/* ADD / EDIT CATEGORY MODAL */}
        {/* ---------------------------------------------------- */}
        {catModalOpen && (
          <div className="fixed inset-0 z-50 overflow-y-auto flex sm:items-center justify-center p-3 sm:p-4">
            <div
              className="fixed inset-0 bg-black/60 backdrop-blur-sm"
              onClick={() => {
                setCatModalOpen(false);
                setEditingCategorySlug(null);
                setNewCatImage('');
              }}
            />
            <div className="relative bg-white rounded-2xl sm:rounded-3xl max-w-md w-full p-5 sm:p-6 shadow-2xl border border-neutral-200 space-y-4 animate-in zoom-in-95 duration-200 my-auto max-h-[92vh] overflow-y-auto">
              <div className="flex items-center justify-between pb-2 border-b border-neutral-100">
                <h3 className="font-bold text-base text-neutral-900">
                  {editingCategorySlug ? 'Edit Category' : 'Add New Category'}
                </h3>
                <button
                  type="button"
                  onClick={() => {
                    setCatModalOpen(false);
                    setEditingCategorySlug(null);
                    setNewCatImage('');
                  }}
                  className="text-neutral-400 hover:text-black font-bold text-sm cursor-pointer"
                >
                  ✕
                </button>
              </div>

              <form onSubmit={handleSaveCategory} className="space-y-3 text-xs">
                <div>
                  <label className="block font-bold uppercase mb-1">Category Name *</label>
                  <input
                    type="text"
                    required
                    value={newCatName}
                    onChange={(e) => setNewCatName(e.target.value)}
                    placeholder="e.g. Streetwear & Hoodies"
                    className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block font-bold uppercase mb-1">Description</label>
                  <input
                    type="text"
                    value={newCatDesc}
                    onChange={(e) => setNewCatDesc(e.target.value)}
                    placeholder="Category summary"
                    className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block font-bold uppercase mb-1">Subcategories (comma separated)</label>
                  <input
                    type="text"
                    value={newCatSubcategories}
                    onChange={(e) => setNewCatSubcategories(e.target.value)}
                    placeholder="e.g. Oversized Tees, Blazers, Formal Wear"
                    className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-3 py-2"
                  />
                  <p className="text-[10px] text-neutral-400 mt-1">
                    Enter subcategories separated by commas. You can also add more at any time.
                  </p>
                </div>
                <div>
                  <label className="block font-bold uppercase mb-1">Category Image (Upload or URL)</label>
                  <div className="flex gap-2 mb-2">
                    <button
                      type="button"
                      onClick={() => setCatImageMode('upload')}
                      className={`px-3 py-1 text-xs rounded-lg font-bold cursor-pointer ${
                        catImageMode === 'upload' ? 'bg-black text-white' : 'bg-neutral-100 text-neutral-700'
                      }`}
                    >
                      Upload File
                    </button>
                    <button
                      type="button"
                      onClick={() => setCatImageMode('url')}
                      className={`px-3 py-1 text-xs rounded-lg font-bold cursor-pointer ${
                        catImageMode === 'url' ? 'bg-black text-white' : 'bg-neutral-100 text-neutral-700'
                      }`}
                    >
                      Image URL
                    </button>
                  </div>
                  {catImageMode === 'url' ? (
                    <input
                      type="text"
                      value={newCatImage}
                      onChange={(e) => setNewCatImage(e.target.value)}
                      placeholder="/images/categories/costume.png or https://..."
                      className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-3 py-2"
                    />
                  ) : (
                    <div className="space-y-2">
                      <input
                        type="file"
                        ref={catFileInputRef}
                        accept="image/*"
                        onChange={handleCatImageUpload}
                        className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-3 py-2"
                      />
                    </div>
                  )}

                  {/* Category Image Preview */}
                  {newCatImage && (
                    <div className="mt-2.5 flex items-center gap-3 p-2 bg-neutral-50 rounded-xl border border-neutral-200">
                      <div className="relative w-12 h-12 rounded-lg overflow-hidden border border-neutral-300 bg-white shrink-0">
                        <Image src={newCatImage} alt="Category preview" fill className="object-cover" />
                      </div>
                      <div className="flex-1 min-w-0 text-[11px] text-neutral-600 truncate">
                        <span className="font-semibold text-neutral-900 block">Current Photo Attached</span>
                        <span className="truncate block text-[10px] text-neutral-400">{newCatImage}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setNewCatImage('');
                          if (catFileInputRef.current) catFileInputRef.current.value = '';
                        }}
                        className="text-xs text-red-500 hover:text-red-700 font-semibold cursor-pointer"
                      >
                        Clear
                      </button>
                    </div>
                  )}
                </div>

                <div className="pt-3 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setCatModalOpen(false);
                      setEditingCategorySlug(null);
                      setNewCatImage('');
                    }}
                    className="px-4 py-2 font-semibold cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={savingCategory}
                    className="bg-black text-white px-5 py-2 rounded-xl font-bold cursor-pointer hover:bg-neutral-800 transition-colors"
                  >
                    {savingCategory
                      ? 'Saving...'
                      : editingCategorySlug
                      ? 'Save Changes'
                      : 'Create Category'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* ---------------------------------------------------- */}
        {/* ADD SUPPLIER MODAL */}
        {/* ---------------------------------------------------- */}
        {supModalOpen && (
          <div className="fixed inset-0 z-50 overflow-y-auto flex sm:items-center justify-center p-3 sm:p-4">
            <div className="fixed inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setSupModalOpen(false)} />
            <div className="relative bg-white rounded-2xl sm:rounded-3xl max-w-md w-full p-5 sm:p-6 shadow-2xl border border-neutral-200 space-y-4 animate-in zoom-in-95 duration-200 my-auto max-h-[92vh] overflow-y-auto">
              <h3 className="font-bold text-base text-neutral-900">
                {editingSupplierId ? 'Edit Dropship Supplier Partner' : 'Add Dropship Supplier Partner'}
              </h3>
              <form onSubmit={handleCreateSupplier} className="space-y-3 text-xs">
                <div>
                  <label className="block font-bold uppercase mb-1">Company Name *</label>
                  <input
                    type="text"
                    required
                    value={newSupName}
                    onChange={(e) => setNewSupName(e.target.value)}
                    placeholder="e.g. Apex Apparel Co."
                    className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-3 py-2"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block font-bold uppercase mb-1">Contact Person</label>
                    <input
                      type="text"
                      value={newSupContact}
                      onChange={(e) => setNewSupContact(e.target.value)}
                      placeholder="Manager name"
                      className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-3 py-2"
                    />
                  </div>
                  <div>
                    <label className="block font-bold uppercase mb-1">Lead Time (Days)</label>
                    <input
                      type="number"
                      value={newSupLeadTime}
                      onChange={(e) => setNewSupLeadTime(e.target.value)}
                      className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-3 py-2"
                    />
                  </div>
                </div>
                <div>
                  <label className="block font-bold uppercase mb-1">Email *</label>
                  <input
                    type="email"
                    required
                    value={newSupEmail}
                    onChange={(e) => setNewSupEmail(e.target.value)}
                    placeholder="orders@supplier.com"
                    className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block font-bold uppercase mb-1">Phone Number *</label>
                  <input
                    type="text"
                    required
                    value={newSupPhone}
                    onChange={(e) => setNewSupPhone(e.target.value)}
                    placeholder="+91 98765 00000"
                    className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block font-bold uppercase mb-1 text-xs">
                    {editingSupplierId
                      ? 'Change Supplier Password (Leave blank to keep current)'
                      : 'Supplier Login Password *'}
                  </label>
                  <input
                    type="password"
                    required={!editingSupplierId}
                    minLength={editingSupplierId && !newSupPassword ? 0 : 6}
                    value={newSupPassword}
                    onChange={(e) => setNewSupPassword(e.target.value)}
                    placeholder={
                      editingSupplierId
                        ? 'Enter new password or leave blank'
                        : 'Dashboard password (min 6 chars)'
                    }
                    className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-black"
                  />
                  <span className="text-[10px] text-neutral-400 mt-1 block">
                    {editingSupplierId
                      ? 'Updating password here will revoke old supplier access and require this new password.'
                      : 'Supplier will use this email and password to log in at /supplier-dashboard'}
                  </span>
                </div>
                <div>
                  <label className="block font-bold uppercase mb-1">Manufacturing Notes</label>
                  <input
                    type="text"
                    value={newSupNotes}
                    onChange={(e) => setNewSupNotes(e.target.value)}
                    placeholder="Specialization, garment qualities..."
                    className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-3 py-2"
                  />
                </div>
                <div className="pt-3 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setSupModalOpen(false);
                      setEditingSupplierId(null);
                    }}
                    className="px-4 py-2 font-semibold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={savingSupplier}
                    className="bg-black text-white px-5 py-2 rounded-xl font-bold cursor-pointer"
                  >
                    {savingSupplier
                      ? 'Saving...'
                      : editingSupplierId
                      ? 'Update Supplier'
                      : 'Add Supplier'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* ---------------------------------------------------- */}
        {/* CREATE COUPON / OFFER MODAL */}
        {/* ---------------------------------------------------- */}
        {couponModalOpen && (
          <div className="fixed inset-0 z-50 overflow-y-auto flex sm:items-center justify-center p-3 sm:p-4">
            <div className="fixed inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setCouponModalOpen(false)} />
            <div className="relative bg-white rounded-2xl sm:rounded-3xl max-w-md w-full p-5 sm:p-6 shadow-2xl border border-neutral-200 space-y-4 animate-in zoom-in-95 duration-200 my-auto max-h-[92vh] overflow-y-auto">
              <h3 className="font-bold text-base text-neutral-900">Create New Offer Coupon</h3>
              <form onSubmit={handleCreateCoupon} className="space-y-3 text-xs">
                <div>
                  <label className="block font-bold uppercase mb-1">Coupon Code *</label>
                  <input
                    type="text"
                    required
                    value={newCouponCode}
                    onChange={(e) => setNewCouponCode(e.target.value.toUpperCase())}
                    placeholder="e.g. FLASH25"
                    className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-3 py-2 font-mono uppercase font-bold"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block font-bold uppercase mb-1">Discount Type</label>
                    <select
                      value={newCouponType}
                      onChange={(e) => setNewCouponType(e.target.value as 'percentage' | 'fixed')}
                      className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-3 py-2"
                    >
                      <option value="percentage">Percentage (%)</option>
                      <option value="fixed">Flat USD ($)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-bold uppercase mb-1">Discount Value *</label>
                    <input
                      type="number"
                      required
                      value={newCouponVal}
                      onChange={(e) => setNewCouponVal(e.target.value)}
                      className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-3 py-2 font-bold"
                    />
                  </div>
                </div>
                <div>
                  <label className="block font-bold uppercase mb-1">Minimum Order Amount ($)</label>
                  <input
                    type="number"
                    value={newCouponMin}
                    onChange={(e) => setNewCouponMin(e.target.value)}
                    placeholder="499"
                    className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-3 py-2"
                  />
                </div>
                <div className="pt-3 flex justify-end gap-2">
                  <button type="button" onClick={() => setCouponModalOpen(false)} className="px-4 py-2 font-semibold">
                    Cancel
                  </button>
                  <button type="submit" disabled={savingCoupon} className="bg-black text-white px-5 py-2 rounded-xl font-bold">
                    {savingCoupon ? 'Creating...' : 'Activate Offer'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* ---------------------------------------------------- */}
        {/* ADD / EDIT BANNER MODAL (Supports Multi-Upload & URL) */}
        {/* ---------------------------------------------------- */}
        {bannerModalOpen && (
          <div className="fixed inset-0 z-50 overflow-y-auto flex sm:items-center justify-center p-3 sm:p-4">
            <div
              className="fixed inset-0 bg-black/60 backdrop-blur-sm"
              onClick={() => setBannerModalOpen(false)}
            />
            <div className="relative bg-white rounded-2xl sm:rounded-3xl max-w-xl w-full p-4 sm:p-8 shadow-2xl border border-neutral-200 my-auto sm:my-8 space-y-4 sm:space-y-5 animate-in zoom-in-95 duration-200 max-h-[92vh] overflow-y-auto">
              <div className="flex items-center justify-between pb-3 border-b border-neutral-100">
                <div className="flex items-center gap-2">
                  <ImageIcon className="w-5 h-5 text-rose-500" />
                  <h3 className="font-black text-lg text-neutral-900">
                    {editingBannerId ? 'Edit Header Banner' : 'Add Header Banner(s)'}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setBannerModalOpen(false)}
                  className="text-neutral-400 hover:text-black p-1 rounded-full cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleSaveBanner} className="space-y-4 text-xs font-medium">
                {/* Image Upload Mode Switcher */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="font-bold uppercase text-neutral-800">
                      Banner Image(s) *
                    </label>
                    <div className="flex items-center gap-1 bg-neutral-100 p-0.5 rounded-lg text-[11px]">
                      <button
                        type="button"
                        onClick={() => setBannerImageMode('upload')}
                        className={`px-2.5 py-1 rounded-md font-semibold transition-all cursor-pointer ${
                          bannerImageMode === 'upload'
                            ? 'bg-white text-black shadow-xs'
                            : 'text-neutral-500 hover:text-black'
                        }`}
                      >
                        Device Upload (CDN)
                      </button>
                      <button
                        type="button"
                        onClick={() => setBannerImageMode('url')}
                        className={`px-2.5 py-1 rounded-md font-semibold transition-all cursor-pointer ${
                          bannerImageMode === 'url'
                            ? 'bg-white text-black shadow-xs'
                            : 'text-neutral-500 hover:text-black'
                        }`}
                      >
                        Image URL
                      </button>
                    </div>
                  </div>

                  {bannerImageMode === 'upload' ? (
                    <div>
                      <input
                        type="file"
                        ref={bannerFileInputRef}
                        onChange={handleBannerDeviceUpload}
                        accept="image/*"
                        multiple={!editingBannerId}
                        className="hidden"
                      />
                      <button
                        type="button"
                        disabled={uploadingImage}
                        onClick={() => bannerFileInputRef.current?.click()}
                        className="w-full border-2 border-dashed border-neutral-300 hover:border-black rounded-2xl py-6 px-4 text-center cursor-pointer transition-colors flex flex-col items-center justify-center gap-2 bg-neutral-50/50 hover:bg-neutral-50"
                      >
                        <Upload className={`w-6 h-6 ${uploadingImage ? 'animate-bounce text-blue-600' : 'text-neutral-400'}`} />
                        <div>
                          <p className="font-bold text-neutral-800">
                            {uploadingImage ? 'Uploading to Cloudinary...' : 'Click to upload banner photo(s)'}
                          </p>
                          <p className="text-[11px] text-neutral-400 mt-0.5">
                            High resolution JPG, PNG, WEBP. Fast delivery via Cloudinary CDN.
                          </p>
                        </div>
                      </button>
                    </div>
                  ) : (
                    <div className="flex gap-2">
                      <input
                        type="url"
                        value={bannerUrlInput}
                        onChange={(e) => setBannerUrlInput(e.target.value)}
                        placeholder="https://images.unsplash.com/... or Cloudinary URL"
                        className="flex-1 bg-neutral-50 border border-neutral-200 rounded-xl px-3 py-2.5 text-xs font-semibold focus:outline-none focus:border-black"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          if (bannerUrlInput.trim()) {
                            setBannerImages((prev) => [...prev, bannerUrlInput.trim()]);
                            setBannerUrlInput('');
                          }
                        }}
                        className="bg-neutral-900 text-white px-3.5 py-2 rounded-xl text-xs font-bold hover:bg-black cursor-pointer"
                      >
                        Add URL
                      </button>
                    </div>
                  )}

                  {/* Thumbnail Previews */}
                  {bannerImages.length > 0 && (
                    <div className="grid grid-cols-3 gap-2 mt-3">
                      {bannerImages.map((img, idx) => (
                        <div key={idx} className="relative aspect-[16/9] rounded-xl overflow-hidden bg-neutral-100 border border-neutral-200 group">
                          <Image src={img} alt="Banner Preview" fill className="object-cover" />
                          <button
                            type="button"
                            onClick={() => setBannerImages((prev) => prev.filter((_, i) => i !== idx))}
                            className="absolute top-1 right-1 bg-black/75 hover:bg-red-600 text-white p-1 rounded-full cursor-pointer transition-colors"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Headline / Title */}
                <div>
                  <label className="block font-bold uppercase mb-1">Headline Title (Optional)</label>
                  <input
                    type="text"
                    value={bannerTitle}
                    onChange={(e) => setBannerTitle(e.target.value)}
                    placeholder="e.g. Unveil Your Beauty with Every Wear"
                    className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-3 py-2.5 text-xs font-semibold focus:outline-none focus:border-black"
                  />
                </div>

                {/* Subtitle Description */}
                <div>
                  <label className="block font-bold uppercase mb-1">Subtitle Description (Optional)</label>
                  <textarea
                    rows={2}
                    value={bannerSubtitle}
                    onChange={(e) => setBannerSubtitle(e.target.value)}
                    placeholder="e.g. Curated fashion, tailored silhouettes & timeless lifestyle accessories."
                    className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-3 py-2.5 text-xs font-semibold focus:outline-none focus:border-black"
                  />
                </div>

                {/* CTA Button Text, Link & Order */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block font-bold uppercase mb-1">Button Text</label>
                    <input
                      type="text"
                      value={bannerCtaText}
                      onChange={(e) => setBannerCtaText(e.target.value)}
                      placeholder="e.g. See Collections"
                      className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-3 py-2.5 text-xs font-semibold focus:outline-none focus:border-black"
                    />
                  </div>

                  <div>
                    <label className="block font-bold uppercase mb-1">Link URL</label>
                    <input
                      type="text"
                      value={bannerCtaLink}
                      onChange={(e) => setBannerCtaLink(e.target.value)}
                      placeholder="e.g. /shop or /shop?category=Outerwear"
                      className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-3 py-2.5 text-xs font-semibold focus:outline-none focus:border-black"
                    />
                  </div>

                  <div>
                    <label className="block font-bold uppercase mb-1">Display Order</label>
                    <input
                      type="number"
                      min="0"
                      value={bannerOrder}
                      onChange={(e) => setBannerOrder(e.target.value)}
                      className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-3 py-2.5 text-xs font-semibold focus:outline-none focus:border-black"
                    />
                  </div>
                </div>

                {/* Submit Buttons */}
                <div className="pt-3 border-t border-neutral-100 flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setBannerModalOpen(false)}
                    className="px-4 py-2.5 rounded-xl border border-neutral-200 text-neutral-600 font-bold hover:bg-neutral-100 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={savingBanner || uploadingImage}
                    className="px-5 py-2.5 rounded-xl bg-black hover:bg-neutral-800 text-white font-bold cursor-pointer disabled:opacity-50"
                  >
                    {savingBanner ? 'Saving...' : editingBannerId ? 'Update Banner' : 'Publish Banner'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
